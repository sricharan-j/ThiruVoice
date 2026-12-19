import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { digest, hashes, readHierarchy, readOriginals, repository, revision, validateBook } from './book'
import { byId, referenceUrl, verifyReferences } from './reference'

async function download(file: keyof typeof hashes) {
  const url = `https://raw.githubusercontent.com/tk120404/thirukkural/${revision}/${file}`
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) })
  if (!response.ok) throw new Error(`${file} returned HTTP ${response.status}`)
  const text = new TextDecoder('utf-8', { fatal: true }).decode(await response.arrayBuffer())
  if (digest(text) !== hashes[file]) throw new Error(`Unexpected file digest for ${file}`)
  return text
}

async function replaceFile(file: string, content: string) {
  const temporary = `${file}.${process.pid}.tmp`
  try {
    await writeFile(temporary, content, { flag: 'wx' })
    await rename(temporary, file)
  } finally {
    await rm(temporary, { force: true })
  }
}

const [text, detail, license] = await Promise.all([
  download('thirukkural.json'), download('detail.json'), download('LICENSE'),
])
const originals = readOriginals(JSON.parse(text))
const chapters = readHierarchy(JSON.parse(detail))
const lineNumbers = new Map<number, number>()
text.split('\n').forEach((line, i) => {
  const match = line.match(/^\s*"Number": (\d+),$/)
  if (match) lineNumbers.set(Number(match[1]), i + 1)
})

const rows = validateBook(originals.map(({ Number: id, Line1, Line2 }) => {
  const chapter = chapters[Math.floor((id - 1) / 10)]!
  const reference = referenceUrl(chapter.chapterId)
  const variant = byId.get(id)
  if (variant && (variant.upstream[0] !== Line1 || variant.upstream[1] !== Line2)) {
    throw new Error(`Unexpected source for variant ${id}`)
  }
  const corrected = variant?.policy === 'use-wikisource'
  const line = lineNumbers.get(id)
  if (!line) throw new Error(`No source line for Kural ${id}`)
  return {
    id, ...chapter,
    line1: corrected ? variant.reference[0] : Line1,
    line2: corrected ? variant.reference[1] : Line2,
    sourceUrl: corrected ? reference : `${repository}/blob/${revision}/thirukkural.json#L${line}-L${line + 2}`,
    sourceVersion: corrected ? `Tamil Wikisource revision ${reference.split('=')[1]}` : revision,
    referenceUrl: reference,
  }
}))
verifyReferences(rows)
await mkdir('public/licenses', { recursive: true })
await replaceFile('public/licenses/thirukkural-Apache-2.0.txt', license)
await replaceFile('data/verses.json', JSON.stringify(rows, null, 2) + '\n')
console.log(`Imported ${rows.length} Kurals from ${revision} with documented variants.`)
