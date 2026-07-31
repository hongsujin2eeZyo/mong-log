import { NextRequest, NextResponse } from "next/server";
import { getScopedSupabase } from "@/lib/supabase";
import { clusterEmbeddings, pickClusterCount } from "@/lib/clustering";

interface DreamRow {
  created_at: string;
  memory_vividness: number | null;
  character_tags: string[] | null;
  emotion_tone: string | null;
  embedding: string | number[] | null;
}

interface CountEntry {
  name: string;
  count: number;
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

function buildEmotionTrend(dreams: DreamRow[]) {
  const byDate = new Map<string, Map<string, number>>();
  for (const dream of dreams) {
    if (!dream.emotion_tone) continue;
    const date = dream.created_at.slice(0, 10);
    const tones = byDate.get(date) ?? new Map<string, number>();
    tones.set(dream.emotion_tone, (tones.get(dream.emotion_tone) ?? 0) + 1);
    byDate.set(date, tones);
  }

  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, tones]) => ({
      date,
      counts: Object.fromEntries(tones),
    }));
}

function buildCharacterNetwork(dreams: DreamRow[]) {
  const nodeSet = new Set<string>();
  const linkWeights = new Map<string, number>();

  for (const dream of dreams) {
    const characters = [...new Set(dream.character_tags ?? [])];
    characters.forEach((c) => nodeSet.add(c));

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

  return { nodes: [...nodeSet].map((id) => ({ id })), links };
}

function buildClusterDistribution(dreams: DreamRow[]) {
  const withEmbedding = dreams.filter((d) => d.embedding);
  const clusterCount = pickClusterCount(withEmbedding.length);
  if (clusterCount === 0) return null;

  const embeddings = withEmbedding.map((d) => parseEmbedding(d.embedding!));
  const clusterIndices = clusterEmbeddings(embeddings, clusterCount);

  const sizeByCluster = new Map<number, number>();
  clusterIndices.forEach((clusterId) => {
    sizeByCluster.set(clusterId, (sizeByCluster.get(clusterId) ?? 0) + 1);
  });

  return [...sizeByCluster.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([clusterId, size]) => ({ clusterId, size }));
}

export async function GET(request: NextRequest) {
  const days = Number(request.nextUrl.searchParams.get("days") ?? "30") || 30;

  const from = new Date();
  from.setDate(from.getDate() - days);
  const to = new Date();

  const db = getScopedSupabase(request);
  const { data, error } = await db
    .from("dreams")
    .select("created_at, memory_vividness, character_tags, emotion_tone, embedding")
    .gte("created_at", from.toISOString())
    .lte("created_at", to.toISOString());

  if (error) {
    console.error(error);
    return NextResponse.json(
      { error: "월간 리포트 데이터 조회 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }

  const dreams = (data ?? []) as DreamRow[];

  const vividnessValues = dreams
    .map((d) => d.memory_vividness)
    .filter((v): v is number => typeof v === "number");
  const averageVividness = vividnessValues.length
    ? vividnessValues.reduce((sum, v) => sum + v, 0) / vividnessValues.length
    : null;

  return NextResponse.json({
    period: { from: from.toISOString(), to: to.toISOString() },
    totalDreams: dreams.length,
    nightmareCount: dreams.filter((d) => d.emotion_tone === "악몽").length,
    averageVividness,
    characterRanking: buildRanking(
      dreams.flatMap((d) => d.character_tags ?? []),
      10,
    ),
    emotionTrend: buildEmotionTrend(dreams),
    characterNetwork: buildCharacterNetwork(dreams),
    clusterDistribution: buildClusterDistribution(dreams),
  });
}
