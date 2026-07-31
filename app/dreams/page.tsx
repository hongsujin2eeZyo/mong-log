"use client";

import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/lib/supabase";
import { ensureAnonymousSession } from "@/lib/auth-client";
import { EMOTION_TONES } from "@/lib/emotion-tones";

interface DreamRow {
  id: string;
  title: string | null;
  content: string;
  interpretation: string | null;
  elements: string[] | null;
  emotion_tone: string | null;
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

const PAGE_SIZE = 10;

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}`;
}

function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

export default function DreamsPage() {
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
    let cancelled = false;

    (async () => {
      const session = await ensureAnonymousSession();
      const uid = session.user.id;
      if (cancelled) return;
      setUserId(uid);

      const { data, error } = await supabase
        .from("dreams")
        .select(
          "id, title, content, interpretation, elements, emotion_tone, image_url, created_at",
        )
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
  }, []);

  async function loadMore() {
    if (!userId || !dreams) return;
    setLoadingMore(true);
    const { data, error } = await supabase
      .from("dreams")
      .select(
        "id, title, content, interpretation, elements, emotion_tone, image_url, created_at",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(dreams.length, dreams.length + PAGE_SIZE - 1);

    if (!error && data) {
      setDreams([...dreams, ...(data as DreamRow[])]);
      setHasMore(data.length === PAGE_SIZE);
    }
    setLoadingMore(false);
  }

  const dreamDays = useMemo(() => {
    const set = new Set<string>();
    dreams?.forEach((d) => set.add(dayKey(d.created_at)));
    return set;
  }, [dreams]);

  const filteredDreams = useMemo(() => {
    if (!dreams) return [];
    return dreams.filter((d) => {
      if (selectedTone && d.emotion_tone !== selectedTone) return false;
      if (selectedDate && dayKey(d.created_at) !== selectedDate) return false;
      return true;
    });
  }, [dreams, selectedTone, selectedDate]);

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

      <main className="flex-grow w-full max-w-3xl mx-auto px-4 py-stack-lg relative">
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
              onClick={() => setView("list")}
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

        {selectedDate && (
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
          <div className="glass-panel p-6 rounded-xl mb-stack-sm bg-white/5 backdrop-blur-xl border border-white/10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-md text-headline-md text-on-surface">
                {calendar.year}년 {calendar.month + 1}월
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCalendarMonthOffset((v) => v - 1)}
                  className="material-symbols-outlined p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  chevron_left
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarMonthOffset((v) => v + 1)}
                  className="material-symbols-outlined p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  chevron_right
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center mb-2">
              {["일", "월", "화", "수", "목", "금", "토"].map((w) => (
                <div key={w} className="text-on-surface-variant/50 font-label-sm">
                  {w}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {calendar.cells.map((cell, i) => {
                if (cell.day === null) return <div key={i} />;
                const hasDream = cell.key ? dreamDays.has(cell.key) : false;
                const isSelected = cell.key === selectedDate;
                return (
                  <button
                    type="button"
                    key={cell.key}
                    disabled={!hasDream}
                    onClick={() => {
                      setSelectedDate(cell.key);
                      setView("list");
                    }}
                    className={`aspect-square flex items-center justify-center relative rounded-lg transition-colors ${
                      isSelected
                        ? "bg-primary/20 border border-primary/40 text-primary font-bold"
                        : hasDream
                          ? "hover:bg-white/5 cursor-pointer"
                          : "text-on-surface-variant/20 cursor-default"
                    }`}
                  >
                    {cell.day}
                    {hasDream && (
                      <div className="absolute bottom-1 w-1 h-1 bg-primary rounded-full shadow-[0_0_8px_#c0c1ff]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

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
                <div className="flex justify-between items-start mb-2">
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
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary-fixed-dim text-[18px]">
                    chat_bubble
                  </span>
                  <p className="font-body-md text-body-md text-on-surface-variant/70 line-clamp-1">
                    {dream.content}
                  </p>
                </div>

                {isExpanded && (
                  <div
                    className="pt-4 mt-4 border-t border-white/5 space-y-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {dream.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="w-full h-32 object-cover rounded-lg"
                        src={dream.image_url}
                        alt={dream.title ?? ""}
                      />
                    )}
                    {dream.interpretation && (
                      <div>
                        <span className="font-label-sm text-label-sm text-primary mb-1 block">
                          AI 분석 리포트
                        </span>
                        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed whitespace-pre-line">
                          {dream.interpretation}
                        </p>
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

        {hasMore && filteredDreams.length > 0 && (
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
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
