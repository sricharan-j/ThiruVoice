import { verseById } from './verses'

export function normalize(text: string) {
  return text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()
}

let excerpts: string[] | undefined

// Only index normalized copies. All displayed text comes from verseById.
export function lookup(text: string) {
  const number = text.trim().match(/^(?:(?:kural|குறள்)\s*)?#?(\d+)$/i)
  if (number) return Number(number[1])
  const phrase = normalize(text)
  if (!phrase.includes(' ') || !/^[\p{Script=Tamil} ]+$/u.test(phrase)) return
  excerpts ??= Array.from({ length: 1330 }, (_, index) => {
    const { line1, line2 } = verseById(index + 1)
    return ' ' + normalize(line1 + ' ' + line2) + ' '
  })
  const needle = ' ' + phrase + ' '
  const index = excerpts.findIndex((line) => line.includes(needle))
  if (index < 0) return
  // A shared fragment cannot uniquely identify a verse. Never pick the first.
  return excerpts.some((line, i) => i > index && line.includes(needle)) ? 0 : index + 1
}
