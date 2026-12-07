import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { BodyInsight, UserProfile } from '@/types/svastha';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      profile: UserProfile | null;
      deterministicInsights: BodyInsight[];
    };

    const { profile, deterministicInsights } = body;
    if (!Array.isArray(deterministicInsights) || deterministicInsights.length === 0) {
      return NextResponse.json({
        aiConfigured: Boolean(process.env.GEMINI_API_KEY),
        insights: [],
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        aiConfigured: false,
        insights: deterministicInsights,
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are the non-diagnostic health-education writer for SVASTHA (Personal Human Digital Twin).
Given the user's goal (${profile?.wellnessGoal ?? 'balanced_wellness'}) and these evidence-based lifestyle insights computed strictly from recorded logs, refine ONLY the natural-language phrasing of "whyItMatters", "possibleEffect", and "suggestion" for clarity, warmth, and non-medical accessibility.
Rules:
1. NEVER change numbers, dates, or "whatReported".
2. NEVER diagnose diseases or claim to know the internal condition of organs. Use careful phrasing ("may contribute to", "supports").
3. Return a JSON array of objects with fields: id, whyItMatters, possibleEffect, suggestion.

Insights JSON:
${JSON.stringify(
  deterministicInsights.map((i) => ({
    id: i.id,
    title: i.title,
    whatReported: i.whatReported,
    whyItMatters: i.whyItMatters,
    possibleEffect: i.possibleEffect,
    suggestion: i.suggestion,
  }))
)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text;
    if (!text) {
      return NextResponse.json({ aiConfigured: true, insights: deterministicInsights });
    }

    const parsed = JSON.parse(text) as Array<{
      id: string;
      whyItMatters?: string;
      possibleEffect?: string;
      suggestion?: string;
    }>;

    const byId = new Map(parsed.map((item) => [item.id, item]));
    const enriched = deterministicInsights.map((insight) => {
      const update = byId.get(insight.id);
      if (!update) return insight;
      return {
        ...insight,
        whyItMatters: update.whyItMatters || insight.whyItMatters,
        possibleEffect: update.possibleEffect || insight.possibleEffect,
        suggestion: update.suggestion || insight.suggestion,
        aiEnhanced: true,
      };
    });

    return NextResponse.json({ aiConfigured: true, insights: enriched });
  } catch {
    return NextResponse.json(
      { error: 'Unable to process AI insight enhancement.', aiConfigured: false },
      { status: 500 }
    );
  }
}
