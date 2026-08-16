import { NextRequest, NextResponse } from "next/server";
import { getScopedSupabase } from "@/lib/supabase";
import { clusterEmbeddings, pickClusterCount } from "@/lib/clustering";
import { generateClusterInsight } from "@/lib/claude";
import { generateDreamImage } from "@/lib/image-gen";
import { EMOTION_SCORE } from "@/lib/emotion-tones";
import { kstDayStart, kstWeekday } from "@/lib/kst-date";

interface DreamRow {
  id: string;
  elements: string[] | null;
  emotion_tone: string | null;
  embedding: string | number[] | null;
  created_at: string;
}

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
  const {
    data: { user },
  } = await db.auth.getUser();

  // 하루 1회 제한: 클러스터링/Claude 호출 전에 먼저 확인해서 불필요한 비용을 막는다.
  if (user) {
    const todayStart = kstDayStart();

    const { count, error: runCountError } = await db
      .from("pattern_analysis_runs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", todayStart.toISOString());

    if (runCountError) {
      console.error("일일 제한 확인 실패:", runCountError.message);
    } else if ((count ?? 0) >= 1) {
      return NextResponse.json(
        {
          error:
            "패턴 분석은 하루에 한 번만 가능해요. 내일 다시 시도해주세요.",
        },
        { status: 429 },
      );
    }
  }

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
        insufficientData: true,
        totalDreams: dreams.length,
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
      label: WEEKDAY_LABELS[kstWeekday(d.created_at)],
      emotionTone: d.emotion_tone as string,
      score: EMOTION_SCORE[d.emotion_tone as string] ?? 0,
    }));

  // 가장 두드러진(가장 큰) 클러스터를 담은 이미지를 자동으로 함께 만들어준다.
  // 버튼으로 따로 누르게 하지 않고 분석할 때마다 바로 생성하되, 하루 1회 제한 덕분에
  // 비용도 자연히 하루 1장으로 제한된다. 저비용을 위해 quality를 low로 낮춘다.
  let topClusterImageUrl: string | null = null;
  const [topCluster] = clusters;
  if (topCluster) {
    try {
      const prompt =
        "몽환적이고 초현실적인 일러스트 스타일로 반복되는 꿈의 패턴을 표현한다. " +
        `패턴 제목: ${topCluster.title}. ` +
        `핵심 상징: ${topCluster.representativeElements.join(", ")}. ` +
        `전체적인 감정 톤: ${topCluster.dominantEmotionTone ?? "다양함"}. ` +
        "부드러운 색감과 상징적인 구도로 표현하고, 사진처럼 사실적이지 않게, 텍스트나 글자는 포함하지 않는다.";
      topClusterImageUrl = await generateDreamImage(prompt, {
        quality: "low",
      });
    } catch (err) {
      console.error("패턴 이미지 생성 실패:", err);
    }
  }

  const result = {
    totalDreams: dreams.length,
    clusters,
    topSymbols,
    emotionTrend,
    topClusterImageUrl,
  };

  if (user) {
    const { error: logError } = await db
      .from("pattern_analysis_runs")
      .insert({ user_id: user.id, result });
    if (logError) {
      console.error("패턴 분석 실행 기록 실패:", logError.message);
    }
  }

  return NextResponse.json(result);
}

/** 이 사용자가 과거에 실행했던 패턴 분석 기록 목록을 최신순으로 반환한다. */
export async function GET(request: NextRequest) {
  const db = getScopedSupabase(request);
  const {
    data: { user },
  } = await db.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { data, error } = await db
    .from("pattern_analysis_runs")
    .select("id, created_at, result")
    .eq("user_id", user.id)
    .not("result", "is", null)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    console.error(error);
    return NextResponse.json(
      { error: "분석 기록 조회 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }

  return NextResponse.json({ runs: data ?? [] });
}
