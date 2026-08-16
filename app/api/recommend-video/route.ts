import { NextRequest, NextResponse } from "next/server";
import { searchSleepVideos } from "@/lib/youtube";
import { NEGATIVE_EMOTION_TONES } from "@/lib/claude";

// 감정 톤과 무관하게 항상 같은 검색어를 쓰면 YouTube가 매번 거의 동일한 상위 결과를
// 돌려줘서 "맨날 같은 영상"으로 느껴진다. 톤별로 여러 검색어를 두고 그때그때
// 무작위로 골라 검색어 자체를 다양하게 만든다.
const SEARCH_QUERIES: Record<string, string[]> = {
  악몽: ["악몽 후 마음 안정 명상 음악", "무서운 꿈 진정 힐링 사운드"],
  불안: ["불안 완화 수면 음악", "마음 진정 백색소음 수면"],
  슬픔: ["위로되는 잔잔한 음악 수면", "마음을 다독이는 힐링 피아노"],
  혼란: ["마음 정리 명상 음악 수면", "생각 비우는 수면 유도 사운드"],
};

const DEFAULT_QUERIES = ["수면 유도 음악 편안한 잠들기", "숙면을 위한 자연 소리"];

function pickQuery(emotionTone: string): string {
  const queries = SEARCH_QUERIES[emotionTone] ?? DEFAULT_QUERIES;
  return queries[Math.floor(Math.random() * queries.length)];
}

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
    const videos = await searchSleepVideos(pickQuery(emotion_tone));
    return NextResponse.json({ recommended: true, videos });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "영상 추천 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
