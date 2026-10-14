import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { extractWordsFromImage, extractWordsFromText } from '@/lib/bulkgemini';
import { checkRateLimit } from '@/lib/rate-limit';
import { isLearningLanguage } from '@/lib/learning-languages';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  // Auth check
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const rateLimit = checkRateLimit(`extract-words:${user.id}`, 6, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: rateLimit.retryAfterSeconds },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } }
    );
  }

  const formData = await request.formData();
  const file = formData.get('file') as File;
  const learningLanguage = formData.get('learningLanguage');

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }
  if (!isLearningLanguage(learningLanguage)) {
    return NextResponse.json({ error: 'Invalid learning language' }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: 'Files must be between 1 byte and 10 MB' }, { status: 400 });
  }

  const mimeType = file.type;
  const fileName = file.name.toLowerCase();

  try {
    // ── Image files → Gemini vision ──────────────────────────────
    if (
      mimeType.startsWith('image/') ||
      fileName.endsWith('.jpg') ||
      fileName.endsWith('.jpeg') ||
      fileName.endsWith('.png') ||
      fileName.endsWith('.webp')
    ) {
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      const result = await extractWordsFromImage(base64, mimeType || 'image/jpeg', learningLanguage);
      return NextResponse.json(result);
    }

    // ── PDF → pdf-parse → Gemini text ────────────────────────────
    if (mimeType === 'application/pdf' || fileName.endsWith('.pdf')) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      // Dynamic import to avoid build issues
      const pdfParseModule = await import('pdf-parse');
      const pdfParse = (pdfParseModule as unknown as { default?: (input: Buffer) => Promise<{ text: string }> }).default;
      if (!pdfParse) throw new Error('PDF parser is unavailable');
      const parsed = await pdfParse(buffer);
      const result = await extractWordsFromText(parsed.text, learningLanguage);
      return NextResponse.json(result);
    }

    // ── DOCX → mammoth → Gemini text ─────────────────────────────
    if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      fileName.endsWith('.docx') ||
      fileName.endsWith('.doc')
    ) {
      const arrayBuffer = await file.arrayBuffer();
      const mammoth = await import('mammoth');
      const { value: text } = await mammoth.extractRawText({ buffer: Buffer.from(arrayBuffer) });
      const result = await extractWordsFromText(text, learningLanguage);
      return NextResponse.json(result);
    }

    // ── TXT / CSV → plain text → Gemini text ─────────────────────
    if (
      mimeType === 'text/plain' ||
      mimeType === 'text/csv' ||
      fileName.endsWith('.txt') ||
      fileName.endsWith('.csv')
    ) {
      const text = await file.text();
      const result = await extractWordsFromText(text, learningLanguage);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Extraction failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
