export const LEARNING_LANGUAGE_CONFIG = {
  English: {
    labels: { en: 'English', he: 'אנגלית' },
    exampleWord: 'elephant',
    exampleSentence: 'My sister always ___ pink clothes.',
    exampleAnswer: 'wears',
    wordListPlaceholder: 'elephant\nlion\nzebra',
    grammarPlaceholder: 'my brother and I - we\nSarah - she\nTom and Dan - they',
    fillBlankPlaceholder: 'The cat sat _ the mat.-on\nShe __ to school every day. - walks\nThe book is ___ the table. -under',
  },
  French: {
    labels: { en: 'French', he: 'צרפתית' },
    exampleWord: 'éléphant',
    exampleSentence: 'Ma sœur porte toujours des vêtements ___.',
    exampleAnswer: 'roses',
    wordListPlaceholder: 'éléphant\nlion\nzèbre',
    grammarPlaceholder: 'Paul et moi - nous\nMarie - elle\nTom et Léa - ils',
    fillBlankPlaceholder: 'Le chat est ___ la table. -sur\nNous ___ au parc. -allons\nElle porte une robe ___. -rouge',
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

