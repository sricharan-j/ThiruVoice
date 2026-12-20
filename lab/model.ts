import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { basename } from 'node:path'

export const root = '.cache/kural-lab'
const revision = '761b726dd34fb83930e26aab4e9ac3899aa1fa78'
const files = {
  'onnx/model_int8.onnx': '4d24e2bc01a447951524466ef533e52944bf48509e6552810bcee1a2711cb02c',
  'tokenizer.json': '0b44a9d7b51c3c62626640cda0e2c2f70fdacdc25bbbd68038369d14ebdf4c39',
  'tokenizer_config.json': 'a1d6bc8734a6f635dc158508bef000f8e2e5a759c7d92f984b2c86e5ff53425b',
}

export async function checkModel(download = false) {
  await mkdir(root, { recursive: true })
  for (const [file, expected] of Object.entries(files)) {
    const path = root + '/' + basename(file)
    const valid = async () => {
      const hash = createHash('sha256')
      for await (const chunk of createReadStream(path)) hash.update(chunk)
      return hash.digest('hex') === expected
    }
    if (await valid().catch(() => false)) continue
    if (!download) throw Error('Missing or corrupt lab files. Run npm run lab:setup.')
    const response = await fetch(`https://huggingface.co/Xenova/multilingual-e5-small/resolve/${revision}/${file}`)
    if (!response.ok) throw Error('Download failed for ' + file)
    await writeFile(path, new Uint8Array(await response.arrayBuffer()))
    if (!await valid()) throw Error('Integrity mismatch for ' + file)
  }
}

if (process.argv.includes('--download')) await checkModel(true)
