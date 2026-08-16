import { NextRequest, NextResponse } from "next/server";
import { searchSymbols } from "@/lib/rag";
import { generateInterpretation } from "@/lib/claude";
import { getScopedSupabase } from "@/lib/supabase";
import { kstDayStart } from "@/lib/kst-date";

export async function POST(request: NextRequest) {
  const { dreamText, mood, memory_vividness, character_tags, location_tags } =
    await request.json();

  if (typeof dreamText !== "string" || !dreamText.trim()) {
    return NextResponse.json(
      { error: "dreamText가 필요합니다." },
      { status: 400 },
    );
  }

  try {
    // Authorization 헤더에 액세스 토큰(익명 인증 포함)이 있으면 그 사용자 권한으로
    // 스코핑된 클라이언트를 쓴다 - RLS의 "본인 기록" 정책을 그대로 통과시키기 위함.
    const db = getScopedSupabase(request);
    const {
      data: { user },
    } = await db.auth.getUser();

    // 하루 1회 제한: Claude/OpenAI 호출 전에 먼저 확인해서 불필요한 비용을 막는다.
    if (user) {
      const todayStart = kstDayStart();

      const { count, error: countError } = await db
        .from("dreams")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .gte("created_at", todayStart.toISOString());

      if (countError) {
        console.error("일일 제한 확인 실패:", countError.message);
      } else if ((count ?? 0) >= 1) {
        return NextResponse.json(
          { error: "하루에 한 번만 해석을 받을 수 있어요. 내일 다시 시도해주세요." },
          { status: 429 },
        );
      }
    }

    const { symbols, embedding } = await searchSymbols(dreamText);
    const result = await generateInterpretation(dreamText, symbols, mood);
    const interpretationSources = symbols.map((s) => ({
      symbol: s.symbol,
      traditional_meaning: s.traditional_meaning,
      psychological_meaning: s.psychological_meaning,
    }));
    // dreams.interpretation은 단일 텍스트 컬럼이라 두 관점을 하나로 합쳐 저장한다.
    const combinedInterpretation = `${result.traditional_interpretation}\n\n${result.psychological_interpretation}`;

    const { data: saved, error: saveError } = await db
      .from("dreams")
      .insert({
        user_id: user?.id ?? null,
        title: result.title,
        content: dreamText,
        mood: mood ?? null,
        memory_vividness: memory_vividness ?? null,
        character_tags: character_tags ?? null,
        location_tags: location_tags ?? null,
        interpretation: combinedInterpretation,
        interpretation_sources: interpretationSources,
        elements: result.elements,
        emotion_tone: result.emotion_tone,
        embedding,
      })
      .select("id, created_at")
      .single();

    if (saveError) {
      // 해석 자체는 성공했으므로, 저장 실패는 결과를 날리지 않고 알림만 덧붙여 반환한다.
      console.error("dreams 저장 실패:", saveError.message);
    }

    return NextResponse.json({
      title: result.title,
      traditional_interpretation: result.traditional_interpretation,
      psychological_interpretation: result.psychological_interpretation,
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
