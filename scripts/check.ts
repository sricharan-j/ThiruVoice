import { readFile } from 'node:fs/promises'
import { digest, hashes, revision, validateBook } from './book'
import { themes, validateDrafts } from './guidance'
import { differences, verifyReferences } from './reference'
import raw from '../data/verses.json'
import guidance from '../data/guides/drafts.json'
import { verifyRelease } from './editorial'

const book = validateBook(raw)
verifyReferences(book)
const guides = validateDrafts(guidance)
const license = await readFile('public/licenses/thirukkural-Apache-2.0.txt', 'utf8')
if (digest(license.replaceAll('\r\n', '\n')) !== hashes.LICENSE) throw new Error('Unexpected license')
const notice = await readFile('public/licenses/thirukkural-NOTICE.txt', 'utf8')
if (!notice.includes(revision) || !notice.includes('Thiruvalluvar')) throw new Error('Missing attribution')
console.log(`${book.length} verses, 133 chapters, 3 books, 10 verses per chapter`)
for (const kind of ['spacing', 'punctuation', 'text']) {
  console.log(kind, differences.filter((row) => row.kind === kind).length)
}
console.log('Wikisource replacements', differences.filter((row) => row.policy === 'use-wikisource').length)
console.log('Imported translations and commentaries: 0')
for (const theme of themes) {
  const rows = guides.filter((guide) => guide.theme === theme)
  console.log(theme, rows.length, 'unreviewed guides for', rows.map((item) => item.verseId).join(', '))
}
console.log(guides.length, 'drafts,', (await verifyRelease()).entries.length, 'approved recommendations')
