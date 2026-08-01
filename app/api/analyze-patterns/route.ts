import { NextRequest, NextResponse } from "next/server";
import { getScopedSupabase } from "@/lib/supabase";
import { clusterEmbeddings, pickClusterCount } from "@/lib/clustering";
import { generateClusterInsight } from "@/lib/claude";

interface DreamRow {
  id: string;
  elements: string[] | null;
  emotion_tone: string | null;
  embedding: string | number[] | null;
  created_at: string;
}

/** 감정 톤을 -100~100 점수로 환산해 감정 흐름 그래프에 사용한다. */
const EMOTION_SCORE: Record<string, number> = {
  평온: 60,
  설렘: 100,
  슬픔: -40,
  불안: -70,
  혼란: -20,
  악몽: -100,
};

function parseEmbedding(embedding: string | number[]): number[] {
  return typeof embedding === "string" ? JSON.parse(embedding) : embedding;
}

function countBy(values: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const v of values) {
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function mostFrequent(values: string[], topN: number): string[] {
  return countBy(values)
    .slice(0, topN)
    .map(([value]) => value);
}

export async function POST(request: NextRequest) {
  const db = getScopedSupabase(request);
  const { data, error } = await db
    .from("dreams")
    .select("id, elements, emotion_tone, embedding, created_at")
    .not("embedding", "is", null)
    .order("created_at", { ascending: true });

  if (error) {
    console.error(error);
    return NextResponse.json(
      { error: "꿈 기록 조회 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }

  const dreams = (data ?? []) as DreamRow[];
  const clusterCount = pickClusterCount(dreams.length);

  if (clusterCount === 0) {
    return NextResponse.json(
      {
        error:
          "패턴 분석을 하기엔 꿈 기록이 너무 적습니다 (최소 4개 필요). 더 기록해보세요.",
      },
      { status: 400 },
    );
  }

  const embeddings = dreams.map((d) => parseEmbedding(d.embedding!));
  const clusterIndices = clusterEmbeddings(embeddings, clusterCount);

  const groups = new Map<number, DreamRow[]>();
  dreams.forEach((dream, i) => {
    const clusterIndex = clusterIndices[i];
    const group = groups.get(clusterIndex) ?? [];
    group.push(dream);
    groups.set(clusterIndex, group);
  });

  const clusters = await Promise.all(
    [...groups.entries()].map(async ([clusterIndex, group]) => {
      const allElements = group.flatMap((d) => d.elements ?? []);
      const allTones = group.map((d) => d.emotion_tone).filter(Boolean) as string[];

      const representativeElements = mostFrequent(allElements, 5);
      const [dominantEmotionTone] = mostFrequent(allTones, 1);

      const { title, insight } = await generateClusterInsight(
        representativeElements,
        dominantEmotionTone ?? "알 수 없음",
        group.length,
      );

      return {
        clusterId: clusterIndex,
        size: group.length,
        proportion: group.length / dreams.length,
        representativeElements,
        dominantEmotionTone: dominantEmotionTone ?? null,
        title,
        insight,
      };
    }),
  );
  clusters.sort((a, b) => b.size - a.size);

  const topSymbols = countBy(dreams.flatMap((d) => d.elements ?? []))
    .slice(0, 4)
    .map(([symbol, count]) => ({ symbol, count }));

  const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
  const emotionTrend = dreams
    .filter((d) => d.emotion_tone)
    .map((d) => ({
      date: d.created_at,
      label: WEEKDAY_LABELS[new Date(d.created_at).getDay()],
      emotionTone: d.emotion_tone as string,
      score: EMOTION_SCORE[d.emotion_tone as string] ?? 0,
    }));

  return NextResponse.json({
    totalDreams: dreams.length,
    clusters,
    topSymbols,
    emotionTrend,
  });
}
