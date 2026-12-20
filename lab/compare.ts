import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { readFile, stat, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { chromium, devices } from '@playwright/test'
import { build } from 'vite'
import { z } from 'zod'
import { checkModel, root } from './model'
import { correct, type Mode, type Prediction } from './bench'
import { topics } from '../src/domain/catalog'
import { normalize } from '../src/domain/lookup'
import development from './development.json'
import holdout from './holdout.json'
import audit from './audit.json'

const cases = z.array(z.tuple([z.enum(['en','ta','tanglish']), z.string(),
  z.union([z.array(z.number().int().min(1).max(1330)).min(1), z.enum(['clarify', 'noMatch'])])]))
const dev = cases.parse(development)
const test = cases.parse([...holdout, ...audit])
const training = new Set([...dev.map(([, text]) => text),
  ...topics.flatMap((topic) => [...topic.aliases, ...topic.goals, ...topic.phrases])].map(normalize))
for (const [, text] of test) assert(!training.has(normalize(text)), 'Evaluation leakage')
assert.equal(new Set(test.map(([, text]) => normalize(text))).size, test.length)
const keywordOnly = process.argv.includes('--keyword')
if (!keywordOnly) await checkModel()
const outDir = root + '/bundle'
await build({ configFile: false, logLevel: 'error', build: {
  target: 'es2022', outDir, lib: { entry: 'lab/bench.ts', formats: ['es'], fileName: () => 'bench.js' },
  minify: 'oxc',
} })
const runtime = root + '/node_modules/onnxruntime-web/dist/'
const paths = new Map([
  ['/bench.js', outDir + '/bench.js'],
  ['/index.bin', root + '/index.bin'],
  ['/tokenizers.min.mjs', root + '/node_modules/@huggingface/tokenizers/dist/tokenizers.min.mjs'],
  ...['ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm']
    .map((name): [string, string] => ['/' + name, runtime + name]),
  ...['model_int8.onnx', 'tokenizer.json', 'tokenizer_config.json']
    .map((name): [string, string] => ['/' + name, root + '/' + name]),
])
const server = createServer((req, res) => {
  if (req.url === '/') return res.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><title>Lab</title>')
  const file = paths.get(req.url ?? '')
  if (!file || req.method !== 'GET') return res.writeHead(404).end()
  const type = file.endsWith('wasm') ? 'application/wasm' : file.endsWith('js') ? 'text/javascript' : 'application/octet-stream'
  res.writeHead(200, { 'Content-Type': type })
  createReadStream(file).on('error', () => res.destroy()).pipe(res)
})

function summarize(results: Prediction[]) {
  const hits = (i: number) => correct(results[i]!.result, test[i]![2])
  const answerable = test.flatMap(([, , label], i) => Array.isArray(label) ? [i] : [])
  const ranks = answerable.map((i) => results[i]!.top.findIndex((id) => correct(id, test[i]![2])) + 1)
  return {
    correct: test.filter((_, i) => hits(i)).length,
    top1: answerable.filter(hits).length,
    languages: ['en','ta','tanglish'].map((lang) => answerable.filter((i) => test[i]![0] === lang && hits(i)).length),
    blocks: [0, 30, 60].map((start) => answerable.filter((i) => i >= start && i < start + 30 && hits(i)).length),
    controls: ['clarify','noMatch'].map((label) => test.filter((row, i) => row[2] === label && hits(i)).length),
    recall3: ranks.filter(Boolean).length,
    mrr3: ranks.reduce((sum, r) => sum + (r ? 1/r : 0), 0) / ranks.length,
    answers: results.filter((r) => typeof r.result === 'number').length,
    failures: test.flatMap((_, i) => hits(i) ? [] : [i+1]),
  }
}

declare global {
  interface Window {
    bench: typeof import('./bench')
    allocations: WebAssembly.Memory[]
  }
}
const browser = await chromium.launch()
try {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  assert(address && typeof address !== 'string')
  const origin = 'http://127.0.0.1:' + address.port
  const runs = []
  const desktopPredictions = new Map<Mode, Prediction[]>()
  let indexBytes = 0
  let thresholds = { floor: 0, gap: 0, utility: 0 }
  console.log('Chromium', browser.version(), 'cases', test.length, 'topics', topics.length)
  if (!keywordOnly) {
    const prep = await browser.newPage()
    await prep.goto(origin)
    const start = performance.now()
    const index = await prep.evaluate(async () => {
      const url = '/bench.js'
      window.bench = await import(url)
      return window.bench.initialize(true)
    })
    assert(index)
    const vectors = Float32Array.from(index)
    await writeFile(root + '/index.bin', vectors)
    indexBytes = vectors.byteLength
    console.log('Index bytes', indexBytes, 'encoder + index ms', performance.now() - start)
    thresholds = await prep.evaluate((dev) => window.bench.calibrate(dev), dev)
    console.log('Development calibration', thresholds)
    await prep.close()
  }
  for (const mobile of [false, true]) {
    const modes: Mode[] = keywordOnly ? ['keyword'] : ['keyword','semantic','hybrid']
    for (const mode of modes) {
      const page = await browser.newPage(mobile ? { ...devices['Pixel 5'] } : {})
      await page.route('**/*', (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
      const cdp = await page.context().newCDPSession(page)
      if (mobile) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
      await page.goto(origin)
      await page.evaluate(() => {
        window.allocations = []
        WebAssembly.Memory = new Proxy(WebAssembly.Memory, {
          construct(target, args: [WebAssembly.MemoryDescriptor]) {
            const memory = new target(...args)
            window.allocations.push(memory)
            return memory
          },
        })
      })
      async function memory() {
        await cdp.send('HeapProfiler.collectGarbage')
        const data = await cdp.send('Runtime.getHeapUsage')
        return data.usedSize + data.backingStorageSize
      }
      const before = await memory()
      const start = performance.now()
      await page.evaluate(async () => { const url = '/bench.js'; window.bench = await import(url) })
      if (mode !== 'keyword') await page.evaluate(() => window.bench.initialize())
      const readyMs = performance.now() - start
      const { predictions, times } = await page.evaluate(async ({ mode, texts, thresholds }) => {
        const predictions = []
        const times = []
        for (const text of texts) {
          const start = performance.now()
          predictions.push(await window.bench.predict(mode, text, thresholds.floor, thresholds.gap))
          times.push(performance.now() - start)
        }
        return { predictions, times }
      }, { mode, texts: test.map(([, text]) => text), thresholds })
      const retained = await memory() - before
      const wasmBytes = await page.evaluate(() => window.allocations.reduce((sum, m) => sum + m.buffer.byteLength, 0))
      const resources = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => new URL(r.name).pathname))
      const bytes = (await Promise.all([...new Set(resources)].map(async (path) => {
        const file = paths.get(path)
        return file ? (await stat(file)).size : 0
      }))).reduce((a,b) => a+b, 0)
      const sorted = [...times].sort((a,b) => a-b)
      const percentile = (p: number) => sorted[Math.ceil(sorted.length * p)-1]!
      const metrics = { mode, mobile, readyMs, retained, wasmBytes, bytes, median: percentile(0.5), p95: percentile(0.95),
        mean: times.reduce((a,b) => a+b, 0)/times.length, ...summarize(predictions) }
      console.log(metrics)
      if (!mobile) {
        desktopPredictions.set(mode, predictions)
        for (const id of [9, 14, 16, 33, 43, 70]) {
          console.log('Case', id, predictions[id-1])
        }
      } else {
        assert.deepEqual(predictions, desktopPredictions.get(mode), 'Mobile and desktop rankings differ')
      }
      runs.push({ metrics, resources, times, predictions })
      await page.close()
    }
  }
  console.log('Common harness gzip bytes', gzipSync(await readFile(outDir + '/bench.js')).length)
  await writeFile(root + (keywordOnly ? '/keyword.json' : '/results.json'),
    JSON.stringify({ chromium: browser.version(), thresholds, indexBytes, runs }, null, 2))
} finally {
  server.close()
  await browser.close()
}
