import { NextRequest, NextResponse } from "next/server";
import { getScopedSupabase } from "@/lib/supabase";
import { clusterEmbeddings, pickClusterCount } from "@/lib/clustering";
import { EMOTION_SCORE, NEGATIVE_EMOTION_TONES } from "@/lib/emotion-tones";
import { kstDateKey } from "@/lib/kst-date";

const NEGATIVE_TONES = NEGATIVE_EMOTION_TONES as readonly string[];

interface DreamRow {
  created_at: string;
  memory_vividness: number | null;
  character_tags: string[] | null;
  emotion_tone: string | null;
  embedding: string | number[] | null;
  elements: string[] | null;
}

interface CountEntry {
  name: string;
  count: number;
}

interface PeriodStats {
  totalDreams: number;
  negativeEmotionCount: number;
  averageVividness: number | null;
}

function parseEmbedding(embedding: string | number[]): number[] {
  return typeof embedding === "string" ? JSON.parse(embedding) : embedding;
}

function buildRanking(values: string[], topN: number): CountEntry[] {
  const counts = new Map<string, number>();
  for (const v of values) {
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([name, count]) => ({ name, count }));
}

function computePeriodStats(dreams: DreamRow[]): PeriodStats {
  const vividnessValues = dreams
    .map((d) => d.memory_vividness)
    .filter((v): v is number => typeof v === "number");

  return {
    totalDreams: dreams.length,
    negativeEmotionCount: dreams.filter(
      (d) => d.emotion_tone && NEGATIVE_TONES.includes(d.emotion_tone),
    ).length,
    averageVividness: vividnessValues.length
      ? vividnessValues.reduce((sum, v) => sum + v, 0) / vividnessValues.length
      : null,
  };
}

function buildEmotionTrend(dreams: DreamRow[]) {
  const byDate = new Map<string, { tones: string[]; scores: number[] }>();
  for (const dream of dreams) {
    if (!dream.emotion_tone) continue;
    const date = kstDateKey(dream.created_at);
    const entry = byDate.get(date) ?? { tones: [], scores: [] };
    entry.tones.push(dream.emotion_tone);
    entry.scores.push(EMOTION_SCORE[dream.emotion_tone] ?? 0);
    byDate.set(date, entry);
  }

  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, { tones, scores }]) => ({
      date,
      counts: Object.fromEntries(
        [...new Set(tones)].map((tone) => [
          tone,
          tones.filter((t) => t === tone).length,
        ]),
      ),
      averageScore: scores.reduce((sum, s) => sum + s, 0) / scores.length,
    }));
}

function buildCharacterNetwork(dreams: DreamRow[]) {
  const nodeCounts = new Map<string, number>();
  const linkWeights = new Map<string, number>();

  for (const dream of dreams) {
    const characters = [...new Set(dream.character_tags ?? [])];
    characters.forEach((c) => nodeCounts.set(c, (nodeCounts.get(c) ?? 0) + 1));

    for (let i = 0; i < characters.length; i++) {
      for (let j = i + 1; j < characters.length; j++) {
        const [a, b] = [characters[i], characters[j]].sort();
        const key = `${a}|${b}`;
        linkWeights.set(key, (linkWeights.get(key) ?? 0) + 1);
      }
    }
  }

  const links = [...linkWeights.entries()].map(([key, value]) => {
    const [source, target] = key.split("|");
    return { source, target, value };
  });

  const nodes = [...nodeCounts.entries()].map(([id, count]) => ({ id, count }));

  return { nodes, links };
}

function buildClusterDistribution(dreams: DreamRow[]) {
  const withEmbedding = dreams.filter((d) => d.embedding);
  const clusterCount = pickClusterCount(withEmbedding.length);

  if (clusterCount === 0) {
    // 진짜 클러스터링(임베딩 기반)을 하기엔 기록이 부족해도, 이미 가지고
    // 있는 꿈 기록의 키워드만으로 간단히 보여준다.
    const topElements = buildRanking(dreams.flatMap((d) => d.elements ?? []), 4);
    if (topElements.length === 0) return null;

    return topElements.map((el, i) => ({
      clusterId: i,
      size: el.count,
      proportion: Math.min(1, el.count / dreams.length),
      topElement: el.name,
    }));
  }

  const embeddings = withEmbedding.map((d) => parseEmbedding(d.embedding!));
  const clusterIndices = clusterEmbeddings(embeddings, clusterCount);

  const groups = new Map<number, DreamRow[]>();
  clusterIndices.forEach((clusterId, i) => {
    const group = groups.get(clusterId) ?? [];
    group.push(withEmbedding[i]);
    groups.set(clusterId, group);
  });

  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([clusterId, group]) => {
      const [topElement] = buildRanking(
        group.flatMap((d) => d.elements ?? []),
        1,
      );
      return {
        clusterId,
        size: group.length,
        proportion: group.length / withEmbedding.length,
        topElement: topElement?.name ?? null,
      };
    });
}

export async function GET(request: NextRequest) {
  const days = Number(request.nextUrl.searchParams.get("days") ?? "30") || 30;

  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - days);
  const previousFrom = new Date();
  previousFrom.setDate(previousFrom.getDate() - days * 2);

  const db = getScopedSupabase(request);
  const [{ data, error }, { data: previousData, error: previousError }] =
    await Promise.all([
      db
        .from("dreams")
        .select(
          "created_at, memory_vividness, character_tags, emotion_tone, embedding, elements",
        )
        .gte("created_at", from.toISOString())
        .lte("created_at", to.toISOString()),
      db
        .from("dreams")
        .select("created_at, memory_vividness, emotion_tone")
        .gte("created_at", previousFrom.toISOString())
        .lt("created_at", from.toISOString()),
    ]);

  if (error || previousError) {
    console.error(error ?? previousError);
    return NextResponse.json(
      { error: "월간 리포트 데이터 조회 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }

  const dreams = (data ?? []) as DreamRow[];
  const previousDreams = (previousData ?? []) as DreamRow[];

  return NextResponse.json({
    period: { from: from.toISOString(), to: to.toISOString() },
    ...computePeriodStats(dreams),
    previousPeriod: computePeriodStats(previousDreams),
    characterRanking: buildRanking(
      dreams.flatMap((d) => d.character_tags ?? []),
      10,
    ),
    emotionTrend: buildEmotionTrend(dreams),
    characterNetwork: buildCharacterNetwork(dreams),
    clusterDistribution: buildClusterDistribution(dreams),
  });
}
