import type { FollowUp, Guide, GuideId } from './contracts'

export const examples = [
  { label: 'A hurtful joke', text: 'My friend mocked me and I am angry.' },
  { label: 'Feeling angry', text: 'I am losing my temper. How can I calm down?' },
  { label: 'I snapped back', text: 'I snapped at a friend. How can I make it right?' },
] as const

const meanings = {
  anger: {
    en: 'Protect yourself by keeping anger in check. Unchecked anger can hurt the person who feels it.',
    ta: 'உன்னைக் காத்துக்கொள்ள விரும்பினால் கோபத்தைக் கட்டுப்படுத்து. இல்லையெனில் அந்தக் கோபமே உனக்குத் தீங்கு செய்யும்.',
  },
  patience: {
    en: 'The earth supports even those who dig into it. The verse praises the patience it takes to bear an insult.',
    ta: 'தன்னைத் தோண்டுபவரையும் நிலம் தாங்குகிறது. அதுபோல் தன்னை இகழ்பவரைப் பொறுமையுடன் அணுகுவது சிறந்த பண்பு.',
  },
  repair: {
    en: 'A burn can heal, while the hurt caused by a harsh word can leave a lasting mark.',
    ta: 'தீயால் ஏற்பட்ட காயம் ஆறிவிடும். ஆனால் கடுமையான சொற்கள் ஏற்படுத்திய மனக்காயம் நீண்ட காலம் இருக்கலாம்.',
  },
}

const shared = { language: ['en', 'ta'], reviewStatus: 'unreviewed' } as const

export const choices = [
  { id: 'cool-down', label: 'I need to cool down first.' },
  { id: 'set-boundary', label: 'I want to decide what to say.' },
  { id: 'make-amends', label: 'I already said something hurtful.' },
] as const satisfies readonly FollowUp[]

type Pilot = Record<'305-pause' | '151-dignity' | '129-repair' | '151-repeat', Guide> & Record<GuideId, Guide>
export const guides: Readonly<Pilot> = /* @__PURE__ */ createGuides()

function createGuides(): Pilot {
  return {
    '305-pause': {
      ...shared,
      id: '305-pause',
      verseId: 305,
      goal: 'cool-down',
      title: 'Before you reply',
      examples: ['எனக்குக் கோபமாக இருக்கு. என்ன செய்வது?', 'I’m about to send something harsh.'],
      aliases: ['angry', 'anger', 'furious', 'mad at', 'something harsh', 'cool down', 'kovam', 'kovama', 'kobam', 'kobama', 'கோபம்', 'கோபமாக', 'கோபத்தை', 'சினம்'],
      meaning: meanings.anger,
      application: {
        en: 'Pause before you respond. Give yourself a minute to decide what you want to say without letting anger choose your words.',
        ta: 'பதில் அனுப்புவதற்கு முன் கைப்பேசியை ஒரு நிமிடம் கீழே வை. பிறகு எது உன்னைக் காயப்படுத்தியது, எதை நிறுத்த வேண்டும் என்று நண்பரிடம் சொல்.',
      },
      nextStep: {
        en: 'I need a moment to cool down. Can we talk about this in a few minutes?',
        ta: 'அந்தக் கிண்டல் என்னைக் காயப்படுத்தியது. இனிமேல் எல்லார் முன்னாடியும் அப்படிப் பேசாதே.',
        tanglish: 'Nee apdi sonnadhu hurt aachu. Inime ellar munnadiyum apdi pesa vendam, seriyaa?',
      },
      followUps: [
        { id: 'set-boundary', label: 'What if staying quiet makes me look weak?' },
        choices[2],
      ],
    },
    '151-dignity': {
      ...shared,
      id: '151-dignity',
      verseId: 151,
      goal: 'set-boundary',
      title: 'When a joke hurts',
      examples: ['A friend made fun of me in front of everyone.', 'I want to respond without losing my dignity.'],
      aliases: ['made fun', 'hurtful joke', 'joke about me', 'insult', 'insulted', 'teased', 'mocked', 'hurt me', 'embarrassed', 'dignity', 'kalaichan', 'kindal', 'கிண்டல்', 'அவமானம்'],
      meaning: meanings.patience,
      application: {
        en: 'Say what crossed a line and ask for one specific change. If you feel comfortable talking privately, that can give both of you room to listen.',
        ta: 'எது உன்னைக் காயப்படுத்தியது என்பதைச் சொல்லி, அதை நிறுத்தச் சொல். உனக்கு வசதியாக இருந்தால் தனியாகப் பேசலாம்.',
      },
      nextStep: {
        en: 'I know you meant it as a joke. Please leave me out of jokes like that.',
        ta: 'நீ விளையாட்டுக்குச் சொன்னது புரியுது. இனிமேல் என்னைப் பற்றி அப்படிக் கிண்டல் செய்யாதே.',
        tanglish: 'Nee joke-ku sonna nu theriyum. Aana enakku adhu pidikkala. Inime apdi pannaadha.',
      },
      followUps: [
        { id: 'repeated-ridicule', label: 'What if they keep doing it?' },
        { id: 'cool-down', label: 'I’m too angry to talk right now.' },
      ],
    },
    '129-repair': {
      ...shared,
      id: '129-repair',
      verseId: 129,
      goal: 'make-amends',
      title: 'After harsh words',
      examples: [examples[2].text, 'I already insulted him back.'],
      aliases: ['snapped', 'already said something hurtful', 'already insulted', 'i insulted', 'insulted him back', 'apologise', 'apologize', 'apology', 'i said something hurtful', 'make it right', 'thappa pesiten', 'hurt my friend', 'திட்டிவிட்டேன்', 'மன்னிப்பு'],
      meaning: meanings.repair,
      application: {
        en: 'Name the words you regret and apologise for saying them. Give your friend time to respond.',
        ta: 'நீ சொன்ன எந்த வார்த்தைக்காக வருந்துகிறாய் என்று சொல்லி மன்னிப்புக் கேள். நண்பருக்குப் பதில் சொல்ல நேரம் கொடு.',
      },
      nextStep: {
        en: 'I’m sorry I called you that. It was hurtful, and I shouldn’t have said it.',
        ta: 'உன்னை அப்படிச் சொன்னதற்கு மன்னிச்சிடு. அது உன்னைக் காயப்படுத்தியிருக்கும். நான் அப்படிப் பேசியிருக்கக் கூடாது.',
        tanglish: 'Naan apdi pesirukka koodadhu. Unna hurt panniten. Sorry.',
      },
      followUps: [
        { id: 'set-boundary', label: 'Can I apologise and still set a boundary?' },
        { id: 'cool-down', label: 'How do I avoid snapping next time?' },
      ],
    },
    '151-repeat': {
      ...shared,
      id: '151-repeat',
      verseId: 151,
      goal: 'repeated-ridicule',
      title: 'When it keeps happening',
      examples: ['What if they keep doing it?'],
      aliases: ['keeps teasing', 'keeps mocking', 'keeps making fun of me'],
      meaning: meanings.patience,
      application: {
        en: 'Restate your boundary once, then step away. If it keeps happening, tell someone you trust and ask them to help.',
        ta: 'உன் எல்லையை மீண்டும் ஒருமுறை தெளிவாகச் சொல்லிவிட்டு அங்கிருந்து விலகு. இது தொடர்ந்தால், நீ நம்பும் ஒருவரிடம் உதவி கேள்.',
      },
      nextStep: {
        en: 'I’ve asked you to stop. If it keeps happening, I’m going to leave the conversation.',
        ta: 'நிறுத்தச் சொல்லியிருக்கேன். இது தொடர்ந்தால் நான் இங்கிருந்து போயிடுவேன்.',
        tanglish: 'Nirutha solliyirukken. Ippadiye pesinaa, naan inga irukka maatten.',
      },
      followUps: [
        { id: 'cool-down', label: 'How do I stay calm?' },
        choices[2],
      ],
    },
  }
}
