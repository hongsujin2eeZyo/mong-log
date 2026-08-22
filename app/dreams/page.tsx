"use client";

import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import { AuthGate } from "@/components/AuthGate";
import { supabase } from "@/lib/supabase";
import { useAuthGate } from "@/lib/use-auth-gate";
import { EMOTION_TONES } from "@/lib/emotion-tones";
import { kstDateKey } from "@/lib/kst-date";

interface DreamRow {
  id: string;
  title: string | null;
  content: string;
  interpretation: string | null;
  elements: string[] | null;
  emotion_tone: string | null;
  memory_vividness: number | null;
  image_url: string | null;
  created_at: string;
}

const TONE_ICONS: Record<string, string> = {
  평온: "cloud",
  설렘: "auto_awesome",
  슬픔: "water_drop",
  불안: "bolt",
  혼란: "help",
  악몽: "dark_mode",
};

const MOOD_LABELS: Record<string, { label: string; icon: string }> = {
  평온: { label: "매우 좋음", icon: "sentiment_very_satisfied" },
  설렘: { label: "좋음", icon: "sentiment_satisfied" },
  슬픔: { label: "우울함", icon: "sentiment_dissatisfied" },
  불안: { label: "불안함", icon: "sentiment_neutral" },
  혼란: { label: "혼란스러움", icon: "sentiment_neutral" },
  악몽: { label: "매우 나쁨", icon: "sentiment_very_dissatisfied" },
};

// 로그인 안내 카드 뒤에 블러 처리해서 보여줄 예시 데이터. 실제 기록이 아니다.
const DEMO_DREAMS = [
  {
    date: "2026. 8. 21.",
    icon: "auto_awesome",
    title: "하늘을 유영하는 고래의 등에 올라",
    content: "커다란 고래의 등에 올라 하늘을 자유롭게 날아다니는 꿈을 꿨다...",
  },
  {
    date: "2026. 8. 19.",
    icon: "cloud",
    title: "오래된 학교 복도를 걷는 꿈",
    content: "친구랑 오래된 학교 복도를 천천히 걸으며 이런저런 얘기를 나눴다...",
  },
  {
    date: "2026. 8. 17.",
    icon: "bolt",
    title: "시험에 늦는 꿈",
    content: "시험 시작 시간이 다 됐는데 교실을 못 찾아서 복도를 헤맸다...",
  },
];

const DREAM_SELECT_COLUMNS =
  "id, title, content, interpretation, elements, emotion_tone, memory_vividness, image_url, created_at";

const PAGE_SIZE = 10;

// 목록 뷰의 날짜 표시와 달력 뷰의 날짜 그룹핑이 서로 다른 방식(브라우저 로컬 시간 vs UTC 문자열
// 절삭)으로 계산되면 자정 근처(00~09시 KST)에 기록한 꿈이 서로 다른 날짜로 보일 수 있다.
// 두 함수 모두 KST 기준 날짜 키를 공유해서 항상 같은 날짜를 가리키게 한다.
function formatDate(iso: string): string {
  const [y, m, d] = dayKey(iso).split("-").map(Number);
  return `${y}. ${m}. ${d}`;
}

function dayKey(iso: string): string {
  return kstDateKey(iso);
}

// dreams.interpretation은 "전통 해몽\n\n심리학적 해석" 형태로 합쳐서 저장되어 있다
// (app/api/interpret/route.ts 참고). 화면에서는 두 관점을 다시 나눠서 서로 다른
// 색으로 구분해 보여준다. 옛 형식이라 구분자가 없으면 그대로 한 덩어리로 보여준다.
function splitInterpretation(
  text: string,
): { traditional: string; psychological: string } | null {
  const idx = text.indexOf("\n\n");
  if (idx === -1) return null;
  return {
    traditional: text.slice(0, idx).trim(),
    psychological: text.slice(idx + 2).trim(),
  };
}

function InterpretationSections({ text }: { text: string }) {
  const parts = splitInterpretation(text);

  if (!parts) {
    return (
      <p className="text-on-surface-variant text-sm leading-relaxed whitespace-pre-line">
        {text}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <span className="font-label-sm text-label-sm text-primary mb-1 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">
            psychology
          </span>
          심리학적 해석
        </span>
        <p className="text-on-surface-variant text-sm leading-relaxed whitespace-pre-line">
          {parts.psychological}
        </p>
      </div>
      <div>
        <span className="font-label-sm text-label-sm text-tertiary mb-1 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">
            auto_stories
          </span>
          전통 해몽
        </span>
        <p className="text-on-surface-variant text-sm leading-relaxed whitespace-pre-line">
          {parts.traditional}
        </p>
      </div>
    </div>
  );
}

export default function DreamsPage() {
  const { status, session } = useAuthGate();

  const [dreams, setDreams] = useState<DreamRow[] | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const [view, setView] = useState<"list" | "calendar">("list");
  const [selectedTone, setSelectedTone] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [calendarMonthOffset, setCalendarMonthOffset] = useState(0);

  useEffect(() => {
    if (status !== "authed" || !session) return;
    let cancelled = false;

    (async () => {
      const uid = session.user.id;
      setUserId(uid);

      const { data, error } = await supabase
        .from("dreams")
        .select(DREAM_SELECT_COLUMNS)
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .range(0, PAGE_SIZE - 1);

      if (cancelled) return;
      if (error) {
        console.error(error);
        setDreams([]);
        return;
      }
      setDreams(data as DreamRow[]);
      setHasMore((data?.length ?? 0) === PAGE_SIZE);
    })();

    return () => {
      cancelled = true;
    };
  }, [status, session]);

  async function loadMore() {
    if (!userId || !dreams) return;
    setLoadingMore(true);
    const { data, error } = await supabase
      .from("dreams")
      .select(DREAM_SELECT_COLUMNS)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(dreams.length, dreams.length + PAGE_SIZE - 1);

    if (!error && data) {
      setDreams([...dreams, ...(data as DreamRow[])]);
      setHasMore(data.length === PAGE_SIZE);
    }
    setLoadingMore(false);
  }

  const toneFilteredDreams = useMemo(() => {
    if (!dreams) return [];
    return selectedTone
      ? dreams.filter((d) => d.emotion_tone === selectedTone)
      : dreams;
  }, [dreams, selectedTone]);

  const dreamsByDay = useMemo(() => {
    const map = new Map<string, DreamRow[]>();
    toneFilteredDreams.forEach((d) => {
      const key = dayKey(d.created_at);
      const list = map.get(key) ?? [];
      list.push(d);
      map.set(key, list);
    });
    return map;
  }, [toneFilteredDreams]);

  const filteredDreams = useMemo(() => {
    return selectedDate
      ? toneFilteredDreams.filter((d) => dayKey(d.created_at) === selectedDate)
      : toneFilteredDreams;
  }, [toneFilteredDreams, selectedDate]);

  const selectedDayDream = selectedDate
    ? (dreamsByDay.get(selectedDate)?.[0] ?? null)
    : null;

  const calendar = useMemo(() => {
    const base = new Date();
    base.setDate(1);
    base.setMonth(base.getMonth() + calendarMonthOffset);
    const year = base.getFullYear();
    const month = base.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { day: number | null; key: string | null }[] = [];
    for (let i = 0; i < firstWeekday; i++) cells.push({ day: null, key: null });
    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      cells.push({ day, key });
    }

    return { year, month, cells };
  }, [calendarMonthOffset]);

  return (
    <div className="bg-surface text-on-surface font-body-md min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow w-full max-w-[1200px] mx-auto px-4 md:px-margin-desktop py-stack-lg relative">
        {status === "checking" && (
          <p className="text-center py-20 text-on-surface-variant/60 font-label-md text-label-md">
            확인하는 중...
          </p>
        )}

        {status === "guest" && (
          <AuthGate feature="꿈 목록">
            <div className="space-y-4">
              {DEMO_DREAMS.map((dream) => (
                <div
                  key={dream.title}
                  className="glass-panel p-6 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10"
                >
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                    <span className="font-label-sm text-label-sm text-secondary-fixed-dim bg-secondary-container/20 px-2 py-0.5 rounded">
                      {dream.date}
                    </span>
                    <span
                      className="material-symbols-outlined text-tertiary-fixed-dim"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {dream.icon}
                    </span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-on-surface mb-1">
                    {dream.title}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary-fixed-dim text-[18px]">
                      chat_bubble
                    </span>
                    <p className="font-body-md text-body-md text-on-surface-variant/70 line-clamp-1">
                      {dream.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </AuthGate>
        )}

        {status === "authed" && (
          <>
            <div className="mb-stack-lg">
              <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">
                기록된 꿈의 여정
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant/80">
                잠들었던 시간 동안 당신이 마주한 무의식의 조각들입니다.
              </p>
            </div>

        {/* 뷰 전환 + 필터 칩 */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-stack-sm">
          <div className="flex items-center bg-surface-container-high/50 rounded-full p-1 mr-2 border border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => {
                setView("list");
                setSelectedDate(null);
              }}
              className={`px-3 py-1 rounded-full font-label-sm text-label-sm transition-all flex items-center gap-1 ${
                view === "list"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                list
              </span>
              목록
            </button>
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={`px-3 py-1 rounded-full font-label-sm text-label-sm transition-all flex items-center gap-1 ${
                view === "calendar"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                calendar_month
              </span>
              달력
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedTone(null);
              setSelectedDate(null);
            }}
            className={`px-4 py-1.5 rounded-full font-label-sm text-label-sm whitespace-nowrap shrink-0 transition-all ${
              !selectedTone && !selectedDate
                ? "bg-primary/20 border border-primary text-primary"
                : "bg-surface-variant/30 border border-white/5 text-on-surface-variant hover:border-primary/30"
            }`}
          >
            전체 꿈
          </button>
          {EMOTION_TONES.map((tone) => (
            <button
              key={tone}
              type="button"
              onClick={() => setSelectedTone((prev) => (prev === tone ? null : tone))}
              className={`px-4 py-1.5 rounded-full font-label-sm text-label-sm whitespace-nowrap shrink-0 transition-all ${
                selectedTone === tone
                  ? "bg-primary/20 border border-primary text-primary"
                  : "bg-surface-variant/30 border border-white/5 text-on-surface-variant hover:border-primary/30"
              }`}
            >
              {tone}
            </button>
          ))}
        </div>

        {view === "list" && selectedDate && (
          <div className="mb-stack-sm flex items-center gap-2">
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {selectedDate} 날짜로 필터링됨
            </span>
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="material-symbols-outlined text-[16px] text-on-surface-variant hover:text-primary"
            >
              close
            </button>
          </div>
        )}

        {view === "calendar" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mb-stack-sm">
            {/* 달력 */}
            <div className="lg:col-span-8">
              <div className="glass-panel rounded-xl p-stack-md bg-white/5 backdrop-blur-xl border border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-stack-md">
                  <div className="flex items-center gap-4">
                    <h3 className="font-headline-md text-headline-md text-primary">
                      {calendar.year}년 {calendar.month + 1}월
                    </h3>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCalendarMonthOffset((v) => v - 1)}
                        className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors"
                      >
                        chevron_left
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalendarMonthOffset((v) => v + 1)}
                        className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors"
                      >
                        chevron_right
                      </button>
                    </div>
                  </div>
                  {calendarMonthOffset !== 0 && (
                    <button
                      type="button"
                      onClick={() => setCalendarMonthOffset(0)}
                      className="flex items-center gap-2 text-primary font-label-md text-label-md hover:underline"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        today
                      </span>
                      이번 달로 이동
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-7 gap-px bg-white/5 rounded-lg overflow-hidden border border-white/5">
                  {["일", "월", "화", "수", "목", "금", "토"].map((w) => (
                    <div
                      key={w}
                      className="bg-surface-container py-3 text-center text-on-surface-variant font-label-md"
                    >
                      {w}
                    </div>
                  ))}
                  {calendar.cells.map((cell, i) => {
                    if (cell.day === null) {
                      return <div key={i} className="bg-surface/30 aspect-square" />;
                    }
                    const dayDreams = cell.key ? dreamsByDay.get(cell.key) : undefined;
                    const first = dayDreams?.[0];
                    const isSelected = cell.key === selectedDate;
                    return (
                      <button
                        type="button"
                        key={cell.key}
                        disabled={!first}
                        onClick={() => setSelectedDate(cell.key)}
                        className={`relative group aspect-square p-1.5 sm:p-3 text-left border border-white/5 transition-colors ${
                          isSelected
                            ? "bg-primary/10 ring-2 ring-inset ring-primary"
                            : first
                              ? "bg-surface/50 hover:bg-white/5 cursor-pointer"
                              : "bg-surface/50 cursor-default"
                        }`}
                      >
                        <span
                          className={`font-label-md text-[11px] sm:text-label-md ${isSelected ? "text-primary font-bold" : "text-on-surface-variant"}`}
                        >
                          {cell.day}
                        </span>
                        {first && (
                          <div className="mt-1 sm:mt-2 flex flex-col items-center gap-1">
                            <span
                              className="material-symbols-outlined text-primary text-sm sm:text-lg"
                              style={{
                                filter:
                                  "drop-shadow(0 0 4px rgba(192, 193, 255, 0.8))",
                              }}
                            >
                              {TONE_ICONS[first.emotion_tone ?? ""] ?? "cloud"}
                            </span>
                          </div>
                        )}
                        {first && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 hidden group-hover:block z-20">
                            <div className="glass-panel p-3 rounded-lg text-xs shadow-2xl border border-primary/20 bg-surface-container-high text-on-surface">
                              {first.title ?? first.content.slice(0, 20)}
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 상세 정보 사이드바 */}
            <aside className="lg:col-span-4">
              <div className="glass-panel rounded-xl p-stack-sm h-full bg-white/5 backdrop-blur-2xl border border-white/10">
                {!selectedDayDream ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-stack-lg opacity-50">
                    <span className="material-symbols-outlined text-4xl mb-2">
                      touch_app
                    </span>
                    <p className="font-label-md text-label-md">
                      점이 표시된 날짜를 선택해보세요
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <h3 className="font-headline-md text-headline-md text-primary">
                        상세 정보
                      </h3>
                      <span className="font-label-sm text-label-sm bg-surface-container-highest px-3 py-1 rounded-full text-on-surface-variant">
                        {formatDate(selectedDayDream.created_at)}
                      </span>
                    </div>
                    {selectedDayDream.image_url && (
                      <div className="w-full aspect-square rounded-lg mb-stack-sm overflow-hidden relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          className="w-full h-full object-contain bg-black/20"
                          src={selectedDayDream.image_url}
                          alt={selectedDayDream.title ?? ""}
                        />
                      </div>
                    )}
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-headline-md text-headline-md text-on-surface mb-2">
                          {selectedDayDream.title ??
                            selectedDayDream.content.slice(0, 24)}
                        </h4>
                        {selectedDayDream.elements &&
                          selectedDayDream.elements.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {selectedDayDream.elements.map((el) => (
                                <span
                                  key={el}
                                  className="font-label-sm text-label-sm bg-secondary/20 text-secondary border border-secondary/30 px-2 py-0.5 rounded-full"
                                >
                                  #{el}
                                </span>
                              ))}
                            </div>
                          )}
                      </div>
                      <div>
                        <span className="font-label-sm text-label-sm text-secondary mb-1 block">
                          내가 기록한 꿈
                        </span>
                        <p className="text-on-surface text-sm leading-relaxed whitespace-pre-line">
                          {selectedDayDream.content}
                        </p>
                      </div>
                      {selectedDayDream.interpretation && (
                        <div className="p-4 rounded-lg bg-surface-container-high/50 border border-white/5">
                          <span className="font-label-md text-label-md text-on-surface-variant/60 mb-3 block">
                            AI 분석 요약
                          </span>
                          <InterpretationSections
                            text={selectedDayDream.interpretation}
                          />
                        </div>
                      )}
                      <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-on-surface-variant">
                            꿈의 선명도
                          </span>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <div
                                key={n}
                                className={`w-4 h-1 rounded-full ${
                                  (selectedDayDream.memory_vividness ?? 0) >= n
                                    ? "bg-primary"
                                    : "bg-surface-container-highest"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        {selectedDayDream.emotion_tone && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-on-surface-variant">
                              무드 지수
                            </span>
                            <span className="flex items-center gap-1 text-primary">
                              <span className="material-symbols-outlined text-base">
                                {MOOD_LABELS[selectedDayDream.emotion_tone]
                                  ?.icon ?? "sentiment_neutral"}
                              </span>
                              {MOOD_LABELS[selectedDayDream.emotion_tone]
                                ?.label ?? selectedDayDream.emotion_tone}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}

        {view === "list" && (
        <div className="space-y-4">
          {dreams === null && (
            <p className="text-center py-20 text-on-surface-variant/60 font-label-md text-label-md">
              불러오는 중...
            </p>
          )}

          {dreams !== null && filteredDreams.length === 0 && (
            <div className="text-center py-20 opacity-50">
              <span className="material-symbols-outlined text-6xl mb-4 block">
                bedtime
              </span>
              <p className="font-body-lg text-body-lg">
                아직 기록된 꿈이 없습니다.
              </p>
            </div>
          )}

          {filteredDreams.map((dream) => {
            const isExpanded = expandedId === dream.id;
            const icon = TONE_ICONS[dream.emotion_tone ?? ""] ?? "cloud";
            return (
              <div
                key={dream.id}
                onClick={() =>
                  setExpandedId((prev) => (prev === dream.id ? null : dream.id))
                }
                className={`glass-panel p-6 rounded-xl cursor-pointer transition-all bg-white/5 backdrop-blur-xl border ${
                  isExpanded ? "border-primary/40" : "border-white/10"
                }`}
              >
                <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                  <span className="font-label-sm text-label-sm text-secondary-fixed-dim bg-secondary-container/20 px-2 py-0.5 rounded">
                    {formatDate(dream.created_at)}
                  </span>
                  <span
                    className="material-symbols-outlined text-tertiary-fixed-dim"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    {icon}
                  </span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface mb-1">
                  {dream.title ?? dream.content.slice(0, 24)}
                </h3>
                {!isExpanded && (
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary-fixed-dim text-[18px]">
                      chat_bubble
                    </span>
                    <p className="font-body-md text-body-md text-on-surface-variant/70 line-clamp-1">
                      {dream.content}
                    </p>
                  </div>
                )}

                {isExpanded && (
                  <div
                    className="pt-4 mt-4 border-t border-white/5 space-y-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div>
                      <span className="font-label-sm text-label-sm text-secondary mb-1 block">
                        내가 기록한 꿈
                      </span>
                      <p className="font-body-md text-body-md text-on-surface leading-relaxed whitespace-pre-line">
                        {dream.content}
                      </p>
                    </div>
                    {dream.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="w-full aspect-square object-contain bg-black/20 rounded-lg"
                        src={dream.image_url}
                        alt={dream.title ?? ""}
                      />
                    )}
                    {dream.interpretation && (
                      <div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant/60 mb-2 block">
                          AI 분석 리포트
                        </span>
                        <InterpretationSections text={dream.interpretation} />
                      </div>
                    )}
                    {dream.elements && dream.elements.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {dream.elements.map((el) => (
                          <span
                            key={el}
                            className="text-xs bg-primary/10 text-primary-fixed-dim px-2 py-1 rounded"
                          >
                            #{el}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        )}

        {view === "list" && hasMore && filteredDreams.length > 0 && (
          <div className="mt-stack-lg flex justify-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              className="bg-surface-container-high hover:bg-surface-bright text-on-surface px-8 py-3 rounded-full font-label-md text-label-md transition-all active:scale-95 flex items-center gap-2 border border-white/5"
            >
              {loadingMore ? "불러오는 중..." : "이전 기록 더보기"}
              <span className="material-symbols-outlined text-[18px]">
                history
              </span>
            </button>
          </div>
        )}
          </>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
