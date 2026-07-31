import { NextRequest, NextResponse } from "next/server";
import { getScopedSupabase } from "@/lib/supabase";
import { clusterEmbeddings, pickClusterCount } from "@/lib/clustering";
import { generateClusterInsight } from "@/lib/claude";

interface DreamRow {
  id: string;
  elements: string[] | null;
  emotion_tone: string | null;
  embedding: string | number[] | null;
}

function parseEmbedding(embedding: string | number[]): number[] {
  return typeof embedding === "string" ? JSON.parse(embedding) : embedding;
}

function mostFrequent(values: string[], topN: number): string[] {
  const counts = new Map<string, number>();
  for (const v of values) {
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([value]) => value);
}

export async function POST(request: NextRequest) {
  const db = getScopedSupabase(request);
  const { data, error } = await db
    .from("dreams")
    .select("id, elements, emotion_tone, embedding")
    .not("embedding", "is", null);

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

      const insight = await generateClusterInsight(
        representativeElements,
        dominantEmotionTone ?? "알 수 없음",
        group.length,
      );

      return {
        clusterId: clusterIndex,
        size: group.length,
        representativeElements,
        dominantEmotionTone: dominantEmotionTone ?? null,
        insight,
      };
    }),
  );

  return NextResponse.json({ clusters });
}
