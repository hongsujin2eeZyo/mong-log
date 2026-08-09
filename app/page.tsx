"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import { ensureAnonymousSession } from "@/lib/auth-client";
import {
  RESULT_STORAGE_KEY,
  type InterpretResult,
} from "@/lib/dream-result";

interface InterpretResponse extends InterpretResult {
  error?: string;
}

const MOOD_OPTIONS = [
  { emoji: "✨", label: "신비로운" },
  { emoji: "😌", label: "평온한" },
  { emoji: "😰", label: "불안한" },
  { emoji: "😮", label: "놀라운" },
  { emoji: "🤔", label: "혼란스러운" },
];

function sanitizeTag(input: string): string {
  return input.replace(/^#/, "").trim();
}

export default function Home() {
  const router = useRouter();
  const particleContainerRef = useRef<HTMLDivElement>(null);

  const [dreamText, setDreamText] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [vividness, setVividness] = useState(3);
  const [tagInputs, setTagInputs] = useState<string[]>([""]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  function handleTagChange(index: number, value: string) {
    setTagInputs((prev) => prev.map((tag, i) => (i === index ? value : tag)));
  }

  function handleAddTagInput() {
    setTagInputs((prev) => [...prev, ""]);
  }

  function handleRemoveTagInput(index: number) {
    setTagInputs((prev) =>
      prev.length === 1 ? [""] : prev.filter((_, i) => i !== index),
    );
  }

  async function handleSubmit() {
    setError(null);

    if (!dreamText.trim()) {
      setError("꿈 내용을 입력해주세요.");
      return;
    }

    setLoading(true);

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
          character_tags: tagInputs.map(sanitizeTag).filter(Boolean),
        }),
      });

      const data: InterpretResponse = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "해석 생성에 실패했습니다.");
      }

      sessionStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(data));
      router.push("/result");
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

      <Header />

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
              {MOOD_OPTIONS.map((mood) => {
                const isSelected = selectedMood === mood.label;
                return (
                  <button
                    key={mood.label}
                    type="button"
                    onClick={() =>
                      setSelectedMood((prev) =>
                        prev === mood.label ? null : mood.label,
                      )
                    }
                    aria-pressed={isSelected}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all font-label-md text-label-md active:scale-95 ${
                      isSelected
                        ? "bg-primary/20 border-primary text-primary font-bold shadow-[0_0_15px_rgba(192,193,255,0.4)] scale-105"
                        : "glass-panel border-primary/20 text-on-surface-variant hover:bg-primary/10 hover:border-primary/50"
                    }`}
                  >
                    <span>{mood.emoji}</span> {mood.label}
                    {isSelected && (
                      <span className="material-symbols-outlined text-primary text-[16px]">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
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
                등장인물 / 장소 태그
              </span>
              <div className="flex flex-col gap-2">
                {tagInputs.map((tag, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-on-surface-variant/40 font-label-md text-label-md">
                      #
                    </span>
                    <input
                      className="flex-1 min-w-0 bg-surface-container-low/50 border-none focus:ring-1 focus:ring-primary-container rounded-lg px-3 py-2 text-on-surface placeholder:text-on-surface-variant/30 font-label-md text-label-md"
                      placeholder={
                        ["바다", "친구", "어머니"][i] ?? "키워드"
                      }
                      type="text"
                      value={tag}
                      onChange={(e) => handleTagChange(i, e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTagInput(i)}
                      className="text-on-surface-variant/40 hover:text-error transition-colors active:scale-90 shrink-0"
                      aria-label="태그 입력칸 삭제"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        close
                      </span>
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddTagInput}
                  className="flex items-center justify-center gap-1 py-2 rounded-lg border border-dashed border-primary/30 text-primary/70 hover:bg-primary/10 hover:border-primary hover:text-primary transition-all active:scale-95 font-label-md text-label-md"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    add
                  </span>
                  키워드 추가
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="glow-button w-full py-4 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-fixed font-headline-md text-headline-md font-bold transition-all flex items-center justify-center gap-2 active:scale-95"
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

        <div className="mt-stack-lg grid grid-cols-1 md:grid-cols-3 gap-4 mb-stack-lg">
          <Link
            href="/dictionary"
            className="md:col-span-2 glass-panel p-stack-sm rounded-xl flex items-center gap-4 hover:bg-white/5 transition-all cursor-pointer group bg-white/5 backdrop-blur-xl border border-white/10 active:scale-[0.98]"
          >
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
          </Link>
          <Link
            href="/patterns"
            className="glass-panel p-stack-sm rounded-xl flex flex-col items-center justify-center text-center hover:bg-white/5 transition-all cursor-pointer group bg-white/5 backdrop-blur-xl border border-white/10 active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-secondary text-2xl mb-2 group-hover:rotate-12 transition-transform">
              insights
            </span>
            <span className="font-label-md text-on-surface">분석 트렌드</span>
          </Link>
        </div>
      </main>

      <BottomNav />
      <Footer />
    </div>
  );
}
