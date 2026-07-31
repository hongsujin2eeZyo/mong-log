import { NextRequest, NextResponse } from "next/server";
import { searchSymbols } from "@/lib/rag";
import { generateInterpretation } from "@/lib/claude";

export async function POST(request: NextRequest) {
  const { dreamText } = await request.json();

  if (typeof dreamText !== "string" || !dreamText.trim()) {
    return NextResponse.json(
      { error: "dreamText가 필요합니다." },
      { status: 400 },
    );
  }

  try {
    const symbols = await searchSymbols(dreamText);
    const result = await generateInterpretation(dreamText, symbols);

    return NextResponse.json({
      interpretation: result.interpretation,
      elements: result.elements,
      emotion_tone: result.emotion_tone,
      interpretation_sources: symbols.map((s) => ({
        symbol: s.symbol,
        traditional_meaning: s.traditional_meaning,
        psychological_meaning: s.psychological_meaning,
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "꿈 해석 생성 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
