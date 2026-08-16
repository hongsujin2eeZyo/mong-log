import { NextRequest, NextResponse } from "next/server";
import { searchCalmingVideos } from "@/lib/youtube";
import { NEGATIVE_EMOTION_TONES } from "@/lib/claude";

// 사용자가 이 추천을 받는 시점은 자기 전이 아니라 기상 직후(꿈을 기록한 직후)라서,
// "수면 유도" 음악이 아니라 낮에 들어도 자연스러운 "마음 치유/힐링" 음악을 검색한다.
// 감정 톤과 무관하게 항상 같은 검색어를 쓰면 YouTube가 매번 거의 동일한 상위 결과를
// 돌려줘서 "맨날 같은 영상"으로 느껴진다. 톤별로 여러 검색어를 두고 그때그때
// 무작위로 골라 검색어 자체를 다양하게 만든다.
const SEARCH_QUERIES: Record<string, string[]> = {
  악몽: ["악몽 후 마음 안정 힐링 음악", "무서운 꿈 진정 치유 사운드"],
  불안: ["불안 완화 마음 치유 음악", "마음 진정 힐링 사운드"],
  슬픔: ["위로되는 잔잔한 힐링 음악", "마음을 다독이는 치유 피아노"],
  혼란: ["마음 정리 명상 힐링 음악", "생각 비우는 마음 치유 사운드"],
};

const DEFAULT_QUERIES = ["마음 치유 힐링 음악", "편안한 마음 안정 사운드"];

function pickQuery(emotionTone: string): string {
  const queries = SEARCH_QUERIES[emotionTone] ?? DEFAULT_QUERIES;
  return queries[Math.floor(Math.random() * queries.length)];
}

/** 특정 꿈의 감정 톤과 무관하게, 메인 페이지의 "감정 케어" 카드처럼 그냥
 *  편안한 음악 후보를 바로 보여주고 싶을 때 쓰는 범용 조회용 엔드포인트. */
export async function GET() {
  try {
    const videos = await searchCalmingVideos(pickQuery(""));
    return NextResponse.json({ videos });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "영상 추천 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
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
    const videos = await searchCalmingVideos(pickQuery(emotion_tone));
    return NextResponse.json({ recommended: true, videos });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "영상 추천 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
