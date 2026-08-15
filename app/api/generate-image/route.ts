import { NextRequest, NextResponse } from "next/server";
import { generateDreamImage } from "@/lib/image-gen";
import { getScopedSupabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const { elements, emotion_tone, dream_id } = await request.json();

  if (
    !Array.isArray(elements) ||
    elements.length === 0 ||
    elements.some((e) => typeof e !== "string") ||
    typeof emotion_tone !== "string"
  ) {
    return NextResponse.json(
      { error: "elements(string[])와 emotion_tone(string)이 필요합니다." },
      { status: 400 },
    );
  }

  const prompt =
    "몽환적이고 초현실적인 일러스트 스타일로 꿈의 분위기를 표현한다. " +
    `핵심 요소: ${elements.join(", ")}. ` +
    `전체적인 감정 톤: ${emotion_tone}. ` +
    "부드러운 색감과 상징적인 구도로 표현하고, 사진처럼 사실적이지 않게, 텍스트나 글자는 포함하지 않는다.";

  try {
    const imageUrl = await generateDreamImage(prompt);

    // dream_id가 있으면(꿈이 이미 저장된 상태라면) 나중에 꿈 목록/달력에서도 볼 수 있도록
    // 해당 기록에 이미지를 함께 저장한다. RLS 덕분에 본인 기록만 갱신할 수 있다.
    if (typeof dream_id === "string" && dream_id) {
      const db = getScopedSupabase(request);
      const { data: updated, error: updateError } = await db
        .from("dreams")
        .update({ image_url: imageUrl })
        .eq("id", dream_id)
        .select("id");
      if (updateError) {
        console.error("이미지 저장 실패:", updateError.message);
      } else if (!updated || updated.length === 0) {
        // RLS 정책에 막히면 에러 없이 0건 처리로 조용히 넘어가므로, 명시적으로 로그를 남긴다.
        console.error(
          `이미지 저장 실패: dream_id=${dream_id}에 해당하는 행을 찾지 못했거나 권한이 없습니다.`,
        );
      }
    }

    return NextResponse.json({ image_url: imageUrl });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "분위기 이미지 생성 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
