export type TtsLang = 'hinglish' | 'en' | 'hi';

export const EN_VOICE_PRIORITY = [
  'natural',
  'aria',
  'jenny',
  'sonia',
  'libby',
  'guy',
  'ravi',
  'heera',
  'samantha',
  'ava',
  'allison',
  'google us english',
  'google uk english',
  'zira',
];

export const HI_VOICE_PRIORITY = [
  'natural',
  'swara',
  'madhur',
  'google हिन्दी',
  'hindi',
  'kalpana',
  'hemant',
  'lekha',
];

export function scoreVoiceForLang(
  voice: SpeechSynthesisVoice,
  targetLang: TtsLang,
): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();

  let score = 0;
  if (targetLang === 'hi' || targetLang === 'hinglish') {
    if (lang.startsWith('hi-in') || lang.startsWith('hi')) score += 140;
    else if (lang.startsWith('en-in')) score += 125;
    else if (lang.startsWith('en')) score += 45;
  } else {
    if (lang.startsWith('en-in')) score += 135;
    else if (lang.startsWith('en')) score += 120;
  }

  const priorityList =
    targetLang === 'hi' || targetLang === 'hinglish'
      ? [...HI_VOICE_PRIORITY, ...EN_VOICE_PRIORITY]
      : EN_VOICE_PRIORITY;

  for (let i = 0; i < priorityList.length; i += 1) {
    if (name.includes(priorityList[i])) {
      score += 100 - i * 4;
      break;
    }
  }
  if (name.includes('online') || name.includes('neural')) {
    score += 35;
  }
  return score;
}

export function pickBestVoiceForLang(
  voices: SpeechSynthesisVoice[],
  targetLang: TtsLang,
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const ranked = [...voices].sort(
    (a, b) => scoreVoiceForLang(b, targetLang) - scoreVoiceForLang(a, targetLang),
  );
  return ranked[0] ?? null;
}

export function splitIntoShortSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function getSpeechLangCode(lang: TtsLang): string {
  if (lang === 'hi') return 'hi-IN';
  if (lang === 'hinglish') return 'hi-IN';
  return 'en-IN';
}
