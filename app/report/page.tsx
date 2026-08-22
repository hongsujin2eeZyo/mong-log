"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { NodeObject, LinkObject } from "react-force-graph-2d";
import { useAuthGate } from "@/lib/use-auth-gate";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import { AuthGate } from "@/components/AuthGate";

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
});

interface PeriodStats {
  totalDreams: number;
  negativeEmotionCount: number;
  averageVividness: number | null;
}

interface EmotionTrendPoint {
  date: string;
  counts: Record<string, number>;
  averageScore: number;
}

interface NetworkNode {
  id: string;
  count: number;
}

interface NetworkLink {
  source: string;
  target: string;
  value: number;
}

interface ClusterEntry {
  clusterId: number;
  size: number;
  proportion: number;
  topElement: string | null;
}

interface ReportResponse extends PeriodStats {
  period: { from: string; to: string };
  previousPeriod: PeriodStats;
  characterRanking: { name: string; count: number }[];
  emotionTrend: EmotionTrendPoint[];
  characterNetwork: { nodes: NetworkNode[]; links: NetworkLink[] };
  clusterDistribution: ClusterEntry[] | null;
  error?: string;
}

const CLUSTER_COLORS = [
  { bar: "bg-primary", text: "text-primary" },
  { bar: "bg-secondary", text: "text-secondary" },
  { bar: "bg-tertiary", text: "text-tertiary" },
  { bar: "bg-error", text: "text-error" },
];

function vividnessLabel(pct: number): string {
  if (pct >= 80) return "매우 선명함";
  if (pct >= 60) return "선명함";
  if (pct >= 40) return "보통";
  return "흐릿함";
}

function countDeltaText(current: number, previous: number): string {
  const diff = current - previous;
  if (previous === 0) return current > 0 ? "이전 기록 없음" : "변화 없음";
  if (diff === 0) return "지난 기간과 동일";
  return `지난 기간 대비 ${diff > 0 ? "+" : ""}${diff}건`;
}

function percentDeltaText(current: number, previous: number): string {
  if (previous === 0) return current > 0 ? "첫 기록" : "데이터 없음";
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) return "지난 기간과 동일";
  return `지난 기간 대비 ${pct > 0 ? "+" : ""}${pct}%`;
}

function buildSummaryText(data: ReportResponse): string {
  if (data.totalDreams === 0) {
    return "이 기간에 기록된 꿈이 없어요. 꿈을 기록하면 통계와 인사이트를 볼 수 있어요.";
  }

  const parts: string[] = [];
  const pct =
    data.averageVividness != null
      ? Math.round((data.averageVividness / 5) * 100)
      : null;
  if (pct != null) {
    parts.push(`평균 기억 선명도는 ${pct}%로 ${vividnessLabel(pct)} 편이에요.`);
  }

  const negativeDiff =
    data.negativeEmotionCount - data.previousPeriod.negativeEmotionCount;
  if (data.previousPeriod.totalDreams > 0) {
    if (negativeDiff > 0) {
      parts.push(
        `부정적 감정을 느낀 꿈이 지난 기간보다 ${negativeDiff}건 늘었어요.`,
      );
    } else if (negativeDiff < 0) {
      parts.push(
        `부정적 감정을 느낀 꿈이 지난 기간보다 ${Math.abs(negativeDiff)}건 줄었어요.`,
      );
    } else {
      parts.push("부정적 감정을 느낀 꿈의 빈도는 지난 기간과 비슷해요.");
    }
  }

  return parts.join(" ");
}

function useContainerWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(320);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setWidth(w);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}

export default function ReportPage() {
  const { status: authStatus, session } = useAuthGate();
  const [data, setData] = useState<ReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { ref: graphContainerRef, width: graphWidth } =
    useContainerWidth<HTMLDivElement>();

  useEffect(() => {
    if (authStatus !== "authed" || !session) return;
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/monthly-report", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const json: ReportResponse = await res.json();
        if (cancelled) return;
        if (!res.ok)
          throw new Error(json.error ?? "월간 리포트를 불러오지 못했습니다.");
        setData(json);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "알 수 없는 오류가 발생했습니다.",
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authStatus, session]);

  const vividnessPct = useMemo(
    () =>
      data?.averageVividness != null
        ? Math.round((data.averageVividness / 5) * 100)
        : null,
    [data],
  );

  const emotionChart = useMemo(() => {
    if (!data || data.emotionTrend.length === 0) return null;
    const n = data.emotionTrend.length;
    const labelStep = Math.max(1, Math.ceil(n / 6));
    return { labelStep };
  }, [data]);

  const periodLabel = useMemo(() => {
    if (!data) return "";
    const to = new Date(data.period.to);
    return `${to.getFullYear()}년 ${to.getMonth() + 1}월`;
  }, [data]);

  const topCharacter = data?.characterRanking[0];

  return (
    <div className="font-body-md text-body-md min-h-screen flex flex-col items-center">
      <Header />

      <main className="max-w-[1200px] w-full mx-auto px-4 md:px-margin-desktop py-stack-lg flex-grow">
        {authStatus === "checking" && (
          <p className="text-center py-20 text-on-surface-variant/60 font-label-md text-label-md">
            확인하는 중...
          </p>
        )}

        {authStatus === "guest" && (
          <AuthGate feature="월간 리포트">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-stack-lg">
              <div className="p-stack-sm rounded-xl bg-surface-container/20 backdrop-blur-xl border border-white/5">
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                  <span className="material-symbols-outlined text-primary text-3xl">
                    auto_awesome
                  </span>
                </div>
                <div className="text-on-surface-variant font-label-md text-label-md mb-1">
                  총 기록된 꿈
                </div>
                <div className="text-headline-lg font-headline-lg text-on-surface">
                  16 <span className="text-body-md font-body-md text-on-surface-variant">건</span>
                </div>
              </div>
              <div className="p-stack-sm rounded-xl bg-surface-container/20 backdrop-blur-xl border border-white/5">
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                  <span className="material-symbols-outlined text-error text-3xl">
                    dark_mode
                  </span>
                </div>
                <div className="text-on-surface-variant font-label-md text-label-md mb-1">
                  부정적 감정 꿈
                </div>
                <div className="text-headline-lg font-headline-lg text-on-surface">
                  4 <span className="text-body-md font-body-md text-on-surface-variant">건</span>
                </div>
              </div>
              <div className="p-stack-sm rounded-xl bg-surface-container/20 backdrop-blur-xl border border-white/5">
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                  <span className="material-symbols-outlined text-tertiary text-3xl">
                    visibility
                  </span>
                </div>
                <div className="text-on-surface-variant font-label-md text-label-md mb-1">
                  평균 선명도
                </div>
                <div className="text-headline-lg font-headline-lg text-on-surface">
                  74 <span className="text-body-md font-body-md text-on-surface-variant">%</span>
                </div>
              </div>
            </div>
            <div className="p-stack-md rounded-xl bg-surface-container/20 backdrop-blur-xl border border-white/5">
              <h2 className="font-headline-md text-headline-md text-primary mb-6">
                감정 변화 추이
              </h2>
              <div className="w-full h-40 flex items-end justify-between gap-1 px-4 border-b border-white/10 pb-2">
                {[40, 30, 60, 80, 55, 90, 70].map((h, i) => (
                  <div
                    key={i}
                    className="w-full rounded-t bg-primary"
                    style={{ height: `${h}%`, opacity: 0.4 + h / 200 }}
                  />
                ))}
              </div>
            </div>
          </AuthGate>
        )}

        {authStatus === "authed" && (
          <>
        <header className="mb-stack-lg">
          <h1 className="font-headline-lg text-headline-lg mb-2 text-primary">
            한 달간의 꿈 여정
          </h1>
          <p className="text-on-surface-variant font-body-lg text-body-lg">
            {periodLabel
              ? `${periodLabel}, 당신의 무의식이 보낸 메시지를 분석했습니다.`
              : "최근 30일간의 꿈 기록을 분석했습니다."}
          </p>
        </header>

        {error && (
          <div className="p-6 rounded-2xl bg-error-container/10 border border-error/20 text-error text-center mb-stack-lg">
            {error}
          </div>
        )}

        {!error && !data && (
          <p className="text-center text-on-surface-variant/70 py-stack-lg">
            불러오는 중...
          </p>
        )}

        {data && (
          <>
            {/* Top Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-stack-lg">
              <div className="p-stack-sm rounded-xl bg-surface-container/20 backdrop-blur-xl border border-white/5">
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                  <span className="material-symbols-outlined text-primary text-3xl">
                    auto_awesome
                  </span>
                  <span className="text-label-sm font-label-sm text-primary-container bg-primary/10 px-2 py-1 rounded">
                    {percentDeltaText(
                      data.totalDreams,
                      data.previousPeriod.totalDreams,
                    )}
                  </span>
                </div>
                <div className="text-on-surface-variant font-label-md text-label-md mb-1">
                  총 기록된 꿈
                </div>
                <div className="text-headline-lg font-headline-lg text-on-surface">
                  {data.totalDreams}{" "}
                  <span className="text-body-md font-body-md text-on-surface-variant">
                    건
                  </span>
                </div>
              </div>

              <div className="p-stack-sm rounded-xl bg-surface-container/20 backdrop-blur-xl border border-white/5">
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                  <span className="material-symbols-outlined text-error text-3xl">
                    dark_mode
                  </span>
                  <span className="text-label-sm font-label-sm text-error bg-error/10 px-2 py-1 rounded">
                    {countDeltaText(
                      data.negativeEmotionCount,
                      data.previousPeriod.negativeEmotionCount,
                    )}
                  </span>
                </div>
                <div className="text-on-surface-variant font-label-md text-label-md mb-1">
                  부정적 감정 꿈
                </div>
                <div className="text-headline-lg font-headline-lg text-on-surface">
                  {data.negativeEmotionCount}{" "}
                  <span className="text-body-md font-body-md text-on-surface-variant">
                    건
                  </span>
                </div>
              </div>

              <div className="p-stack-sm rounded-xl bg-surface-container/20 backdrop-blur-xl border border-white/5">
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                  <span className="material-symbols-outlined text-tertiary text-3xl">
                    visibility
                  </span>
                  <span className="text-label-sm font-label-sm text-tertiary-container bg-tertiary/10 px-2 py-1 rounded">
                    {vividnessPct != null
                      ? vividnessLabel(vividnessPct)
                      : "데이터 없음"}
                  </span>
                </div>
                <div className="text-on-surface-variant font-label-md text-label-md mb-1">
                  평균 선명도
                </div>
                <div className="text-headline-lg font-headline-lg text-on-surface">
                  {vividnessPct ?? "-"}{" "}
                  <span className="text-body-md font-body-md text-on-surface-variant">
                    %
                  </span>
                </div>
              </div>
            </div>

            {/* Emotion Trend Chart */}
            <section className="p-stack-md rounded-xl mb-stack-lg bg-surface-container/20 backdrop-blur-xl border border-white/5">
              <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
                <div>
                  <h2 className="font-headline-md text-headline-md text-primary mb-2">
                    감정 변화 추이
                  </h2>
                  <p className="text-on-surface-variant font-body-md text-body-md">
                    기간 동안 당신의 꿈 속 감정은 어떻게 변화했나요?
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-label-sm font-label-sm">긍정</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-tertiary" />
                    <span className="text-label-sm font-label-sm">부정</span>
                  </div>
                </div>
              </div>

              {emotionChart ? (
                <>
                  <div className="w-full h-64 flex items-end justify-between gap-1 px-4 border-b border-white/10 pb-2">
                    {data.emotionTrend.map((p) => {
                      const heightPct = Math.max(
                        4,
                        ((p.averageScore + 100) / 200) * 100,
                      );
                      const opacity =
                        0.25 + (Math.abs(p.averageScore) / 100) * 0.5;
                      const positive = p.averageScore >= 0;
                      return (
                        <div
                          key={p.date}
                          className={`w-full rounded-t transition-all ${positive ? "bg-primary" : "bg-tertiary"}`}
                          style={{ height: `${heightPct}%`, opacity }}
                          title={`${p.date} · 평균 점수 ${Math.round(p.averageScore)}`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-4 text-label-sm font-label-sm text-on-surface-variant/50">
                    {data.emotionTrend.map((p, i) =>
                      i % emotionChart.labelStep === 0 ? (
                        <span key={p.date}>
                          {p.date.slice(5).replace("-", "/")}
                        </span>
                      ) : null,
                    )}
                  </div>
                </>
              ) : (
                <p className="text-center text-on-surface-variant/70 py-stack-md">
                  이 기간에는 감정 흐름을 표시할 기록이 없어요.
                </p>
              )}
            </section>

            {/* Bottom: Graph & Cluster */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
              {/* Character Network Graph */}
              <section className="p-stack-md rounded-xl bg-surface-container/20 backdrop-blur-xl border border-white/5">
                <h3 className="font-headline-md text-headline-md text-primary mb-6">
                  인물 관계 네트워크
                </h3>
                <div
                  ref={graphContainerRef}
                  className="relative h-80 flex items-center justify-center"
                >
                  {data.characterNetwork.nodes.length > 0 ? (
                    <ForceGraph2D
                      width={graphWidth}
                      height={320}
                      graphData={{
                        nodes: data.characterNetwork.nodes.map((n) => ({
                          id: n.id,
                          val: n.count,
                        })),
                        links: data.characterNetwork.links,
                      }}
                      backgroundColor="rgba(0,0,0,0)"
                      nodeLabel="id"
                      linkColor={() => "rgba(192, 193, 255, 0.5)"}
                      linkWidth={(l: LinkObject) =>
                        Math.max(3, ((l.value as number) ?? 1) * 3)
                      }
                      nodeCanvasObject={(
                        node: NodeObject,
                        ctx: CanvasRenderingContext2D,
                        globalScale: number,
                      ) => {
                        const radius = 8 + Math.sqrt(node.val ?? 1) * 4;
                        ctx.beginPath();
                        ctx.arc(
                          node.x ?? 0,
                          node.y ?? 0,
                          radius,
                          0,
                          2 * Math.PI,
                        );
                        ctx.fillStyle = "#c0c1ff";
                        ctx.fill();

                        const fontSize = 12 / globalScale;
                        ctx.font = `${fontSize}px sans-serif`;
                        ctx.textAlign = "center";
                        ctx.textBaseline = "middle";
                        ctx.fillStyle = "#07006c";
                        ctx.fillText(
                          String(node.id ?? ""),
                          node.x ?? 0,
                          node.y ?? 0,
                        );
                      }}
                    />
                  ) : (
                    <p className="text-center text-on-surface-variant/70">
                      아직 등장인물 태그가 담긴 꿈 기록이 없어요.
                    </p>
                  )}
                </div>
                {topCharacter && (
                  <p className="text-on-surface-variant font-body-md text-body-md mt-4 text-center">
                    이 기간 꿈에는 &lsquo;{topCharacter.name}&rsquo;이(가) 가장
                    많이 등장했어요 ({topCharacter.count}회).
                  </p>
                )}
              </section>

              {/* Cluster Distribution */}
              <section className="p-stack-md rounded-xl bg-surface-container/20 backdrop-blur-xl border border-white/5">
                <h3 className="font-headline-md text-headline-md text-primary mb-6">
                  꿈 키워드 클러스터
                </h3>
                {data.clusterDistribution ? (
                  <div className="space-y-6">
                    {data.clusterDistribution.map((cluster, i) => {
                      const color = CLUSTER_COLORS[i % CLUSTER_COLORS.length];
                      const pct = Math.round(cluster.proportion * 100);
                      return (
                        <div key={cluster.clusterId}>
                          <div className="flex justify-between font-label-md text-label-md mb-2">
                            <span>
                              {cluster.topElement
                                ? `#${cluster.topElement}`
                                : `클러스터 ${cluster.clusterId + 1}`}
                            </span>
                            <span className={color.text}>{pct}%</span>
                          </div>
                          <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
                            <div
                              className={`${color.bar} h-full rounded-full`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center text-on-surface-variant/70 py-stack-md">
                    클러스터 분석을 위한 기록이 아직 부족해요 (최소 4개 필요).
                  </p>
                )}

                <div className="mt-8 p-4 bg-primary/5 border border-primary/20 rounded-lg backdrop-blur-xl">
                  <div className="flex gap-3">
                    <span className="material-symbols-outlined text-primary">
                      psychology
                    </span>
                    <p className="text-label-md font-label-md leading-relaxed">
                      <strong className="text-primary">이번 기간 요약:</strong>{" "}
                      {buildSummaryText(data)}
                    </p>
                  </div>
                </div>
              </section>
            </div>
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
