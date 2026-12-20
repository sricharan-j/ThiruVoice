// Search hypotheses only. These associations need the same two-reader review
// as guides. No verse text, interpretations or generated advice lives here.
interface Vocabulary {
  aliases: string[]
  phrases: string[]
  goals?: string[]
}

export const vocabulary: Record<number, Vocabulary> = {
  305: {
    aliases: ['rage', 'fuming', 'losing my temper', 'lose my temper', 'boiling inside', 'so mad', 'seeing red', 'ஆத்திரம்', 'சினத்தை', 'கடுப்பு', 'tension aagudhu'],
    phrases: ['I want to yell at someone', 'கோபத்தில் பேச வேண்டாம்', 'Kovathula kaththa poren'],
    goals: ['control my anger', 'calm down', 'control my temper', 'கோபத்தை அடக்க', 'kovam control'],
  },
  151: {
    aliases: ['humiliated', 'humiliation', 'mocking me', 'teasing me', 'ashamed', 'public insult', 'கேலி', 'அவமானமாக', 'அவமானப்படுத்தினார்கள்', 'asingama', 'otturaanga'],
    phrases: ['Everyone was laughing at me', 'கிண்டல் செய்கிறார்கள்', 'Enna kindal pannanga'],
    goals: ['stand up for myself', 'stop teasing me'],
  },
  129: {
    aliases: ['regret saying', 'regret my words', 'harsh words', 'hurtful words', 'said something mean', 'sorry kekkanum', 'thittiten', 'கடுஞ்சொல்', 'திட்டினேன்', 'பேசிவிட்டேன்'],
    phrases: ['I want to take back what I said', 'நான் தவறாக பேசிவிட்டேன்', 'Kovathula thappa pesiten'],
    goals: ['say sorry', 'ask forgiveness', 'மன்னிப்பு கேட்க', 'sorry sollanum'],
  },
  505: {
    aliases: ['betrayal', 'betrayed', 'broken trust', 'broke my trust', 'broke a promise', 'trust again', 'துரோகம்', 'ஏமாற்றிவிட்டார்', 'nambalama', 'dhrogam', 'emathitan'],
    phrases: ['How can I trust someone who let me down?', 'நம்பிக்கை துரோகம் செய்தார்', 'Nambikkai pochu'],
  },
  509: {
    aliases: ['my secret', 'shared a secret', 'leaked my messages', 'private chats', 'ரகசியத்தை', 'ragasiyam', 'secret ah'],
    phrases: ['They told everyone my private business', 'என் ரகசியம் வெளியே போனது', 'En chat ah share pannitanga'],
  },
  161: { aliases: ['comparing myself', 'compare myself', 'ஒப்பிடுகிறேன்', 'compare panren'], phrases: [] },
  163: { aliases: ['jealous', 'jealousy', 'envy', 'envious', 'பொறாமை', 'poraamai'], phrases: [] },
  619: {
    aliases: ['failed my exam', 'exam failure', 'failed the test', 'flunked', 'தோற்றேன்', 'தோற்றுவிட்டேன்', 'exam fail', 'fail aayiten'],
    phrases: ['I worked hard but failed', 'படித்தும் தோல்வி அடைந்தேன்', 'Padichum fail aagiten'],
  },
  671: { aliases: ['procrastinating', 'procrastination', 'putting off', 'keep delaying', 'postpone', 'தள்ளிப்போடுகிறேன்', 'ஒத்திவைப்பது', 'thalli podren'], phrases: [] },
  786: {
    aliases: ['loneliness', 'lonely', 'feel alone', 'left out', 'isolated', 'no one to talk to', 'no real friends', 'தனிமை', 'தனியாக', 'thaniya', 'தனியா', 'yaarum illa'],
    phrases: ['I feel invisible even with friends', 'யாரும் என்னைப் புரிந்து கொள்ளவில்லை', 'Enakku friends eh illa'],
  },
  788: {
    aliases: ['help my friend', 'friend needs help', 'friend is struggling', 'நண்பருக்கு உதவி', 'நண்பன் கஷ்டத்தில்', 'friend ku help'],
    phrases: ['A friend is going through a hard time', 'நண்பனுக்கு எப்படி உதவலாம்', 'Friend romba kashtapaduran'],
  },
}

export const philosophy: (Vocabulary & { verseId: number; group: string; label: string })[] = [
  {
    verseId: 80, group: 'purpose', label: 'Find meaning in life',
    aliases: ['purpose of life', 'life purpose', 'purpose in life', 'purpose of my life', 'meaning of life', 'life meaning', 'meaningful life', 'why live', 'why do we live', 'point of living', 'வாழ்வின் நோக்கம்', 'வாழ்க்கையின் அர்த்தம்', 'வாழ்வது எதற்கு', 'வாழ்க்கை எதற்கு', 'வாழ்கிறோம்', 'life ku enna artham', 'life ku purpose', 'vaazhkai oda meaning', 'vaazhkai ethuku', 'edhuku vaazhanum'],
    phrases: ['What makes life worth living?', 'வாழ்க்கையின் நோக்கம் என்ன?', 'Namma ethukku vaazhurom?'],
  },
  {
    verseId: 231, group: 'purpose', label: 'Consider giving and purpose',
    aliases: ['life of service', 'give back to society', 'பிறருக்கு உதவ', 'mathavangalukku help'],
    phrases: ['Can helping others give me purpose?', 'பிறருக்காக வாழ்வதில் என்ன பயன்?', 'Mathavangaluku help panradhu life oda purpose ah?'],
  },
  {
    verseId: 963, group: 'respect', label: 'Keep my self-respect',
    aliases: ['self respect', 'selfrespect', 'self worth', 'respect myself', 'value myself', 'சுயமரியாதை', 'தன்மானம்', 'maanam', 'suyamariyadhai'],
    phrases: ['How can I keep my dignity when things go badly?', 'என் தன்மானத்தை எப்படி காப்பது?', 'En mariyadhaiya epdi kaapathuradhu?'],
  },
  {
    verseId: 131, group: 'discipline', label: 'Build discipline',
    aliases: ['discipline', 'disciplined', 'consistency', 'consistent', 'stick to a routine', 'good habits', 'ஒழுக்கம்', 'கட்டுப்பாடு', 'ozhukkam', 'daily routine'],
    phrases: ['How can I stick to my habits?', 'தினமும் ஒழுக்கத்தை கடைப்பிடிப்பது எப்படி?', 'Discipline ah irukkanum'],
  },
  {
    verseId: 121, group: 'discipline', label: 'Practise restraint',
    aliases: ['self control', 'control my impulses', 'restraint', 'சுயகட்டுப்பாடு', 'அடக்கம்', 'adakkam'],
    phrases: ['I act on impulse too often', 'என்னைக் கட்டுப்படுத்துவது எப்படி?', 'Self control venum'],
  },
  {
    verseId: 45, group: 'relationships', label: 'Care for a relationship',
    aliases: ['relationship', 'relationships', 'marriage', 'my partner', 'my spouse', 'family life', 'உறவு', 'இல்வாழ்க்கை', 'திருமணம்', 'தம்பதிகள்', 'uravu', 'kalyanam'],
    phrases: ['What matters in a loving home?', 'இல்லறம் சிறக்க என்ன செய்ய வேண்டும்?', 'Relationship nalla irukka enna pannanum?'],
  },
  {
    verseId: 72, group: 'relationships', label: 'Show care for others',
    aliases: ['show love', 'be more caring', 'அன்பு', 'anbu'],
    phrases: ['How can I be less selfish with people I love?', 'அன்பு காட்டுவது எப்படி?', 'Anba irukaradhu epdi?'],
  },
  {
    verseId: 611, group: 'fear', label: 'Face a difficult first attempt',
    aliases: ['fear of failure', 'fear of failing', 'afraid to try', 'afraid of failing', 'scared to try', 'what if i fail', 'தோல்வி பயம்', 'தோல்விக்கு பயம்', 'fail aagidumo', 'thothuduveno', 'fail aana'],
    phrases: ['I am afraid I will fail', 'தோல்வி அடைவேனோ என்று பயமாக உள்ளது', 'Try panna bayama irukku'],
  },
  {
    verseId: 467, group: 'decision', label: 'Think through a decision',
    aliases: ['decision', 'decisions', 'cannot decide', 'can t decide', 'how do i decide', 'hard to choose', 'edha choose', 'make up my mind', 'which option', 'முடிவு', 'தேர்வு செய்வது', 'mudivu', 'edha select'],
    phrases: ['How do I make the right choice?', 'எதைத் தேர்ந்தெடுப்பது என்று குழப்பமாக இருக்கிறது', 'Endha option edukkaradhu?'],
  },
  {
    verseId: 461, group: 'decision', label: 'Weigh consequences',
    aliases: ['pros and cons', 'weigh my options', 'consequences', 'லாப நஷ்டம்', 'nanmai theemai'],
    phrases: ['How should I weigh potential losses and gains?', 'பலனையும் இழப்பையும் எப்படி மதிப்பிடுவது?', 'Risk edukkalama vendama?'],
  },
  {
    verseId: 396, group: 'growth', label: 'Grow through learning',
    aliases: ['personal growth', 'self improvement', 'improve myself', 'better person', 'grow as a person', 'keep learning', 'சுய முன்னேற்றம்', 'முன்னேற', 'என்னை மேம்படுத்த', 'munneranum', 'improve aaganum'],
    phrases: ['How can I keep growing as a person?', 'என் அறிவை எப்படி வளர்ப்பது?', 'Daily pudhusa kathukanum'],
  },
  {
    verseId: 596, group: 'growth', label: 'Set higher goals',
    aliases: ['ambition', 'aim higher', 'life goals', 'இலக்கு', 'latchiyam'],
    phrases: ['Should I set more ambitious goals?', 'உயர்ந்த இலக்கை எப்படி அமைப்பது?', 'Perusa yosikkanuma?'],
  },
  {
    verseId: 39, group: 'happiness', label: 'Explore happiness',
    aliases: ['happiness', 'be happy', 'find joy', 'மகிழ்ச்சி', 'இன்பம்', 'சந்தோஷம்', 'sandhosham', 'happy ah'],
    phrases: ['What brings lasting joy?', 'மகிழ்ச்சியாக வாழ்வது எப்படி?', 'Eppadi santhoshama irukkalam?'],
  },
  {
    verseId: 369, group: 'happiness', label: 'Feel content with enough',
    aliases: ['contentment', 'be content', 'feel content', 'never enough', 'wanting more', 'always want more', 'not satisfied', 'மனநிறைவு', 'போதும்', 'திருப்தி', 'podhum', 'nimadhi'],
    phrases: ['Why am I never satisfied with what I have?', 'இருப்பதை வைத்து நிறைவாக வாழ்வது எப்படி?', 'Irukaradhu pathala nu thonudhu'],
  },
]
