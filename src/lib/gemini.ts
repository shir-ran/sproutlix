import { LEARNING_LANGUAGE_CONFIG, type LearningLanguage } from '@/lib/learning-languages';

export const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent'
const REQUEST_TIMEOUT_MS = 25_000;
const MAX_ATTEMPTS = 3;

function parseGeminiJson(text: string) {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    console.error('Failed to parse Gemini response as JSON:', cleaned);
    throw new Error('Gemini returned invalid JSON');
  }
}

// Shared Gemini caller
export async function callGemini(prompt: string, requestBody?: Record<string, unknown>) {
  if (!process.env.GEMINI_API_KEY) throw new Error('Gemini API key is not configured');
  const requestId = crypto.randomUUID();
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const startedAt = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(requestBody ?? {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7 },
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const message = data?.error?.message || `Gemini request failed (${response.status})`;
        if (response.status < 500 && response.status !== 429) throw new Error(message);
        throw new Error(`Transient Gemini error: ${message}`);
      }
      const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!responseText) throw new Error('Gemini returned an empty response');
      const parsed = parseGeminiJson(responseText);
      console.info(JSON.stringify({ event: 'gemini_success', requestId, attempt, durationMs: Date.now() - startedAt }));
      return parsed;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown Gemini error');
      const isTransient = lastError.name === 'AbortError' || lastError.message.startsWith('Transient Gemini error') || lastError.message === 'Gemini returned an empty response';
      console.warn(JSON.stringify({ event: 'gemini_failure', requestId, attempt, durationMs: Date.now() - startedAt, transient: isTransient, message: lastError.message }));
      if (!isTransient || attempt === MAX_ATTEMPTS) break;
      await new Promise((resolve) => setTimeout(resolve, 300 * 2 ** (attempt - 1)));
    } finally {
      clearTimeout(timeout);
    }
  }
  throw lastError ?? new Error('Gemini request failed');
}

// ── Shared prompt fragments ───────────────────────────────────────────────────

const JSON_RULES = `Return ONLY a valid JSON object with no markdown, no code blocks, no explanation — just raw JSON.`;

const childSafe = (learningLanguage: LearningLanguage) =>
  `You are a children's ${learningLanguage} language learning game generator.`;

// ── Game generators ───────────────────────────────────────────────────────────

export async function generateWordScramble(wordList: string, learningLanguage: LearningLanguage, translationLanguage: string, questionCount: number) {
  const example = LEARNING_LANGUAGE_CONFIG[learningLanguage];
  const prompt = `
${childSafe(learningLanguage)}

Given this word list: ${wordList}
Learning language: ${learningLanguage}
Translation language: ${translationLanguage}

Create exactly ${questionCount} items. If the list has fewer than ${questionCount} words, add similar words at the same vocabulary level; if it has more, choose the ${questionCount} most useful words.
Generate the educational content for a word scramble game. For each word:
1. Keep correct_answer as the original ${learningLanguage} word or phrase (preserve its natural spelling and accents)
2. Provide a translation clue in ${translationLanguage}
Do not create IDs or scrambled letters; the application creates those reliably.

${JSON_RULES}
{
  "game_type": "word_scramble",
  "subject": "Vocabulary: [topic based on the words]",
  "items": [
    {
      "correct_answer": "${example.exampleWord}",
      "clue": "text in ${translationLanguage}"
    }
  ]
}

Rules:
- Return exactly ${questionCount} items
- clue must be the ${translationLanguage} translation
`;
  return await callGemini(prompt);
}

export async function generateMatchingCards(wordList: string, learningLanguage: LearningLanguage, translationLanguage: string, questionCount: number) {
  const example = LEARNING_LANGUAGE_CONFIG[learningLanguage];
  const prompt = `
${childSafe(learningLanguage)}

Given this word list: ${wordList}
Learning language: ${learningLanguage}
Translation language: ${translationLanguage}

Generate a matching cards game with exactly ${questionCount} pairs.
If the word list has fewer than ${questionCount} items, add related words to reach ${questionCount}. If it has more, select the ${questionCount} most useful words.
Do not create IDs; the application assigns them reliably.

${JSON_RULES}
{
  "game_type": "matching_cards",
  "subject": "Vocabulary: [topic based on the words]",
  "items": [
    {
      "english": "${example.exampleWord}",
      "translation": "text in ${translationLanguage}"
    }
  ]
}

Rules:
- Return exactly ${questionCount} items
- The "english" JSON key is a legacy technical field name; put the ${learningLanguage} word in it
- translation must be in ${translationLanguage}
`;
  return await callGemini(prompt);
}

export async function generateVocabularyQuiz(
  topic: string,
  wordList: string,
  learningLanguage: LearningLanguage,
  translationLanguage: string,
  questionCount: number
) {
  const example = LEARNING_LANGUAGE_CONFIG[learningLanguage];
  const prompt = `
${childSafe(learningLanguage)}

Given this word list: ${wordList}
Learning language: ${learningLanguage}
Translation language: ${translationLanguage}
Topic: ${topic}

Generate a multiple choice vocabulary quiz. For each word/phrase:
1. The question is the ${learningLanguage} word or phrase
2. The correct answer is its ${translationLanguage} translation
3. Generate 3 plausible wrong answers in ${translationLanguage}
4. Return exactly ${questionCount} questions. If fewer than ${questionCount} words, add similar words; if more, select ${questionCount}.
5. Do not create IDs; the application assigns them reliably.

${JSON_RULES}
{
  "game_type": "quiz",
  "quiz_mode": "vocabulary",
  "subject": "Vocabulary Quiz: ${topic}",
  "items": [
    {
      "question": "${example.exampleWord}",
      "correct_answer": "text in ${translationLanguage}",
      "wrong_answers": ["text in ${translationLanguage}","text in ${translationLanguage}","text in ${translationLanguage}"],
      "explanation": null
    }
  ]
}

Rules:
- Return exactly ${questionCount} items
- wrong_answers must have exactly 3 items
- explanation is always null for vocabulary mode
`;
  return await callGemini(prompt);
}

export async function generateGrammarQuiz(
  topic: string,
  sampleQA: string,
  questionCount: number,
  learningLanguage: LearningLanguage,
  translationLanguage: string
) {
  const prompt = `
You are an expert ${learningLanguage}-language pedagogical assistant for the Sproutlix platform.

Parent inputs:
- Topic: ${topic}
- Examples: ${sampleQA}
- Learning language: ${learningLanguage}
- Number of questions: ${questionCount}

Generate exactly ${questionCount} questions. Each must be:
1. A full, natural ${learningLanguage} question (conversation style)
2. Have exactly 3 wrong answers representing common mistakes non-native speakers make for this grammar topic
3. Have a 100% grammatically correct answer
4. Include a short explanation in ${translationLanguage} of why the correct answer is right
5. Match the topic, style, and difficulty of the sample questions
6. Do not create IDs; the application assigns them reliably.
7. Never use blanks, underscores, missing-word sentences, or prompts such as "fill in the blank". This is a direct multiple-choice quiz, not a fill-in-the-blank game.

Interpret compact examples written as "phrase - answer" as grammar mappings to test. Do not turn them into sentences with blanks. Keep all questions and answer choices in ${learningLanguage}.

${JSON_RULES}
{
  "game_type": "quiz",
  "quiz_mode": "grammar",
  "subject": "Grammar Quiz: ${topic}",
  "items": [
    {
      "question": "direct question with no blanks or underscores",
      "correct_answer": "string",
      "wrong_answers": ["string","string","string"],
      "explanation": "string in ${translationLanguage}"
    }
  ]
}
`;
  return await callGemini(prompt);
}

export async function generateFillBlank(
  title: string,
  sentences: { sentence: string; correct_answer: string }[],
  learningLanguage: LearningLanguage,
  translationLanguage: string,
  questionCount: number
) {
  const example = LEARNING_LANGUAGE_CONFIG[learningLanguage];
  const prompt = `
You are an expert ${learningLanguage}-language pedagogical assistant for the Sproutlix platform.

Game Title: ${title}
Learning language: ${learningLanguage}

The parent provided these sentences (with ___ marking the blank):
${sentences.map((s, i) => `${i + 1}. "${s.sentence}" | Correct answer: "${s.correct_answer}"`).join('\n')}

If the correct answer is grammatically wrong, correct it.
Return exactly ${questionCount} sentences. If fewer than ${questionCount} were provided, generate similar sentences; if more, select the ${questionCount} most useful.

For each sentence generate exactly 3 wrong answer options that:
- Are plausible but clearly incorrect in context
- Are the same part of speech as the correct answer
- Are appropriate for children

${JSON_RULES}
{
  "game_type": "fill_blank",
  "subject": "[Vocabulary or Grammar]: [topic]",
  "items": [
    {
      "sentence": "${example.exampleSentence}",
      "correct_answer": "${example.exampleAnswer}",
      "wrong_answers": ["string","string","string"],
      "explanation": "string in ${translationLanguage}"
    }
  ]
}

Rules:
- Return exactly ${questionCount} items
- wrong_answers must have exactly 3 items
- explanation must be in ${translationLanguage}
- Do not create IDs; the application assigns them reliably.
`;
  return await callGemini(prompt);
}
