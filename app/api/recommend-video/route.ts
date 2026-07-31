import { NextRequest, NextResponse } from "next/server";
import { searchSleepVideos } from "@/lib/youtube";
import { NEGATIVE_EMOTION_TONES } from "@/lib/claude";

export async function POST(request: NextRequest) {
  const { emotion_tone } = await request.json();

  if (typeof emotion_tone !== "string") {
    return NextResponse.json(
      { error: "emotion_tone(string)이 필요합니다." },
      { status: 400 },
    );
  }

  const isNegative = (
    NEGATIVE_EMOTION_TONES as readonly string[]
  ).includes(emotion_tone);

  if (!isNegative) {
    return NextResponse.json({ recommended: false, videos: [] });
  }

  try {
    const videos = await searchSleepVideos("수면 유도 음악 편안한 잠들기");
    return NextResponse.json({ recommended: true, videos });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "영상 추천 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
