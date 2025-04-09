// app/api/ocr/route.ts
import { NextResponse } from 'next/server';
import * as Tesseract from 'tesseract.js';

export async function POST(req: Request) {
  const data = await req.formData();
  const file = data.get('file') as File;

  if (!file) return NextResponse.json({ error: 'Aucune image fournie' }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await Tesseract.recognize(buffer, 'fra');

  return NextResponse.json({ text: result.data.text });
}
