import { z } from 'zod'
import type { ReplyLanguage } from './contracts'

// A generated response has no slot for a quotation, attribution or guide metadata.
const claims = /(?:thiru|tiru)?k{1,2}ura[lḷ]|valluvar|valluvan|குறள்|குறள|வள்ளுவ|அதிகாரம்|மொழிபெயர்ப்பு|ஆதாரம்|https?|www\.|\p{N}|[\p{Cc}\p{Cf}<>{}\[\]#@/\\:"“”\x60]|\p{L}\.\p{L}/iu
// JS \b splits combining marks. Keep marks with their base and compare whole tokens.
function words(text: string) {
  return text.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
}
const attribution = /^(?:couplets?|verses?|chapters?|citations?|wikisource|translations?)$/
const prose = (max: number) => z.string().max(max).trim().min(5)
  .refine((s) => !claims.test(s.normalize('NFKC')) && /\p{L}/u.test(s) &&
    !words(s.normalize('NFKC')).some((word) => attribution.test(word)))
export const generated = z.strictObject({
  explanation: prose(360),
  advice: prose(280),
  followUp: prose(180).refine((s) => /^[^?]+\?$/.test(s)),
})
export type Generated = z.infer<typeof generated>

export const compact = (s: string) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}]/gu, '')

export function grounded(value: Generated, language: ReplyLanguage, anchors: readonly string[],
  question: string, lines: readonly string[]) {
  const fields = Object.values(value)
  const joined = compact(fields.join(' '))
  const explanation = ' ' + words(value.explanation).join(' ') + ' '
  const tamil = /\p{Script=Tamil}/u
  return fields.every((s) => language === 'ta' ? tamil.test(s) && !/[a-z]/i.test(s)
    : /[a-z]/i.test(s) && !tamil.test(s)) &&
    new Set(fields.map(compact)).size === 3 &&
    anchors.some((phrase) => compact(phrase).length >= 3 && explanation.includes(' ' + words(phrase).join(' ') + ' ')) &&
    !lines.some((line) => joined.includes(compact(line))) &&
    !(compact(question).length >= 16 && joined.includes(compact(question)))
}
