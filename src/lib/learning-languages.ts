export const LEARNING_LANGUAGE_CONFIG = {
  English: {
    labels: { en: 'English', he: 'אנגלית' },
    speechLocale: 'en-US',
    exampleWord: 'elephant',
    exampleSentence: 'My sister always ___ pink clothes.',
    exampleAnswer: 'wears',
    wordListPlaceholder: 'elephant\nlion\nzebra',
    grammarPlaceholder: 'my brother and I - we\nSarah - she\nTom and Dan - they',
    fillBlankPlaceholder: 'The cat sat _ the mat.-on\nShe __ to school every day. - walks\nThe book is ___ the table. -under',
  },
  French: {
    labels: { en: 'French', he: 'צרפתית' },
    speechLocale: 'fr-FR',
    exampleWord: 'éléphant',
    exampleSentence: 'Ma sœur porte toujours des vêtements ___.',
    exampleAnswer: 'roses',
    wordListPlaceholder: 'éléphant\nlion\nzèbre',
    grammarPlaceholder: 'Paul et moi - nous\nMarie - elle\nTom et Léa - ils',
    fillBlankPlaceholder: 'Le chat est ___ la table. -sur\nNous ___ au parc. -allons\nElle porte une robe ___. -rouge',
  },
  Spanish: {
    labels: { en: 'Spanish', he: 'ספרדית' },
    speechLocale: 'es-ES',
    exampleWord: 'elefante',
    exampleSentence: 'Mi hermana siempre ___ ropa rosa.',
    exampleAnswer: 'lleva',
    wordListPlaceholder: 'elefante\nleón\ncebra',
    grammarPlaceholder: 'yo - hablo\ntú - hablas\nellos - hablan',
    fillBlankPlaceholder: 'El gato está ___ de la mesa. -debajo\nElla ___ a la escuela todos los días. -va\nEl libro está ___ de la mesa. -encima',
  },
  Korean: {
    labels: { en: 'Korean', he: 'קוריאנית' },
    speechLocale: 'ko-KR',
    exampleWord: '코끼리',
    exampleSentence: '제 동생은 항상 분홍색 옷을 ___.',
    exampleAnswer: '입어요',
    wordListPlaceholder: '코끼리\n사자\n얼룩말',
    grammarPlaceholder: '먹다 - 먹어요\n가다 - 가요\n공부하다 - 공부해요',
    fillBlankPlaceholder: '고양이가 의자 ___ 있어요. -아래에\n저는 매일 학교에 ___. -가요\n책이 책상 ___ 있어요. -위에',
  },
} as const;

export type LearningLanguage = keyof typeof LEARNING_LANGUAGE_CONFIG;
export type AppLocale = 'en' | 'he';

export const LEARNING_LANGUAGES = Object.keys(LEARNING_LANGUAGE_CONFIG) as LearningLanguage[];
export const DEFAULT_LEARNING_LANGUAGE: LearningLanguage = 'English';

export function isLearningLanguage(value: unknown): value is LearningLanguage {
  return typeof value === 'string' && value in LEARNING_LANGUAGE_CONFIG;
}

export function getLearningLanguageLabel(language: LearningLanguage, locale: AppLocale): string {
  return LEARNING_LANGUAGE_CONFIG[language].labels[locale];
}

export function getSpeechLocale(language: string): string {
  if (isLearningLanguage(language)) return LEARNING_LANGUAGE_CONFIG[language].speechLocale;
  return LEARNING_LANGUAGE_CONFIG[DEFAULT_LEARNING_LANGUAGE].speechLocale;
}

