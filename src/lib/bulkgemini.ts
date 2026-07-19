import { callGemini, GEMINI_API_URL } from './gemini'

export async function extractWordsFromImage(
  base64Image: string,
  mimeType: string
): Promise<{ words: string[]; summary: string; flagged: { word: string; reason: string }[] }> {
  const prompt = `You are processing a vocabulary word list for a children's English learning app.

1. Extract all vocabulary words or phrases visible in this image.
2. Summarize what kind of words they are in one sentence (topic, level, give 3 examples).
3. Flag any words that are: misspelled, explicit/inappropriate for children, or clearly don't fit the list theme.

Return this exact JSON with no markdown or explanation:
{
  "words": ["elephant", "lion", "zebra"],
  "summary": "32 animal vocabulary words at beginner level (elephant, lion, zebra...)",
  "flagged": [
    { "word": "damn", "reason": "may not be appropriate for children" }
  ]
}`;

  const body = {
    contents: [
      {
        parts: [
          { text: prompt },
          { inline_data: { mime_type: mimeType, data: base64Image } },
        ],
      },
    ],
  };

  const res = await fetch(
    `${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  );

  const json = await res.json();
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  const cleaned = text.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

// ── Bulk: extract words from plain text (PDF/DOCX/TXT) ───────────────────

export async function extractWordsFromText(
  text: string
): Promise<{ words: string[]; summary: string; flagged: { word: string; reason: string }[] }> {
  const prompt = `You are processing a vocabulary word list for a children's English learning app.

Here is the text content of a document:
"""
${text.slice(0, 8000)}
"""

1. Extract all vocabulary words or phrases from this text.
2. Summarize what kind of words they are in one sentence (topic, level, give 3 examples).
3. Flag any words that are: misspelled, explicit/inappropriate for children, or clearly don't fit the list theme.

Return this exact JSON with no markdown or explanation:
{
  "words": ["elephant", "lion", "zebra"],
  "summary": "32 animal vocabulary words at beginner level (elephant, lion, zebra...)",
  "flagged": [
    { "word": "damn", "reason": "may not be appropriate for children" }
  ]
}`;

  const raw = await callGemini(prompt);
  // callGemini returns parsed JSON already for array responses,
  // but here we need the full object — so call directly
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );
  const json = await res.json();
  const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  const cleaned = responseText.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

// ── Bulk: group words into themed batches ────────────────────────────────

export async function groupWords(
  words: string[],
  wordsPerGroup: number
): Promise<string[][]> {
  const prompt = `You are preparing vocabulary words for children's learning games.

Split this list of ${words.length} words into groups of approximately ${wordsPerGroup} words each.
Group related or thematically similar words together where possible.
Every word must appear in exactly one group.
Groups should be as equal in size as possible.

Words: ${JSON.stringify(words)}

Return ONLY a JSON array of arrays, no markdown, no explanation:
[["elephant","lion","zebra"],["apple","banana","mango"]]`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );
  const json = await res.json();
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '[]';
  const cleaned = text.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}