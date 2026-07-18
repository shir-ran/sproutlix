const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent'

export async function generateWordScramble(
  wordList: string,
  translationLanguage: string
) {
  const prompt = `
You are a children's English vocabulary game generator.

Given this word list: ${wordList}
Translation language: ${translationLanguage}

If list of words is less than 12 words, generate more words that are of a similar subject and the same vocabulary level to complete the list to 12 words.
Generate a word scramble game. For each word:
1. Keep the correct_answer as the original English word (lowercase)
2. Scramble the letters randomly (make sure it is actually scrambled, not in order)
3. Provide a translation clue in ${translationLanguage}

Return ONLY a valid JSON object with no markdown, no code blocks, no explanation — just raw JSON in exactly this structure:
{
  "game_type": "word_scramble",
  "subject": "Vocabulary: [topic based on the words]",
  "items": [
    {
      "id": 1,
      "correct_answer": "elephant",
      "scrambled_letters": ["p", "h", "e", "n", "l", "a", "t", "e"],
      "clue": "פיל"
    }
  ]
}

Rules:
- scrambled_letters must contain exactly the same letters as correct_answer
- scrambled_letters must NOT be in the correct order
- clue must be the ${translationLanguage} translation
- id must be a sequential number starting from 1
- Return ONLY the JSON object, nothing else, no markdown
`

  const response = await fetch(`${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
      },
    }),
  })

  if (!response.ok) {
    const errorBody = await response.json()
    console.error('Gemini error details:', JSON.stringify(errorBody, null, 2))
    throw new Error(`Gemini API error: ${response.status} - ${errorBody?.error?.message || 'Unknown error'}`)
  }

  const data = await response.json()

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text) {
    console.error('No text in Gemini response:', data)
    throw new Error('Gemini returned an empty response')
  }

  // Strip markdown code blocks if Gemini wraps the JSON
  const cleaned = text
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch (e) {
    console.error('Failed to parse Gemini response as JSON:', cleaned)
    throw new Error('Gemini returned invalid JSON')
  }
}

export async function generateMatchingCards(
  wordList: string,
  translationLanguage: string
) {
  const prompt = `
You are a children's English vocabulary game generator.

Given this word list: ${wordList}
Translation language: ${translationLanguage}

Generate a matching cards game. The list must have a MINIMUM of 12 pairs.
If the provided word list has fewer than 12 items, add more related words/expressions to reach exactly 12 pairs.
If it has more than 12, use all of them.

Return ONLY a valid JSON object with no markdown, no code blocks, no explanation — just raw JSON in exactly this structure:
{
  "game_type": "matching_cards",
  "subject": "Vocabulary: [topic based on the words]",
  "items": [
    {
      "id": 1,
      "english": "elephant",
      "translation": "פיל"
    }
  ]
}

Rules:
- Each item must have a unique id starting from 1
- english must be the English word or expression
- translation must be the ${translationLanguage} translation
- Minimum 12 items, no maximum
- Return ONLY the JSON object, nothing else
`

  const response = await fetch(`${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 },
    }),
  })

  if (!response.ok) {
    const errorBody = await response.json()
    console.error('Gemini error details:', JSON.stringify(errorBody, null, 2))
    throw new Error(`Gemini API error: ${response.status} - ${errorBody?.error?.message || 'Unknown error'}`)
  }

  const data = await response.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text) throw new Error('Gemini returned an empty response')

  const cleaned = text
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    throw new Error('Gemini returned invalid JSON')
  }
}

export async function generateVocabularyQuiz(
  topic: string,
  wordList: string,
  translationLanguage: string
) {
  const prompt = `
You are a children's English vocabulary quiz generator.

Given this word list: ${wordList}
Translation language: ${translationLanguage}
Topic: ${topic}

Generate a multiple choice vocabulary quiz. For each word/phrase:
1. The question is the English word or phrase
2. The correct answer is its ${translationLanguage} translation
3. Generate 3 wrong answers that are plausible ${translationLanguage} words/phrases (not the correct answer)
4. If the word list is less than 12 words, generate more words that are of a similar subject and the same vocabulary level to complete the list to 12 words.

Return ONLY a valid JSON object with no markdown, no code blocks — just raw JSON:
{
  "game_type": "quiz",
  "quiz_mode": "vocabulary",
  "subject": "Vocabulary Quiz: ${topic}",
  "items": [
    {
      "id": 1,
      "question": "elephant",
      "correct_answer": "פיל",
      "wrong_answers": ["כלב", "חתול", "סוס"],
      "explanation": null
    }
  ]
}

Rules:
- wrong_answers must have exactly 3 items
- wrong_answers must be plausible but clearly wrong translations
- explanation is always null for vocabulary mode
- Return ONLY the JSON object, nothing else
`

  return await callGemini(prompt)
}

export async function generateGrammarQuiz(
  topic: string,
  sampleQA: string,
  questionCount: number,
  translationLanguage: string
) {
  const prompt = `
You are an expert ESL (English as a Second Language) pedagogical assistant for the "Sproutlix" platform. Your task is to generate an interactive multiple-choice Q&A game for a child practicing English.

The parent provided the following inputs:
- Topic: ${topic}
- Examples/Context: ${sampleQA}
- Number of questions: ${questionCount}

INSTRUCTIONS:
1. Generate exactly the requested number of questions.
2. Each item must be a full, natural question in English (conversation style).
3. Provide exactly 3 options for wrong answers, (distractors) that must represent common grammatical mistakes that non native speakers make for this specific grammar topic (e.g., mixing up do/does, forgetting 's' in present simple, wrong pronouns). 
4. Correct answer must be 100% grammatically correct.
5. Provide a short explanation in ${translationLanguage} explaining why the correct answer is right based on the grammar rule.
6. Follow the same topic, style, and difficulty as the sample questions

You must respond ONLY with a valid JSON object matching the schema below. Do not include any markdown formatting (like \`\`\`json), introduction, or prose.

EXPECTED JSON SCHEMA:
{
  "game_type": "quiz",
  "quiz_mode": "grammar",
  "subject": "Grammar Quiz: ${topic}",
  "items": [
    {
      "id": "number",
      "question": "string (the full question)",
      "wrong_answers": ["string", "string", "string"],
      "correct_answer": "string (must match exactly one of the options)",
      "explanation": "string (explanation in ${translationLanguage} why the correct answer is right)"
    }
  ]
}

`

  return await callGemini(prompt)
}

// Shared Gemini caller
async function callGemini(prompt: string) {
  const response = await fetch(`${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 },
    }),
  })

  if (!response.ok) {
    const errorBody = await response.json()
    console.error('Gemini error details:', JSON.stringify(errorBody, null, 2))
    throw new Error(`Gemini API error: ${response.status} - ${errorBody?.error?.message || 'Unknown error'}`)
  }

  const data = await response.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text) throw new Error('Gemini returned an empty response')

  const cleaned = text
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    throw new Error('Gemini returned invalid JSON')
  }
}

export async function generateFillBlank(
  title: string,
  sentences: { sentence: string; correct_answer: string }[],
  translationLanguage: string
) {
  const prompt = `
You are an expert ESL (English as a Second Language) pedagogical assistant. Your task is to generate an interactive fill in the blank game for a child practicing English.
You are helping create a language learning game for children.

Game Title: ${title}

The parent has written these sentences with a missing word marked as ___:
${sentences.map((s, i) => `${i + 1}. Sentence: "${s.sentence}" | Correct answer: "${s.correct_answer}"`).join('\n')}
Correct answer must be 100% grammatically correct. If parent had provided wrong correct answers, you must correct them.

For each sentence, generate exactly 3 wrong answer options that:
- Are plausible but clearly incorrect in context
- Are the same part of speech as the correct answer
- Are appropriate for children

If the sentences list is less than 12 sentences, generate more sentences that are of a similar subject and the same vocabulary level to complete the list to 12 sentences.

Return ONLY a valid JSON object with no markdown, no code blocks — just raw JSON:
{
  "game_type": "fill_blank",
  "subject": "[Vocabulary or Grammar, based on the sentences]: [topic based on the sentences and title]",
  "items": [
    {
      "id": 1,
      "sentence": "My sister always ___ pink clothes.",
      "correct_answer": "wears",
      "wrong_answers": ["wear", "is wearing", "don't wear"],
      "explanation": "string (explanation in ${translationLanguage} why the correct answer is right)"
    }
  ]
}

Rules:
- Each item must have a unique id starting from 1
- wrong_answers must have exactly 3 items
- explanation must be in ${translationLanguage}
- Return ONLY the JSON object, nothing else
`;

  return await callGemini(prompt);
}