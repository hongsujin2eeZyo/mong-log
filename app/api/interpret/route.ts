import { NextRequest, NextResponse } from "next/server";
import { searchSymbols } from "@/lib/rag";
import { generateInterpretation } from "@/lib/claude";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const { dreamText, mood, memory_vividness, character_tags, is_demo } =
    await request.json();

  if (typeof dreamText !== "string" || !dreamText.trim()) {
    return NextResponse.json(
      { error: "dreamText가 필요합니다." },
      { status: 400 },
    );
  }

  try {
    const { symbols, embedding } = await searchSymbols(dreamText);
    const result = await generateInterpretation(dreamText, symbols);
    const interpretationSources = symbols.map((s) => ({
      symbol: s.symbol,
      traditional_meaning: s.traditional_meaning,
      psychological_meaning: s.psychological_meaning,
    }));

    const { data: saved, error: saveError } = await supabase
      .from("dreams")
      .insert({
        content: dreamText,
        mood: mood ?? null,
        memory_vividness: memory_vividness ?? null,
        character_tags: character_tags ?? null,
        interpretation: result.interpretation,
        interpretation_sources: interpretationSources,
        elements: result.elements,
        emotion_tone: result.emotion_tone,
        embedding,
        is_demo: is_demo ?? false,
      })
      .select("id, created_at")
      .single();

    if (saveError) {
      // 해석 자체는 성공했으므로, 저장 실패는 결과를 날리지 않고 알림만 덧붙여 반환한다.
      console.error("dreams 저장 실패:", saveError.message);
    }

    return NextResponse.json({
      interpretation: result.interpretation,
      elements: result.elements,
      emotion_tone: result.emotion_tone,
      interpretation_sources: interpretationSources,
      dream_id: saved?.id ?? null,
      saved: !saveError,
      ...(saveError ? { save_error: saveError.message } : {}),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "꿈 해석 생성 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
