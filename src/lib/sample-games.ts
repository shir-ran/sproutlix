export const sampleGames = {
  'conversation-starters': {
    title: 'Conversation starters word scramble',
    gameType: 'word_scramble' as const,
    instructions: 'סדר את האותיות בסדר הנכון כדי ליצור את המילה המתאימה באנגלית לרמז',
    wrongMessage: 'כמעט! נסה שוב.',
    finishedMessage: 'איזה מומחה לברכות! סיימת את כל המילים.',
    payload: {
      game_type: 'word_scramble',
      subject: 'Conversation starters',
      items: [
        { id: 1, correct_answer: 'hello', scrambled_letters: ['o', 'l', 'l', 'e', 'h'], clue: 'שלום' },
        { id: 2, correct_answer: 'please', scrambled_letters: ['d', 'a', 'p', 'n', 'a'], clue: 'בבקשה' },
        { id: 3, correct_answer: 'goodbye', scrambled_letters: ['y', 'o', 'o', 'b', 'e', 'g' ,'d'], clue: 'להתראות' },
        { id: 4, correct_answer: 'thanks', scrambled_letters: ['k', 's', 't', 'a', 'h', 'n'], clue: 'תודה' },
      ],
    },
  },
  'travel-words-matching': {
    title: 'Travel words matching',
    gameType: 'matching_cards' as const,
    instructions: 'Match each English word with its Hebrew meaning.',
    wrongMessage: 'Try a different pair.',
    finishedMessage: 'You matched them all!',
    payload: {
      "items": [
        {
          "id": 1,
          "english": "Interesting",
          "translation": "מעניין"
        },
        {
          "id": 2,
          "english": "Vacation",
          "translation": "חופשה"
        },
        {
          "id": 3,
          "english": "Visitors",
          "translation": "מבקרים"
        },
        {
          "id": 4,
          "english": "Key",
          "translation": "מפתח"
        },
        {
          "id": 5,
          "english": "Beach",
          "translation": "חוף ים"
        },
        {
          "id": 6,
          "english": "Staying",
          "translation": "שוהה"
        },
        {
          "id": 7,
          "english": "Gate",
          "translation": "שער"
        },
        {
          "id": 8,
          "english": "Hotel",
          "translation": "מלון"
        },
        {
          "id": 9,
          "english": "Suitcase",
          "translation": "מזוודה"
        },
        {
          "id": 10,
          "english": "Passport",
          "translation": "דרכון"
        }
      ],
      "subject": "Vocabulary: Vacation and Travel",
      "game_type": "matching_cards"
    },
  },
  'technology-quick-quiz': {
    title: 'Vocabulary Quiz: Technology vocabulary',
    gameType: 'quiz' as const,
    instructions: 'Choose the word that best matches each English word.',
    wrongMessage: 'Good try—pick another answer.',
    finishedMessage: 'Technology champion!',
    payload: {
      "items": [
        {
          "id": 1,
          "question": "video games",
          "explanation": null,
          "wrong_answers": [
            "משחקי קופסה",
            "סרטים",
            "ספרים"
          ],
          "correct_answer": "משחקי וידאו"
        },
        {
          "id": 2,
          "question": "television",
          "explanation": null,
          "wrong_answers": [
            "רדיו",
            "מחשב",
            "טלפון"
          ],
          "correct_answer": "טלוויזיה"
        },
        {
          "id": 3,
          "question": "console",
          "explanation": null,
          "wrong_answers": [
            "מקלדת",
            "עכבר",
            "מסך"
          ],
          "correct_answer": "קונסולה"
        },
        {
          "id": 4,
          "question": "music",
          "explanation": null,
          "wrong_answers": [
            "ציור",
            "ריקוד",
            "ספורט"
          ],
          "correct_answer": "מוזיקה"
        },
        {
          "id": 5,
          "question": "listen",
          "explanation": null,
          "wrong_answers": [
            "לראות",
            "לדבר",
            "לכתוב"
          ],
          "correct_answer": "להקשיב"
        },
        {
          "id": 6,
          "question": "museums",
          "explanation": null,
          "wrong_answers": [
            "פארקים",
            "בתי ספר",
            "חנויות"
          ],
          "correct_answer": "מוזיאונים"
        },
        {
          "id": 7,
          "question": "computer",
          "explanation": null,
          "wrong_answers": [
            "טלפון",
            "שעון",
            "מקרר"
          ],
          "correct_answer": "מחשב"
        },
        {
          "id": 8,
          "question": "internet",
          "explanation": null,
          "wrong_answers": [
            "דואר",
            "ספרייה",
            "עיתון"
          ],
          "correct_answer": "אינטרנט"
        },
        {
          "id": 9,
          "question": "smartphone",
          "explanation": null,
          "wrong_answers": [
            "טלוויזיה חכמה",
            "מחשב נייד",
            "מכתב"
          ],
          "correct_answer": "טלפון חכם"
        },
        {
          "id": 10,
          "question": "screen",
          "explanation": null,
          "wrong_answers": [
            "כפתור",
            "כבל",
            "מקלדת"
          ],
          "correct_answer": "מסך"
        }
      ],
      "subject": "Vocabulary Quiz: Technology vocabulary",
      "game_type": "quiz",
      "quiz_mode": "vocabulary" as const
    },
  },
  'possessives-fill-the-blank': {
    title: 'practice possessive adjectives',
    gameType: 'fill_blank' as const,
    instructions: 'Choose the word that completes each sentence.',
    wrongMessage: 'Not quite—try another word.',
    finishedMessage: 'Every sentence complete!',
    payload: {
      "items": [
        {
          "id": 1,
          "sentence": "I have a pink skirt. This is ___ skirt.",
          "explanation": "המשפט מדבר עליי ('I have...'), לכן כינוי השייכות המתאים הוא 'my' (שלי).",
          "wrong_answers": [
            "your",
            "his",
            "her"
          ],
          "correct_answer": "my"
        },
        {
          "id": 2,
          "sentence": "Shira has a blue bag. That is ___ bag.",
          "explanation": "שירה היא בת ('Shira'), לכן כינוי השייכות המתאים הוא 'her' (שלה).",
          "wrong_answers": [
            "his",
            "their",
            "our"
          ],
          "correct_answer": "her"
        },
        {
          "id": 3,
          "sentence": "Spiderman and Ironman have a secret lab. That is ___ lab.",
          "explanation": "ספיידרמן ואיירון מן הם רבים ('Spiderman and Ironman'), לכן כינוי השייכות המתאים הוא 'their' (שלהם).",
          "wrong_answers": [
            "our",
            "your",
            "its"
          ],
          "correct_answer": "their"
        },
        {
          "id": 4,
          "sentence": "You have a fast bicycle. This is ___ bicycle.",
          "explanation": "המשפט פונה אליך ('You have...'), לכן כינוי השייכות המתאים הוא 'your' (שלך).",
          "wrong_answers": [
            "my",
            "his",
            "their"
          ],
          "correct_answer": "your"
        },
        {
          "id": 5,
          "sentence": "David has a cute dog. That is ___ dog.",
          "explanation": "דוד הוא בן ('David'), לכן כינוי השייכות המתאים הוא 'his' (שלו).",
          "wrong_answers": [
            "her",
            "its",
            "your"
          ],
          "correct_answer": "his"
        },
        {
          "id": 6,
          "sentence": "The cat has a small bell. This is ___ bell.",
          "explanation": "החתול הוא בעל חיים ביחיד ('The cat'), לכן כינוי השייכות המתאים הוא 'its' (שלו/שלה לחיה).",
          "wrong_answers": [
            "his",
            "her",
            "their"
          ],
          "correct_answer": "its"
        },
        {
          "id": 7,
          "sentence": "We have a big house. This is ___ house.",
          "explanation": "המשפט מדבר עלינו ('We have...'), לכן כינוי השייכות המתאים הוא 'our' (שלנו).",
          "wrong_answers": [
            "my",
            "their",
            "your"
          ],
          "correct_answer": "our"
        },
        {
          "id": 8,
          "sentence": "The birds have a nest. That is ___ nest.",
          "explanation": "הציפורים הן ברבים ('The birds'), לכן כינוי השייכות המתאים הוא 'their' (שלהן).",
          "wrong_answers": [
            "its",
            "our",
            "his"
          ],
          "correct_answer": "their"
        },
        {
          "id": 9,
          "sentence": "I have a green pencil. This is ___ pencil.",
          "explanation": "המשפט מדבר עליי ('I have...'), לכן כינוי השייכות המתאים הוא 'my' (שלי).",
          "wrong_answers": [
            "your",
            "his",
            "its"
          ],
          "correct_answer": "my"
        },
        {
          "id": 10,
          "sentence": "Noam and I have a red ball. This is ___ ball.",
          "explanation": "נועם ואני זה אנחנו ('Noam and I'), לכן כינוי השייכות המתאים הוא 'our' (שלנו).",
          "wrong_answers": [
            "their",
            "my",
            "your"
          ],
          "correct_answer": "our"
        }
      ],
      "subject": "Grammar: Possessive Adjectives",
    },
  },
}

export type SampleGameSlug = keyof typeof sampleGames

export const sampleGameCards: Array<{
  slug: SampleGameSlug
  emoji: string
  label: string
  description: string
}> = [
  { slug: 'conversation-starters', emoji: '🔤', label: 'Word scramble', description: 'Build words from mixed-up letters and helpful clues.' },
  { slug: 'travel-words-matching', emoji: '🃏', label: 'Matching cards', description: 'Match English words with their meanings.' },
  { slug: 'technology-quick-quiz', emoji: '❓', label: 'Quick quiz', description: 'Answer short multiple-choice questions.' },
  { slug: 'possessives-fill-the-blank', emoji: '📝', label: 'Fill the blank', description: 'Choose the word that completes each sentence.' },
]
