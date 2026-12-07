import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        aiConfigured: false,
        message:
          'Server speech-to-text is not configured (GEMINI_API_KEY missing). Use the text command input below.',
      });
    }

    const body = (await req.json()) as {
      audioBase64?: string;
      mimeType?: string;
    };

    if (!body.audioBase64) {
      return NextResponse.json(
        { error: 'No audio recording was provided.' },
        { status: 400 }
      );
    }

    const rawBase64 = body.audioBase64.includes(',')
      ? body.audioBase64.split(',')[1]
      : body.audioBase64;
    const mimeType = body.mimeType || 'audio/webm';

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          inlineData: {
            data: rawBase64,
            mimeType,
          },
        },
        {
          text: 'Transcribe this brief spoken wellness command verbatim in plain English text. Return ONLY the spoken words without extra commentary. If no speech is audible, return an empty string.',
        },
      ],
    });

    const transcript = (response.text ?? '').trim();
    return NextResponse.json({ aiConfigured: true, transcript });
  } catch {
    return NextResponse.json(
      {
        aiConfigured: Boolean(process.env.GEMINI_API_KEY),
        error: 'Unable to transcribe audio recording. Please type your command below.',
      },
      { status: 500 }
    );
  }
}
