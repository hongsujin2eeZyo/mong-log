"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ensureAnonymousSession } from "@/lib/auth-client";

interface InterpretSource {
  symbol: string;
  traditional_meaning: string;
  psychological_meaning: string;
}

interface InterpretResponse {
  interpretation: string;
  elements: string[];
  emotion_tone: string;
  interpretation_sources: InterpretSource[];
  dream_id: string | null;
  saved: boolean;
  save_error?: string;
  error?: string;
}

const MOOD_OPTIONS = [
  { emoji: "✨", label: "신비로운" },
  { emoji: "😌", label: "평온한" },
  { emoji: "😰", label: "불안한" },
  { emoji: "😮", label: "놀라운" },
  { emoji: "🤔", label: "혼란스러운" },
];

function parseCharacterTags(input: string): string[] {
  return input
    .split(/\s+/)
    .map((tag) => tag.replace(/^#/, "").trim())
    .filter(Boolean);
}

export default function Home() {
  const particleContainerRef = useRef<HTMLDivElement>(null);

  const [dreamText, setDreamText] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [vividness, setVividness] = useState(3);
  const [tagsInput, setTagsInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<InterpretResponse | null>(null);

  // 떠다니는 별빛 파티클 배경 효과
  useEffect(() => {
    const container = particleContainerRef.current;
    if (!container) return;

    const createParticle = () => {
      const particle = document.createElement("div");
      particle.className =
        "fixed rounded-full pointer-events-none opacity-20 bg-primary-fixed-dim";
      const size = Math.random() * 4 + 2;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${Math.random() * 100}vw`;
      particle.style.top = `${Math.random() * 100}vh`;
      particle.style.filter = "blur(1px)";
      container.appendChild(particle);

      const anim = particle.animate(
        [
          { transform: "translate(0, 0)", opacity: 0 },
          {
            transform: `translate(${Math.random() * 100 - 50}px, ${Math.random() * -200}px)`,
            opacity: 0.2,
          },
          {
            transform: `translate(${Math.random() * 200 - 100}px, ${Math.random() * -400}px)`,
            opacity: 0,
          },
        ],
        { duration: Math.random() * 5000 + 5000, easing: "ease-out" },
      );

      anim.onfinish = () => particle.remove();
    };

    const interval = setInterval(createParticle, 1000);
    return () => clearInterval(interval);
  }, []);

  async function handleSubmit() {
    setError(null);

    if (!dreamText.trim()) {
      setError("꿈 내용을 입력해주세요.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const session = await ensureAnonymousSession();

      const res = await fetch("/api/interpret", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          dreamText,
          mood: selectedMood,
          memory_vividness: vividness,
          character_tags: parseCharacterTags(tagsInput),
        }),
      });

      const data: InterpretResponse = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "해석 생성에 실패했습니다.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="font-body-md text-body-md min-h-screen flex flex-col items-center">
      {/* 배경 그라디언트 + 떠다니는 파티클 */}
      <div className="fixed inset-0 -z-10 opacity-40">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#1000a9_0%,_transparent_70%)]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-container/20 rounded-full blur-[120px] animate-pulse" />
        <div
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-secondary-container/10 rounded-full blur-[150px] animate-pulse"
          style={{ animationDelay: "2s" }}
        />
      </div>
      <div ref={particleContainerRef} className="fixed inset-0 -z-10" />

      {/* 상단 앱바 */}
      <header className="sticky top-0 z-50 bg-surface/10 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_32px_0_rgba(192,193,255,0.1)] w-full">
        <div className="flex justify-between items-center w-full px-margin-desktop py-unit max-w-[1200px] mx-auto">
          <div className="flex items-center gap-2.5">
            <span className="font-headline-lg text-headline-md font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary-fixed-dim to-secondary tracking-tight">
              Mong-log
            </span>
          </div>
          <nav className="hidden md:flex gap-stack-md">
            <Link
              className="text-primary font-bold border-b-2 border-primary pb-1 font-label-md text-label-md"
              href="/"
            >
              꿈 기록
            </Link>
            <Link
              className="text-on-surface-variant/70 font-medium hover:text-primary transition-colors font-label-md text-label-md"
              href="/dreams"
            >
              꿈 목록
            </Link>
            <Link
              className="text-on-surface-variant/70 font-medium hover:text-primary transition-colors font-label-md text-label-md"
              href="/patterns"
            >
              패턴 분석
            </Link>
            <Link
              className="text-on-surface-variant/70 font-medium hover:text-primary transition-colors font-label-md text-label-md"
              href="/report"
            >
              월간 리포트
            </Link>
            <a
              className="text-on-surface-variant/70 font-medium hover:text-primary transition-colors font-label-md text-label-md"
              href="#"
            >
              꿈 사전
            </a>
          </nav>
          <div className="flex items-center gap-4">
            <button className="material-symbols-outlined text-primary hover:bg-white/5 transition-all duration-300 p-2 rounded-full scale-95 active:scale-90">
              account_circle
            </button>
          </div>
        </div>
      </header>

      {/* 히어로 */}
      <section className="mt-stack-lg text-center px-4 max-w-[1200px]">
        <h1 className="font-headline-lg text-headline-lg text-primary-fixed-dim mb-2 tracking-tight">
          꿈을 기록하면 AI가 해석해드려요
        </h1>
        <p className="text-on-surface-variant font-body-lg text-body-lg max-w-lg mx-auto opacity-80">
          어젯밤 당신의 무의식 속에 어떤 메시지가 숨어있었나요?
        </p>
      </section>

      {/* 메인 입력 카드 */}
      <main className="w-full max-w-[720px] px-4 mt-stack-md flex-grow">
        <div className="glass-panel rounded-xl p-stack-md shimmer-border bg-white/5 backdrop-blur-xl border border-white/10">
          <div className="mb-stack-md">
            <label className="block text-primary-fixed font-label-md text-label-md mb-2 opacity-70">
              꿈의 내용을 자유롭게 적어주세요
            </label>
            <textarea
              className="w-full bg-surface-container-low/50 border-none focus:ring-1 focus:ring-primary-container rounded-xl p-stack-sm min-h-[240px] text-on-surface placeholder:text-on-surface-variant/30 font-body-md text-body-md resize-none transition-all"
              placeholder="오늘 꾼 꿈은 무엇인가요? (예: 하늘을 날아다니다가 고래를 만났어요...)"
              value={dreamText}
              onChange={(e) => setDreamText(e.target.value)}
            />
          </div>

          <div className="mb-stack-md">
            <span className="block text-primary-fixed font-label-md text-label-md mb-3">
              꿈을 꿀 때 어떤 기분이었나요?
            </span>
            <div className="flex flex-wrap gap-3">
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood.label}
                  type="button"
                  onClick={() =>
                    setSelectedMood((prev) =>
                      prev === mood.label ? null : mood.label,
                    )
                  }
                  className={`flex items-center gap-2 px-4 py-2 rounded-full glass-panel border transition-all font-label-md text-label-md active:scale-95 ${
                    selectedMood === mood.label
                      ? "bg-primary/20 border-primary"
                      : "border-primary/20 hover:bg-primary/20"
                  }`}
                >
                  <span>{mood.emoji}</span> {mood.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md mb-stack-lg">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-primary-fixed font-label-md text-label-md">
                  기억의 선명도
                </span>
                <span className="text-primary font-bold">{vividness}</span>
              </div>
              <input
                className="w-full"
                type="range"
                min={1}
                max={5}
                value={vividness}
                onChange={(e) => setVividness(Number(e.target.value))}
              />
              <div className="flex justify-between mt-1 text-[10px] text-on-surface-variant/50 font-label-sm">
                <span>흐릿함</span>
                <span>생생함</span>
              </div>
            </div>
            <div>
              <span className="block text-primary-fixed font-label-md text-label-md mb-2">
                등장인물 / 장소 (#태그)
              </span>
              <input
                className="w-full bg-surface-container-low/50 border-none focus:ring-1 focus:ring-primary-container rounded-lg px-4 py-2 text-on-surface placeholder:text-on-surface-variant/30 font-label-md text-label-md"
                placeholder="#바다 #친구 #어머니"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="glow-button w-full py-4 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-fixed font-headline-md text-headline-md font-bold transition-all flex items-center justify-center gap-2"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                auto_awesome
              </span>
              {loading ? "해석 중..." : "해석 받기"}
            </button>
            <p className="mt-4 text-on-surface-variant/50 font-label-sm text-label-sm">
              로그인 없이도 즉시 해석 가능합니다
            </p>
            {error && (
              <p className="mt-3 text-error font-label-sm text-label-sm">
                {error}
              </p>
            )}
          </div>
        </div>

        {result && (
          <div className="mt-stack-md glass-panel rounded-xl p-stack-md bg-white/5 backdrop-blur-xl border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-secondary">
                auto_stories
              </span>
              <h2 className="font-headline-md text-headline-md text-primary">
                해석 결과
              </h2>
              <span className="ml-auto px-3 py-1 rounded-full bg-secondary/20 text-secondary font-label-sm text-label-sm">
                {result.emotion_tone}
              </span>
            </div>
            <p className="text-on-surface font-body-md text-body-md whitespace-pre-line mb-stack-sm">
              {result.interpretation}
            </p>
            {result.elements.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-stack-sm">
                {result.elements.map((el) => (
                  <span
                    key={el}
                    className="px-3 py-1 rounded-full bg-primary/10 text-primary-fixed-dim font-label-sm text-label-sm"
                  >
                    #{el}
                  </span>
                ))}
              </div>
            )}
            {result.interpretation_sources.length > 0 && (
              <p className="text-on-surface-variant/60 font-label-sm text-label-sm">
                근거:{" "}
                {result.interpretation_sources.map((s) => s.symbol).join(", ")}
              </p>
            )}
            {!result.saved && (
              <p className="mt-2 text-on-surface-variant/50 font-label-sm text-label-sm">
                (이번 기록은 저장되지 않았습니다)
              </p>
            )}
          </div>
        )}

        <div className="mt-stack-lg grid grid-cols-1 md:grid-cols-3 gap-4 mb-stack-lg">
          <div className="md:col-span-2 glass-panel p-stack-sm rounded-xl flex items-center gap-4 hover:bg-white/5 transition-all cursor-pointer group bg-white/5 backdrop-blur-xl border border-white/10">
            <div className="w-16 h-16 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary text-3xl group-hover:scale-110 transition-transform">
                auto_stories
              </span>
            </div>
            <div>
              <h3 className="font-headline-md text-headline-md text-primary mb-1">
                인기 꿈 사전
              </h3>
              <p className="text-on-surface-variant text-label-md">
                사람들이 가장 많이 찾아보는 꿈의 의미
              </p>
            </div>
          </div>
          <div className="glass-panel p-stack-sm rounded-xl flex flex-col items-center justify-center text-center hover:bg-white/5 transition-all cursor-pointer group bg-white/5 backdrop-blur-xl border border-white/10">
            <span className="material-symbols-outlined text-secondary text-2xl mb-2 group-hover:rotate-12 transition-transform">
              insights
            </span>
            <span className="font-label-md text-on-surface">분석 트렌드</span>
          </div>
        </div>
      </main>

      {/* 모바일 하단 내비게이션 */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-3 md:hidden bg-surface-container/20 backdrop-blur-2xl border-t border-white/5 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] rounded-t-xl">
        <div className="flex flex-col items-center justify-center text-primary-fixed-dim scale-110">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            bedtime
          </span>
          <span className="font-label-sm text-label-sm">홈</span>
        </div>
        <Link
          href="/dreams"
          className="flex flex-col items-center justify-center text-on-surface-variant/50 hover:text-primary/80 transition-all"
        >
          <span className="material-symbols-outlined">edit_note</span>
          <span className="font-label-sm text-label-sm">기록</span>
        </Link>
        <Link
          href="/patterns"
          className="flex flex-col items-center justify-center text-on-surface-variant/50 hover:text-primary/80 transition-all"
        >
          <span className="material-symbols-outlined">insights</span>
          <span className="font-label-sm text-label-sm">분석</span>
        </Link>
        <a
          href="#"
          className="flex flex-col items-center justify-center text-on-surface-variant/50 hover:text-primary/80 transition-all"
        >
          <span className="material-symbols-outlined">auto_stories</span>
          <span className="font-label-sm text-label-sm">사전</span>
        </a>
        <a
          href="#"
          className="flex flex-col items-center justify-center text-on-surface-variant/50 hover:text-primary/80 transition-all"
        >
          <span className="material-symbols-outlined">person</span>
          <span className="font-label-sm text-label-sm">프로필</span>
        </a>
      </nav>

      {/* 푸터 */}
      <footer className="p-stack-lg bg-surface-container-lowest border-t border-white/5 flex flex-col items-center gap-4 w-full text-center mt-stack-lg pb-32 md:pb-stack-lg">
        <div className="font-headline-md text-headline-md text-primary font-bold">
          MongLog
        </div>
        <div className="flex gap-stack-md flex-wrap justify-center">
          <a
            className="text-on-surface-variant hover:text-primary hover:underline transition-all font-label-sm text-label-sm"
            href="#"
          >
            이용약관
          </a>
          <a
            className="text-on-surface-variant hover:text-primary hover:underline transition-all font-label-sm text-label-sm"
            href="#"
          >
            개인정보처리방침
          </a>
          <a
            className="text-on-surface-variant hover:text-primary hover:underline transition-all font-label-sm text-label-sm"
            href="#"
          >
            문의하기
          </a>
        </div>
        <p className="text-on-surface-variant font-body-md text-body-md opacity-80">
          © 2026 MongLog (몽로그). 당신의 무의식을 기록하세요.
        </p>
      </footer>
    </div>
  );
}
