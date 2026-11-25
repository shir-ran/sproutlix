import type { AppLocale } from '@/lib/site-language'
import { INITIAL_GAME_QUOTA } from '@/lib/constants'

type LandingCopy = {
  parentGuide: string
  practiceSessions: string
  about: string
  signIn: string
  badge: string
  headline: string
  intro: string
  createFree: string
  playSample: string
  seeHow: string
  trust: string
  benefits: Array<[string, string]>
  howEyebrow: string
  howTitle: string
  howIntro: string
  steps: Array<[string, string]>
  videoEyebrow: string
  videoTitle: string
  videoText: string
  tryGame: string
  samplesEyebrow: string
  samplesTitle: string
  samplesIntro: string
  sampleCards: Array<[string, string]>
  playThisGame: string
  closingTitle: string
  closingText: string
  footer: string
}

export const landingCopy: Record<AppLocale, LandingCopy> = {
  en: {
    parentGuide: 'Parent guide',
    practiceSessions: 'Practice sessions',
    about: 'About Sproutlix',
    signIn: 'Sign in',
    badge: 'Personalised English, French, Spanish and Korean practice in minutes',
    headline: 'Turn your child’s language homework into a game they’ll want to play.',
    intro: 'Choose English, French, Spanish or Korean, then upload a photo or file—or type a few words. Sproutlix turns the material into a personalised game with built-in pronunciation, ready to play and share on any device.',
    createFree: 'Create your first game free',
    playSample: 'Play a sample',
    seeHow: 'See how it works ↓',
    trust: `Free to start · Your first ${INITIAL_GAME_QUOTA} games are free · Children play without an account`,
    benefits: [
      ['Start with their real material', 'Upload a photo or file, paste a list, or begin with just three words or sentences.'],
      ['Made for your child', 'Choose English, French, Spanish or Korean, the game type and length. Learning words can be read aloud during play.'],
      ['Ready in minutes', 'Sproutlix uses AI to build a complete activity from the material you provide.'],
      ['Share with one link', 'Children can play on a phone, tablet or computer—without creating an account.'],
    ],
    howEyebrow: 'See how it works',
    howTitle: 'From a classroom photo to a playable game in minutes',
    howIntro: 'Use the material your child already has. Sproutlix takes care of turning it into an activity.',
    steps: [
      ['Upload the material', 'Take a photo, upload a file, paste a list, or enter a few examples.'],
      ['Choose the practice', 'Select English, French, Spanish or Korean, then choose the game type, length and instructions.'],
      ['Review and share', 'Check the game, then send one link. Your child can start playing immediately.'],
    ],
    videoEyebrow: 'Real product, real workflow',
    videoTitle: 'Watch a classroom list become a game',
    videoText: 'See how Sproutlix turns the vocabulary list above into a ready-to-share quiz.',
    tryGame: 'Try a real game →',
    samplesEyebrow: 'Try before you sign up',
    samplesTitle: 'Play the same games your child will use',
    samplesIntro: 'Try four short games made with Sproutlix. No account needed.',
    sampleCards: [
      ['Word scramble', 'Build words from mixed-up letters and helpful clues.'],
      ['Matching cards', 'Match learning words with their meanings and hear their pronunciation.'],
      ['Quick quiz', 'Hear each learning word and choose its meaning.'],
      ['Fill the blank', 'Choose the word that completes each sentence.'],
    ],
    playThisGame: 'Play this game →',
    closingTitle: 'Ready to turn this week’s language homework into a game?',
    closingText: `Create a personalised practice game in minutes. Your first ${INITIAL_GAME_QUOTA} games are free.`,
    footer: 'Parents create and manage games · Children play without an account',
  },
  he: {
    parentGuide: 'מדריך להורים',
    practiceSessions: 'תרגולים',
    about: 'אודות Sproutlix',
    signIn: 'התחברות',
    badge: 'תרגול אישי באנגלית, צרפתית, ספרדית וקוריאנית בתוך דקות',
    headline: 'הופכים את שיעורי הבית בשפה למשחק שהילדים ירצו לשחק בו.',
    intro: 'בוחרים אנגלית, צרפתית, ספרדית או קוריאנית, ואז מעלים תמונה או קובץ—או מקלידים כמה מילים. Sproutlix הופך את החומר למשחק אישי עם הגייה קולית מובנית, מוכן למשחק ולשיתוף בכל מכשיר.',
    createFree: 'צרו משחק ראשון בחינם',
    playSample: 'נסו משחק לדוגמה',
    seeHow: 'ראו איך זה עובד ↓',
    trust: `מתחילים בחינם · ${INITIAL_GAME_QUOTA} המשחקים הראשונים בחינם · הילדים משחקים ללא חשבון`,
    benefits: [
      ['מתחילים מהחומר האמיתי', 'מעלים תמונה או קובץ, מדביקים רשימה, או מתחילים משלוש מילים או משפטים בלבד.'],
      ['מותאם לילד שלכם', 'בוחרים אנגלית, צרפתית, ספרדית או קוריאנית, סוג משחק ואורך. במהלך המשחק אפשר לשמוע את מילות הלימוד בקול.'],
      ['מוכן בתוך דקות', 'Sproutlix משתמש בבינה מלאכותית כדי לבנות פעילות מלאה מהחומר שסיפקתם.'],
      ['משתפים בקישור אחד', 'הילדים יכולים לשחק בטלפון, בטאבלט או במחשב—בלי ליצור חשבון.'],
    ],
    howEyebrow: 'כך זה עובד',
    howTitle: 'מתמונה מהכיתה למשחק מוכן בתוך דקות',
    howIntro: 'משתמשים בחומר שכבר יש לילדכם. Sproutlix דואג להפוך אותו לפעילות.',
    steps: [
      ['מעלים את החומר', 'מצלמים, מעלים קובץ, מדביקים רשימה או מזינים כמה דוגמאות.'],
      ['בוחרים את התרגול', 'בוחרים אנגלית, צרפתית, ספרדית או קוריאנית, ולאחר מכן סוג משחק, אורך והוראות.'],
      ['בודקים ומשתפים', 'עוברים על המשחק ושולחים קישור אחד. אפשר להתחיל לשחק מיד.'],
    ],
    videoEyebrow: 'המוצר האמיתי, התהליך האמיתי',
    videoTitle: 'צפו ברשימה מהכיתה הופכת למשחק',
    videoText: 'ראו איך Sproutlix הופך את רשימת המילים שלמעלה לחידון מוכן לשיתוף.',
    tryGame: 'נסו משחק אמיתי ←',
    samplesEyebrow: 'נסו לפני ההרשמה',
    samplesTitle: 'שחקו באותם משחקים שהילדים יקבלו',
    samplesIntro: 'נסו ארבעה משחקים קצרים שנוצרו ב-Sproutlix. אין צורך בחשבון.',
    sampleCards: [
      ['ערבוב אותיות', 'מרכיבים מילים מאותיות שהתערבבו ובעזרת רמזים.'],
      ['קלפים תואמים', 'מתאימים בין מילות הלימוד לפירוש שלהן ושומעים את ההגייה.'],
      ['חידון קצר', 'שומעים כל מילת לימוד ובוחרים את הפירוש שלה.'],
      ['השלמת מילה', 'בוחרים את המילה שמשלימה כל משפט.'],
    ],
    playThisGame: 'למשחק ←',
    closingTitle: 'מוכנים להפוך את שיעורי הבית בשפה למשחק?',
    closingText: `צרו משחק תרגול אישי בתוך דקות. ${INITIAL_GAME_QUOTA} המשחקים הראשונים בחינם.`,
    footer: 'ההורים יוצרים ומנהלים משחקים · הילדים משחקים ללא חשבון',
  },
}
