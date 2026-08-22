"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import {
  RESULT_STORAGE_KEY,
  type InterpretResult,
} from "@/lib/dream-result";
import { ensureAnonymousSession } from "@/lib/auth-client";
import { NEGATIVE_EMOTION_TONES } from "@/lib/emotion-tones";

interface RecommendedVideo {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  url: string;
}

const IMAGE_LOADING_MESSAGES = [
  "꿈의 색감을 고르는 중...",
  "분위기에 어울리는 구도를 그리는 중...",
  "무의식의 장면을 캔버스에 담는 중...",
  "마지막 붓질을 다듬는 중...",
];

export default function ResultPage() {
  const [result, setResult] = useState<InterpretResult | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [video, setVideo] = useState<RecommendedVideo | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageStatus, setImageStatus] = useState<"idle" | "loading" | "error">(
    "idle",
  );
  const [imageError, setImageError] = useState<string | null>(null);
  const [imagePercent, setImagePercent] = useState(0);
  const [imageMessageIndex, setImageMessageIndex] = useState(0);

  useEffect(() => {
    if (imageStatus !== "loading") return;

    const messageInterval = setInterval(() => {
      setImageMessageIndex(
        (prev) => (prev + 1) % IMAGE_LOADING_MESSAGES.length,
      );
    }, 2200);

    // 실제 완료 시점은 알 수 없으므로, 예상 소요시간(estimatedDurationMs)을 기준으로
    // 처음엔 빠르게, 95%에 가까워질수록 천천히 차오르는 곡선으로 흉내낸다.
    const estimatedDurationMs = 15000;
    const tau = estimatedDurationMs / 3;
    const start = Date.now();
    const percentInterval = setInterval(() => {
      const elapsed = Date.now() - start;
      const next = 95 * (1 - Math.exp(-elapsed / tau));
      setImagePercent(Math.min(95, next));
    }, 100);

    return () => {
      clearInterval(messageInterval);
      clearInterval(percentInterval);
    };
  }, [imageStatus]);

  useEffect(() => {
    // sessionStorage는 서버에 없으므로, SSR과의 hydration mismatch를 피하려면
    // 마운트 이후 클라이언트에서만 읽어와 state에 동기화해야 한다.
    const raw = sessionStorage.getItem(RESULT_STORAGE_KEY);
    if (!raw) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNotFound(true);
      return;
    }
    try {
      const parsed = JSON.parse(raw) as InterpretResult;
      setResult(parsed);
      setImageUrl(parsed.image_url ?? null);
    } catch {
      setNotFound(true);
    }
  }, []);

  async function handleGenerateImage() {
    if (!result) return;
    setImageStatus("loading");
    setImageError(null);
    setImagePercent(0);
    setImageMessageIndex(0);

    try {
      const session = await ensureAnonymousSession();
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          elements: result.elements,
          emotion_tone: result.emotion_tone,
          dream_id: result.dream_id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "이미지 생성에 실패했습니다.");
      }

      setImageUrl(data.image_url);
      setImageStatus("idle");
      sessionStorage.setItem(
        RESULT_STORAGE_KEY,
        JSON.stringify({ ...result, image_url: data.image_url }),
      );
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.",
      );
      setImageStatus("error");
    }
  }

  useEffect(() => {
    if (
      !result ||
      !(NEGATIVE_EMOTION_TONES as readonly string[]).includes(result.emotion_tone)
    ) {
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const session = await ensureAnonymousSession();
        const res = await fetch("/api/recommend-video", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ emotion_tone: result.emotion_tone }),
        });
        const data = await res.json();
        if (!cancelled && data.recommended && data.videos?.length) {
          // 검색 결과 중 항상 첫 번째만 보여주면 검색어가 같을 때 매번 같은 영상이
          // 뜨기 쉬우므로, 후보 중 하나를 무작위로 골라 보여준다.
          const randomIndex = Math.floor(Math.random() * data.videos.length);
          setVideo(data.videos[randomIndex]);
        }
      } catch {
        // 영상 추천은 부가 기능이므로 실패해도 결과 페이지 자체는 그대로 보여준다.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [result]);

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
        <p className="text-on-surface-variant font-body-md text-body-md">
          표시할 해석 결과가 없습니다.
        </p>
        <Link
          href="/"
          className="px-6 py-3 rounded-full bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-fixed font-label-md text-label-md font-bold"
        >
          꿈 기록하러 가기
        </Link>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-on-surface-variant font-label-md text-label-md">
          불러오는 중...
        </p>
      </div>
    );
  }

  const isNegative = (NEGATIVE_EMOTION_TONES as readonly string[]).includes(
    result.emotion_tone,
  );

  return (
    <div className="bg-surface text-on-surface font-body-md min-h-screen flex flex-col">

      <Header />

      <main className="relative pb-stack-lg flex-1">
        {/* 히어로 */}
        <section className="relative w-full h-[400px] md:h-[500px] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-surface/20 via-surface/40 to-surface" />
          <div className="relative z-10 h-full flex flex-col items-center justify-end pb-stack-lg px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-md">
              <span className="material-symbols-outlined text-[18px] text-primary">
                auto_awesome
              </span>
              <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">
                Interpretation Result
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg md:text-[40px] text-on-surface max-w-3xl leading-tight">
              {result.title}
            </h1>
            <p className="mt-4 font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              당신의 무의식이 건네는 신비로운 메세지를 확인해보세요.
            </p>
          </div>
        </section>

        <div className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop -mt-10 relative z-20">
          {/* 해석 카드 */}
          <div className="bg-surface/20 backdrop-blur-2xl border border-white/10 rounded-3xl p-stack-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[60px]" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-secondary/5 blur-[80px]" />
            <div className="space-y-stack-md relative z-10">
              <section>
                <h2 className="font-headline-md text-headline-md text-primary-fixed-dim mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined">
                    psychology
                  </span>
                  심리학적 관점
                </h2>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed opacity-90">
                  {result.psychological_interpretation}
                </p>
              </section>
              <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              <section>
                <h2 className="font-headline-md text-headline-md text-tertiary-fixed-dim mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined">auto_stories</span>
                  전통적 해몽
                </h2>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed opacity-90">
                  {result.traditional_interpretation}
                </p>
              </section>

              {result.elements.length > 0 && (
                <div className="pt-4">
                  <h3 className="font-label-md text-label-md text-on-surface-variant mb-3">
                    꿈의 핵심 키워드
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.elements.map((el) => (
                      <span
                        key={el}
                        className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary-fixed-dim font-label-sm text-label-sm flex items-center gap-1.5 transition-all hover:bg-primary/10 hover:border-primary/30 cursor-default"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          sell
                        </span>
                        {el}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 분위기 이미지 */}
          <div className="mt-stack-lg">
            {imageUrl ? (
              <div className="rounded-3xl overflow-hidden border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="w-full h-auto object-cover"
                  src={imageUrl}
                  alt="꿈의 분위기를 표현한 이미지"
                />
              </div>
            ) : imageStatus === "loading" ? (
              <div className="bg-surface/20 backdrop-blur-2xl border border-white/10 rounded-3xl p-stack-md flex flex-col items-center text-center gap-4">
                <span
                  className="material-symbols-outlined text-primary text-4xl animate-pulse"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  auto_awesome
                </span>
                <div>
                  <p className="font-headline-md text-headline-md text-on-surface mb-1">
                    분위기 이미지를 그리고 있어요
                  </p>
                  <p
                    key={imageMessageIndex}
                    className="text-on-surface-variant font-body-md text-body-md animate-[fadeIn_0.4s_ease]"
                  >
                    {IMAGE_LOADING_MESSAGES[imageMessageIndex]}
                  </p>
                </div>
                <div className="w-full flex flex-col items-center gap-2">
                  <div className="w-full max-w-[220px] h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-[width] duration-150 ease-out"
                      style={{ width: `${imagePercent}%` }}
                    />
                  </div>
                  <span className="font-label-sm text-label-sm text-primary tabular-nums">
                    {Math.round(imagePercent)}%
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-surface/20 backdrop-blur-2xl border border-white/10 rounded-3xl p-stack-md flex flex-col items-center text-center gap-3">
                <span className="material-symbols-outlined text-primary text-4xl">
                  image
                </span>
                <p className="text-on-surface-variant font-body-md text-body-md">
                  이 꿈의 분위기를 담은 이미지를 만들어볼까요?
                </p>
                <button
                  type="button"
                  onClick={handleGenerateImage}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-fixed font-label-md text-label-md font-bold active:scale-95 disabled:opacity-60 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined">
                    auto_awesome
                  </span>
                  분위기 이미지 생성하기
                </button>
                {imageError && (
                  <p className="text-error font-label-sm text-label-sm">
                    {imageError}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 감정 케어: 마음 치유 영상 */}
          {isNegative && video && (
            <div className="mt-stack-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="font-headline-md text-headline-md">
                  무의식의 안정을 위하여
                </h3>
                <span className="px-3 py-1 rounded-full bg-error-container/30 text-error font-label-sm text-label-sm">
                  {result.emotion_tone} 감지됨
                </span>
              </div>
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-surface/20 backdrop-blur-2xl border border-white/10 rounded-3xl p-stack-sm flex flex-col md:flex-row gap-gutter overflow-hidden group cursor-pointer hover:shadow-2xl transition-all"
              >
                <div className="relative w-full md:w-64 h-40 rounded-2xl overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    src={video.thumbnailUrl}
                    alt={video.title}
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="material-symbols-outlined text-white text-[48px] drop-shadow-lg">
                      play_circle
                    </span>
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-4">
                  <span className="font-label-sm text-label-sm text-secondary-fixed-dim mb-2">
                    추천 힐링 사운드
                  </span>
                  <h4 className="font-headline-md text-base text-on-surface mb-2 line-clamp-2">
                    {video.title}
                  </h4>
                  <p className="font-body-md text-body-md text-on-surface-variant opacity-80">
                    꿈자리가 사나웠나요? 마음을 다독여주는 사운드로 하루를
                    편안하게 시작해보세요.
                  </p>
                </div>
              </a>
            </div>
          )}

          {/* 전환 배너 */}
          <Link
            href="/report"
            className="mt-stack-lg block bg-gradient-to-br from-primary-container to-secondary-container rounded-3xl p-stack-md text-center relative overflow-hidden group"
          >
            <div className="relative z-10">
              <h3 className="font-headline-lg text-[28px] text-white mb-2">
                나만의 꿈 패턴을 발견하세요
              </h3>
              <p className="text-white/80 font-body-md text-body-md mb-6">
                지난 30일간의 꿈 데이터 통계를 확인해보세요.
              </p>
              <span className="inline-block bg-white text-on-primary-fixed px-stack-lg py-4 rounded-full font-label-md text-label-md font-bold transition-all group-hover:scale-105 shadow-xl">
                패턴 분석 보러 가기
              </span>
            </div>
          </Link>

          {/* 기록 계속하기 */}
          <div className="mt-stack-md text-center">
            <Link
              href="/"
              className="w-full py-4 rounded-2xl border border-white/10 text-on-surface-variant font-medium hover:bg-white/5 transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined">edit_note</span>
              기록 계속하기
            </Link>
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
