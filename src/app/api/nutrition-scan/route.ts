import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { buildNutritionExplanation } from '@/lib/nutritionAnalyzer';
import { NutritionScanResult, WellnessGoal } from '@/types/svastha';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
      manualScan?: Omit<NutritionScanResult, 'explanation' | 'analyzedAt' | 'source'>;
      profileGoal?: WellnessGoal;
    };

    if (body.manualScan) {
      const base: Omit<NutritionScanResult, 'explanation'> = {
        ...body.manualScan,
        source: 'manual_entry',
        analyzedAt: new Date().toISOString(),
      };
      const result: NutritionScanResult = {
        ...base,
        explanation: buildNutritionExplanation(base, body.profileGoal),
      };
      return NextResponse.json({
        aiConfigured: Boolean(process.env.GEMINI_API_KEY),
        result,
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        aiConfigured: false,
        requiresManualEntry: true,
        message:
          'Multimodal image-analysis AI (GEMINI_API_KEY) is not configured in this environment. Use the manual label entry form below—no values will ever be fabricated.',
      });
    }

    if (!body.imageBase64) {
      return NextResponse.json(
        { error: 'No label image was provided.' },
        { status: 400 }
      );
    }

    const rawBase64 = body.imageBase64.includes(',')
      ? body.imageBase64.split(',')[1]
      : body.imageBase64;
    const mimeType = body.mimeType || 'image/jpeg';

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
          text: `Inspect this nutrition label / food package image carefully.
Extract ONLY values that are clearly visible and readable on the label.
CRITICAL: If a value is missing, cropped, or illegible, return null (or [] for arrays). NEVER guess or invent nutrition values.
Return strictly valid JSON with keys:
{
  "productName": string | null,
  "servingSize": string | null,
  "calories": number | null,
  "proteinG": number | null,
  "carbsG": number | null,
  "fatsG": number | null,
  "sugarG": number | null,
  "ingredients": string[],
  "allergens": string[]
}`,
        },
      ],
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text;
    if (!text) {
      return NextResponse.json(
        {
          aiConfigured: true,
          requiresManualEntry: true,
          message: 'Could not read label text clearly. Please enter or adjust fields manually.',
        },
        { status: 200 }
      );
    }

    const extracted = JSON.parse(text) as {
      productName?: string | null;
      servingSize?: string | null;
      calories?: number | null;
      proteinG?: number | null;
      carbsG?: number | null;
      fatsG?: number | null;
      sugarG?: number | null;
      ingredients?: string[];
      allergens?: string[];
    };

    const base: Omit<NutritionScanResult, 'explanation'> = {
      productName: extracted.productName ?? null,
      servingSize: extracted.servingSize ?? null,
      calories: typeof extracted.calories === 'number' ? extracted.calories : null,
      proteinG: typeof extracted.proteinG === 'number' ? extracted.proteinG : null,
      carbsG: typeof extracted.carbsG === 'number' ? extracted.carbsG : null,
      fatsG: typeof extracted.fatsG === 'number' ? extracted.fatsG : null,
      sugarG: typeof extracted.sugarG === 'number' ? extracted.sugarG : null,
      ingredients: Array.isArray(extracted.ingredients) ? extracted.ingredients : [],
      allergens: Array.isArray(extracted.allergens) ? extracted.allergens : [],
      source: 'ai_vision',
      analyzedAt: new Date().toISOString(),
    };

    const result: NutritionScanResult = {
      ...base,
      explanation: buildNutritionExplanation(base, body.profileGoal),
    };

    return NextResponse.json({ aiConfigured: true, result });
  } catch {
    return NextResponse.json(
      {
        aiConfigured: Boolean(process.env.GEMINI_API_KEY),
        requiresManualEntry: true,
        message: 'Label analysis encountered an error. You can enter or correct the values manually below.',
      },
      { status: 200 }
    );
  }
}
