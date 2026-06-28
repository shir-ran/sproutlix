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