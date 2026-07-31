import { NextRequest, NextResponse } from "next/server";
import { generateDreamImage } from "@/lib/image-gen";

export async function POST(request: NextRequest) {
  const { elements, emotion_tone } = await request.json();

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
    return NextResponse.json({ image_url: imageUrl });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "분위기 이미지 생성 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
