"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthGate } from "@/lib/use-auth-gate";
import { kstDateKey } from "@/lib/kst-date";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import { AuthGate } from "@/components/AuthGate";
import { LoadingOverlay } from "@/components/LoadingOverlay";

const PATTERN_LOADING_MESSAGES = [
  "지금까지의 꿈을 한자리에 모으는 중이에요...",
  "비슷한 분위기의 꿈들끼리 짝짓는 중...",
  "자주 등장하는 상징을 찾아내는 중...",
  "감정의 흐름을 그래프로 그려보는 중...",
  "발견한 패턴에 이름을 붙이는 중...",
];

interface ClusterResult {
  clusterId: number;
  size: number;
  proportion: number;
  representativeElements: string[];
  dominantEmotionTone: string | null;
  title: string;
  insight: string;
}

interface TopSymbol {
  symbol: string;
  count: number;
}

interface EmotionPoint {
  date: string;
  label: string;
  emotionTone: string;
  score: number;
}

interface AnalyzeResponse {
  totalDreams: number;
  clusters: ClusterResult[];
  topSymbols: TopSymbol[];
  emotionTrend: EmotionPoint[];
  topClusterImageUrl?: string | null;
  error?: string;
  insufficientData?: boolean;
}

// 꿈이 4개 미만이면 실제 분석은 못 하지만, 어떤 화면이 나오는지 미리 보여주기 위한 예시 데이터.
// 절대 서버에 저장되거나 진짜 분석 기록으로 취급되지 않는다.
const DEMO_ANALYZE_RESPONSE: AnalyzeResponse = {
  totalDreams: 6,
  clusters: [
    {
      clusterId: 0,
      size: 3,
      proportion: 0.5,
      representativeElements: ["학교", "시험", "지각"],
      dominantEmotionTone: "불안",
      title: "쫓기는 시험장",
      insight:
        "예시 데이터예요. 실제로 분석하면 이렇게 반복되는 상황과 감정을 클러스터로 묶어서 보여드려요.",
    },
    {
      clusterId: 1,
      size: 2,
      proportion: 0.33,
      representativeElements: ["바다", "여행", "친구"],
      dominantEmotionTone: "설렘",
      title: "낯선 곳으로의 여행",
      insight: "예시 데이터예요. 꿈을 4개 이상 기록하면 진짜 결과를 볼 수 있어요.",
    },
    {
      clusterId: 2,
      size: 1,
      proportion: 0.17,
      representativeElements: ["가족"],
      dominantEmotionTone: "평온",
      title: "따뜻한 저녁 식탁",
      insight: "예시 클러스터예요.",
    },
  ],
  topSymbols: [
    { symbol: "학교", count: 3 },
    { symbol: "바다", count: 2 },
    { symbol: "가족", count: 2 },
    { symbol: "시험", count: 2 },
  ],
  emotionTrend: [
    { date: "demo-1", label: "월", emotionTone: "불안", score: -70 },
    { date: "demo-2", label: "화", emotionTone: "혼란", score: -20 },
    { date: "demo-3", label: "수", emotionTone: "평온", score: 60 },
    { date: "demo-4", label: "목", emotionTone: "설렘", score: 100 },
    { date: "demo-5", label: "금", emotionTone: "평온", score: 60 },
    { date: "demo-6", label: "토", emotionTone: "설렘", score: 100 },
  ],
};

interface HistoryRun {
  id: string;
  created_at: string;
  result: AnalyzeResponse;
}

function formatRunDate(iso: string): string {
  const [y, m, d] = kstDateKey(iso).split("-").map(Number);
  return `${y}.${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")}`;
}

const CLUSTER_ICONS = [
  "flight",
  "waves",
  "lock",
  "forest",
  "groups",
  "psychology",
  "celebration",
  "nightlight",
];

const CLUSTER_THEMES = [
  { icon: "text-primary", chip: "bg-primary/10", badge: "text-primary-fixed-dim", bar: "bg-primary" },
  { icon: "text-secondary", chip: "bg-secondary/10", badge: "text-secondary-fixed-dim", bar: "bg-secondary" },
  { icon: "text-tertiary", chip: "bg-tertiary/10", badge: "text-tertiary-fixed-dim", bar: "bg-tertiary" },
];

// 클러스터 제목/대표 상징에 등장하는 키워드로 그럴듯한 아이콘을 골라준다.
// 단순 부분 문자열 매칭이라 한 글자짜리 키워드는 다른 단어에 우연히 포함되기 쉽다
// (예: "비" → "준비"). 오탐을 피하기 위해 2글자 이상의 구체적인 단어만 사용한다.
const ICON_KEYWORDS: [string[], string][] = [
  [["비행", "하늘", "날다"], "flight"],
  [["바다", "파도", "수영", "익사"], "waves"],
  [["갇히다", "감금", "자물쇠", "잠기다", "열쇠"], "lock"],
  [["숲", "나무", "자연"], "forest"],
  [["가족", "친구", "군중", "사람들"], "groups"],
  [["쫓기다", "추격", "도망", "골목"], "directions_run"],
  [["시험", "학교", "교실", "공부"], "school"],
  [["악몽", "어둠", "한밤"], "nightlight"],
];

function pickClusterIcon(cluster: ClusterResult, index: number): string {
  const haystack = `${cluster.title} ${cluster.representativeElements.join(" ")}`;
  for (const [keywords, icon] of ICON_KEYWORDS) {
    if (keywords.some((k) => haystack.includes(k))) return icon;
  }
  return CLUSTER_ICONS[index % CLUSTER_ICONS.length];
}

function buildChartPaths(trend: EmotionPoint[]) {
  if (trend.length === 0) return null;

  const n = trend.length;
  const x = (i: number) => (n === 1 ? 250 : (i / (n - 1)) * 500);
  const y = (score: number) => 100 - score * 0.8;

  const linePath = trend
    .map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(p.score).toFixed(1)}`)
    .join(" ");

  const areaPath =
    `M ${x(0).toFixed(1)} 180 ` +
    trend.map((p, i) => `L ${x(i).toFixed(1)} ${y(p.score).toFixed(1)}`).join(" ") +
    ` L ${x(n - 1).toFixed(1)} 180 Z`;

  // 라벨이 너무 촘촘하지 않도록 최대 6개까지만 표시한다.
  const labelStep = Math.max(1, Math.ceil(n / 6));

  return { linePath, areaPath, x, y, labelStep };
}

function trendDirectionText(trend: EmotionPoint[]): string {
  if (trend.length < 4) {
    return "감정 흐름의 경향을 보려면 꿈 기록이 조금 더 필요해요.";
  }
  const mid = Math.floor(trend.length / 2);
  const firstHalf = trend.slice(0, mid);
  const secondHalf = trend.slice(mid);
  const avg = (arr: EmotionPoint[]) =>
    arr.reduce((sum, p) => sum + p.score, 0) / arr.length;
  const diff = avg(secondHalf) - avg(firstHalf);

  if (diff > 15) {
    return "최근으로 올수록 감정 점수가 긍정적으로 바뀌는 경향을 보입니다.";
  }
  if (diff < -15) {
    return "최근 기록에서 감정 기복이 커지고 있어요. 마음을 돌보는 시간이 필요할 수 있습니다.";
  }
  return "감정 흐름이 큰 변화 없이 비교적 안정적으로 유지되고 있습니다.";
}

export default function PatternsPage() {
  const { status: authStatus, session } = useAuthGate();
  const [status, setStatus] = useState<
    "checking" | "idle" | "loading" | "error" | "done"
  >("checking");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalyzeResponse | null>(null);
  const [history, setHistory] = useState<HistoryRun[] | null>(null);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [insufficientCount, setInsufficientCount] = useState<number | null>(
    null,
  );

  async function fetchHistory(currentSession: NonNullable<typeof session>) {
    const res = await fetch("/api/analyze-patterns", {
      headers: { Authorization: `Bearer ${currentSession.access_token}` },
    });
    const json: { runs?: HistoryRun[]; error?: string } = await res.json();
    if (!res.ok) return null;

    const runs = json.runs ?? [];
    setHistory(runs);
    return runs;
  }

  // 로그인한 계정의 과거 분석 기록을 불러와, 있으면 가장 최근 기록을 기본으로 보여준다.
  // 계정을 전환했을 때 다른 사람의 기록이 섞여 보이지 않도록 사용자 id가 바뀔 때마다 다시 불러온다.
  useEffect(() => {
    if (!session) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 로그아웃 등으로 세션이 사라지면 이전 계정의 기록을 즉시 비워야 한다
      setHistory(null);
      setSelectedRunId(null);
      setStatus("idle");
      return;
    }

    let cancelled = false;

    // 응답이 너무 빠르면 "불러오는 중" 문구가 화면에 그려지기도 전에 사라져서
    // 로딩 상태 자체를 인지할 수 없다. 최소 400ms는 보이도록 지연을 맞춰준다.
    const MIN_CHECKING_MS = 400;
    const minDelay = new Promise((resolve) =>
      setTimeout(resolve, MIN_CHECKING_MS),
    );

    Promise.all([fetchHistory(session), minDelay]).then(([runs]) => {
      if (cancelled || !runs) return;
      setIsDemo(false);
      if (runs.length > 0) {
        setData(runs[0].result);
        setSelectedRunId(runs[0].id);
        setStatus("done");
      } else {
        setData(null);
        setSelectedRunId(null);
        setStatus("idle");
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetchHistory는 session에서 파생될 뿐 안정적인 참조가 필요 없다
  }, [session?.user.id]);

  function handleSelectRun(run: HistoryRun) {
    setData(run.result);
    setSelectedRunId(run.id);
    setIsDemo(false);
    setStatus("done");
    setError(null);
  }

  function handleShowDemo() {
    setData(DEMO_ANALYZE_RESPONSE);
    setIsDemo(true);
    setSelectedRunId(null);
    setStatus("done");
    setError(null);
  }

  async function handleAnalyze() {
    if (!session) return;
    setStatus("loading");
    setError(null);
    setInsufficientCount(null);

    // 예시 데이터를 보고 있던 상태에서 실제 분석을 시도하면, 성공이든 실패든
    // 예시 데이터는 정리한다 (그대로 두면 실패 시 에러 박스와 예시 결과가 함께
    // 보여서 화면이 중첩된 것처럼 보인다).
    if (isDemo) {
      setData(null);
      setIsDemo(false);
    }

    try {
      const res = await fetch("/api/analyze-patterns", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const json: AnalyzeResponse = await res.json();

      if (!res.ok) {
        if (json.insufficientData) {
          setInsufficientCount(json.totalDreams);
        }
        throw new Error(json.error ?? "패턴 분석에 실패했습니다.");
      }

      setData(json);
      setIsDemo(false);
      setStatus("done");

      const runs = await fetchHistory(session);
      if (runs && runs.length > 0) {
        setSelectedRunId(runs[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
      setStatus("error");
    }
  }

  const chart = data ? buildChartPaths(data.emotionTrend) : null;
  const topCluster = data?.clusters[0];

  return (
    <div className="font-body-md text-body-md min-h-screen flex flex-col items-center">
      {status === "loading" && (
        <LoadingOverlay
          title="패턴을 분석하고 있어요"
          messages={PATTERN_LOADING_MESSAGES}
          estimatedDurationMs={8000}
        />
      )}

      <Header />

      <main className="max-w-[1200px] w-full mx-auto px-4 md:px-margin-desktop py-stack-lg flex-grow">
        {authStatus === "checking" && (
          <p className="text-center py-20 text-on-surface-variant/60 font-label-md text-label-md">
            확인하는 중...
          </p>
        )}

        {authStatus === "guest" && (
          <AuthGate feature="패턴 분석">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
              {DEMO_ANALYZE_RESPONSE.clusters.map((cluster, i) => {
                const theme = CLUSTER_THEMES[i % CLUSTER_THEMES.length];
                const icon = pickClusterIcon(cluster, i);
                return (
                  <div
                    key={cluster.clusterId}
                    className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex flex-col gap-4"
                  >
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div className={`p-3 ${theme.chip} rounded-xl`}>
                        <span
                          className={`material-symbols-outlined ${theme.icon}`}
                        >
                          {icon}
                        </span>
                      </div>
                      <span
                        className={`px-3 py-1 bg-surface-container rounded-full text-label-sm ${theme.badge}`}
                      >
                        {cluster.size}회 기록
                      </span>
                    </div>
                    <div>
                      <h4 className="font-headline-md text-xl mb-1">
                        {cluster.title}
                      </h4>
                      <p className="text-on-surface-variant text-body-md italic">
                        주요 감정: {cluster.dominantEmotionTone ?? "다양함"}
                      </p>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${theme.bar}`}
                        style={{
                          width: `${Math.round(cluster.proportion * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </AuthGate>
        )}

        {authStatus === "authed" && (
          <>
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-stack-lg gap-6">
          <div>
            <h2 className="font-headline-lg text-headline-lg mb-2">
              당신의 꿈을 깊이 읽어보세요
            </h2>
            <p className="text-on-surface-variant max-w-xl">
              {isDemo
                ? "지금 보고 계신 건 예시 데이터예요. 꿈을 4개 이상 기록하면 진짜 분석 결과를 볼 수 있어요."
                : data
                  ? `최근 기록된 ${data.totalDreams}개의 꿈을 바탕으로 당신의 무의식이 보내는 신호를 분석했습니다. 반복되는 상징과 감정의 변화를 확인하세요.`
                  : "기록된 꿈을 바탕으로 당신의 무의식이 보내는 신호를 분석합니다. 버튼을 눌러 반복되는 상징과 감정의 변화를 확인하세요."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={status === "loading" || status === "checking"}
            className="group relative px-8 py-4 bg-gradient-to-r from-primary to-secondary rounded-xl font-bold text-on-primary-fixed shadow-[0_0_20px_rgba(192,193,255,0.4)] hover:shadow-[0_0_30px_rgba(192,193,255,0.6)] transition-all active:scale-95 overflow-hidden disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span className="relative z-10 flex items-center gap-2">
              <span
                className={`material-symbols-outlined ${status === "loading" ? "animate-spin" : ""}`}
              >
                {status === "loading" ? "sync" : "auto_awesome"}
              </span>
              {status === "loading"
                ? "분석 중..."
                : data && !isDemo
                  ? "다시 분석하기"
                  : "분석하기"}
            </span>
            {status !== "loading" && (
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            )}
          </button>
        </div>

        {history && history.length > 0 && (
          <div className="mb-stack-lg">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-on-surface-variant/70 text-[18px]">
                history
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant">
                지난 분석 기록
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {history.map((run) => {
                const isSelected = run.id === selectedRunId;
                return (
                  <button
                    key={run.id}
                    type="button"
                    onClick={() => handleSelectRun(run)}
                    className={`shrink-0 px-4 py-2 rounded-full font-label-sm text-label-sm transition-all active:scale-95 ${
                      isSelected
                        ? "bg-primary/20 border border-primary text-primary font-bold"
                        : "bg-white/5 border border-white/10 text-on-surface-variant hover:bg-white/10"
                    }`}
                  >
                    {formatRunDate(run.created_at)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {status === "error" && error && (
          <div className="mb-stack-lg p-6 rounded-2xl bg-error-container/10 border border-error/20 flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-3 flex-1">
              <span className="material-symbols-outlined text-error">error</span>
              <p className="text-error font-label-md text-label-md">{error}</p>
            </div>
            {insufficientCount !== null && (
              <button
                type="button"
                onClick={handleShowDemo}
                className="shrink-0 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-on-surface font-label-sm text-label-sm transition-all active:scale-95"
              >
                예시로 미리보기
              </button>
            )}
          </div>
        )}

        {status === "checking" && (
          <div className="p-stack-lg rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center text-center gap-3">
            <span className="material-symbols-outlined text-primary text-4xl animate-spin">
              sync
            </span>
            <p className="text-on-surface-variant">
              지난 분석 기록을 불러오는 중...
            </p>
          </div>
        )}

        {status === "idle" && (
          <div className="p-stack-lg rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center text-center gap-3">
            <span className="material-symbols-outlined text-primary text-4xl">
              bubble_chart
            </span>
            <p className="text-on-surface-variant">
              아직 분석된 패턴이 없어요. &ldquo;분석하기&rdquo; 버튼을 눌러 꿈 기록에 숨겨진
              패턴을 찾아보세요.
            </p>
            <button
              type="button"
              onClick={handleShowDemo}
              className="mt-2 px-5 py-2 rounded-full border border-primary/30 text-primary hover:bg-primary/10 font-label-sm text-label-sm transition-all active:scale-95"
            >
              어떤 결과가 나오는지 예시로 보기
            </button>
          </div>
        )}

        {data && (
          <>
            {isDemo && (
              <div className="mb-stack-lg p-4 rounded-xl bg-tertiary/10 border border-tertiary/30 flex items-center gap-3">
                <span className="material-symbols-outlined text-tertiary">
                  visibility
                </span>
                <p className="text-tertiary-fixed-dim font-label-sm text-label-sm">
                  예시 데이터예요. 실제 분석 결과가 아니에요 — 꿈을 4개 이상
                  기록하면 진짜 분석을 볼 수 있어요.
                </p>
              </div>
            )}
            {/* Pattern Clusters Grid */}
            <section className="mb-stack-lg">
              <div className="flex items-center gap-2 mb-stack-sm">
                <span className="material-symbols-outlined text-primary">
                  bubble_chart
                </span>
                <h3 className="font-headline-md text-headline-md">
                  주요 꿈 클러스터
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
                {data.clusters.map((cluster, i) => {
                  const theme = CLUSTER_THEMES[i % CLUSTER_THEMES.length];
                  const icon = pickClusterIcon(cluster, i);
                  const isRarest =
                    i === data.clusters.length - 1 && data.clusters.length > 1;
                  return (
                    <div
                      key={cluster.clusterId}
                      className={`bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex flex-col gap-4 transition-all hover:bg-white/10 hover:-translate-y-1 ${isRarest ? "shimmer-border" : ""}`}
                    >
                      <div className="flex flex-wrap justify-between items-start gap-2">
                        <div className={`p-3 ${theme.chip} rounded-xl`}>
                          <span className={`material-symbols-outlined ${theme.icon}`}>
                            {icon}
                          </span>
                        </div>
                        <span
                          className={`px-3 py-1 bg-surface-container rounded-full text-label-sm ${theme.badge}`}
                        >
                          {cluster.size}회 기록
                        </span>
                      </div>
                      <div>
                        <h4 className="font-headline-md text-xl mb-1">
                          {cluster.title}
                        </h4>
                        <p className="text-on-surface-variant text-body-md italic">
                          주요 감정: {cluster.dominantEmotionTone ?? "다양함"}
                        </p>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${theme.bar}`}
                          style={{ width: `${Math.round(cluster.proportion * 100)}%` }}
                        />
                      </div>
                      {cluster.representativeElements.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {cluster.representativeElements.slice(0, 4).map((el) => (
                            <span
                              key={el}
                              className="px-2 py-0.5 rounded-full bg-white/5 text-label-sm text-on-surface-variant/70"
                            >
                              #{el}
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="text-label-sm text-on-surface-variant/80">
                        {cluster.insight}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Ranking and Emotion Trends Bento */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-gutter">
              {/* Ranking List */}
              <section className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl h-full">
                <div className="flex items-center gap-2 mb-stack-md">
                  <span className="material-symbols-outlined text-primary">star</span>
                  <h3 className="font-headline-md text-headline-md">
                    자주 등장하는 상징
                  </h3>
                </div>
                {data.topSymbols.length === 0 ? (
                  <p className="text-on-surface-variant/70 text-label-sm">
                    추출된 상징 정보가 없습니다.
                  </p>
                ) : (
                  <ul className="space-y-4">
                    {data.topSymbols.map((symbol, i) => (
                      <li
                        key={symbol.symbol}
                        className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors cursor-default"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-display-lg font-bold text-primary/20 leading-none">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <p className="font-bold">{symbol.symbol}</p>
                        </div>
                        <span className="font-label-md text-primary">
                          {symbol.count}회
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Emotion Trend Graph */}
              <section className="lg:col-span-3 bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl h-full flex flex-col">
                <div className="flex items-center gap-2 mb-stack-md">
                  <span className="material-symbols-outlined text-secondary">
                    monitoring
                  </span>
                  <h3 className="font-headline-md text-headline-md">
                    감정 흐름 추이
                  </h3>
                </div>
                {chart ? (
                  <div className="chart-container flex-grow relative w-full h-[300px] mt-4 [&_svg]:drop-shadow-[0_0_8px_rgba(192,193,255,0.4)]">
                    <svg
                      className="w-full h-full overflow-visible"
                      viewBox="0 0 500 200"
                    >
                      <defs>
                        <linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#c0c1ff" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#c0c1ff" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line stroke="rgba(255,255,255,0.05)" x1="0" x2="500" y1="40" y2="40" />
                      <line stroke="rgba(255,255,255,0.05)" x1="0" x2="500" y1="80" y2="80" />
                      <line stroke="rgba(255,255,255,0.05)" x1="0" x2="500" y1="120" y2="120" />
                      <line stroke="rgba(255,255,255,0.05)" x1="0" x2="500" y1="160" y2="160" />
                      <path d={chart.areaPath} fill="url(#areaGradient)" />
                      <path
                        d={chart.linePath}
                        fill="none"
                        stroke="#c0c1ff"
                        strokeLinecap="round"
                        strokeWidth="3"
                      />
                      {data.emotionTrend.map((p, i) => (
                        <circle
                          key={p.date}
                          cx={chart.x(i)}
                          cy={chart.y(p.score)}
                          fill="#c0c1ff"
                          r="4"
                        >
                          <title>{`${p.label}요일 · ${p.emotionTone}`}</title>
                        </circle>
                      ))}
                      {data.emotionTrend.map((p, i) =>
                        i % chart.labelStep === 0 ? (
                          <text
                            key={p.date}
                            fill="rgba(255,255,255,0.4)"
                            fontSize="10"
                            x={chart.x(i)}
                            y="195"
                          >
                            {p.label}
                          </text>
                        ) : null,
                      )}
                    </svg>
                  </div>
                ) : (
                  <p className="text-on-surface-variant/70 text-label-sm flex-grow flex items-center">
                    감정 흐름을 표시할 데이터가 없습니다.
                  </p>
                )}
                <div className="mt-6 p-4 bg-primary/5 rounded-2xl border border-primary/10">
                  <div className="flex gap-3">
                    <span className="material-symbols-outlined text-primary">
                      lightbulb
                    </span>
                    <p className="text-label-sm leading-relaxed">
                      {trendDirectionText(data.emotionTrend)}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* AI Insight Card */}
            {topCluster && (
              <section className="mt-stack-lg">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl overflow-hidden relative group">
                  <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/10 blur-[100px] rounded-full group-hover:bg-primary/20 transition-all duration-700" />
                  <div className="flex flex-col md:flex-row gap-8 items-center relative z-10">
                    <div className="w-full md:w-1/3 shrink-0 aspect-video rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-primary-container/40 to-secondary-container/40 flex items-center justify-center relative">
                      {isDemo ? (
                        <div className="flex flex-col items-center gap-2 text-center px-4">
                          <span
                            className="material-symbols-outlined text-primary text-4xl"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            image
                          </span>
                          <p className="text-primary-fixed-dim font-label-sm text-label-sm">
                            여기에 패턴과 맞는 이미지가 생성됩니다
                          </p>
                        </div>
                      ) : data.topClusterImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={data.topClusterImageUrl}
                          alt={topCluster.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span
                          className="material-symbols-outlined text-primary text-6xl"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          psychology
                        </span>
                      )}
                    </div>
                    <div className="flex-grow min-w-0">
                      <span className="inline-block px-3 py-1 bg-secondary/20 text-secondary-fixed-dim rounded-full text-label-sm mb-4">
                        AI 심층 분석
                      </span>
                      <h4 className="font-headline-lg text-headline-lg mb-4">
                        가장 두드러진 패턴:{" "}
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                          &ldquo;{topCluster.title}&rdquo;
                        </span>
                      </h4>
                      <p className="text-body-lg text-on-surface-variant mb-6">
                        {topCluster.insight} 전체 분석 대상 중 약{" "}
                        {Math.round(topCluster.proportion * 100)}%가 이 패턴에
                        속해 있어요.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex justify-center mt-6">
                  <Link
                    href="/report"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-primary to-secondary text-on-primary-fixed font-bold text-label-md shadow-[0_0_15px_rgba(192,193,255,0.3)] hover:shadow-[0_0_20px_rgba(192,193,255,0.5)] transition-all active:scale-95"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      bar_chart
                    </span>
                    월간 리포트 보기
                  </Link>
                </div>
              </section>
            )}
          </>
        )}
          </>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
