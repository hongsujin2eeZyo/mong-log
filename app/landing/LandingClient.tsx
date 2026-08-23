"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/Footer";

const TONE_CLASSES: Record<
  string,
  { badge: string; ring: string; text: string }
> = {
  primary: {
    badge: "bg-primary/10 text-primary",
    ring: "bg-primary-container",
    text: "text-on-primary-container",
  },
  secondary: {
    badge: "bg-secondary/10 text-secondary",
    ring: "bg-secondary-container",
    text: "text-on-secondary-container",
  },
  tertiary: {
    badge: "bg-tertiary/10 text-tertiary",
    ring: "bg-tertiary-container",
    text: "text-on-tertiary-container",
  },
  error: {
    badge: "bg-error/10 text-error",
    ring: "bg-error-container",
    text: "text-on-error-container",
  },
};

const PAIN_POINTS = [
  {
    icon: "psychology_alt",
    title: "꿈은 금방 잊혀져요",
    description:
      "깨고 나서 몇 시간만 지나도 흐릿해지는데, 막상 적으려면 어떻게 정리해야 할지 막막해요.",
  },
  {
    icon: "help_center",
    title: "해몽은 근거 없이 지어낸 느낌",
    description:
      "인터넷에 떠도는 꿈해몽은 출처도 없고, 다 비슷한 뻔한 말만 반복하는 것 같아요.",
  },
  {
    icon: "trending_up",
    title: "반복되는 꿈, 그냥 넘기게 돼요",
    description:
      "비슷한 꿈을 자꾸 꾸는 것 같은데, 기록이 흩어져 있어서 진짜 반복되는 건지 확인할 방법이 없어요.",
  },
];

const FEATURES = [
  {
    tone: "tertiary",
    icon: "auto_stories",
    title: "RAG 기반 AI 해석",
    description:
      "꿈 상징 사전을 먼저 검색하고, 그 근거를 바탕으로 전통 해몽과 심리학적 해석을 함께 들려드려요.",
  },
  {
    tone: "secondary",
    icon: "hub",
    title: "임베딩 클러스터링 패턴 분석",
    description:
      "쌓인 기록을 벡터로 묶어서, 반복되는 상징·감정·인물 패턴을 자동으로 발견해요.",
  },
  {
    tone: "primary",
    icon: "bar_chart",
    title: "월간 리포트 시각화",
    description:
      "텍스트 요약이 아니라 그래프와 네트워크로, 한 달간의 감정 흐름을 한눈에 보여드려요.",
  },
  {
    tone: "error",
    icon: "favorite",
    title: "AI 이미지 · 감정 케어",
    description:
      "꿈의 분위기를 이미지로 만들어보고, 불안한 꿈을 꾼 날엔 힐링 음악을 추천해드려요.",
  },
];

const SHOWCASE = [
  {
    light: "/landing/screenshot-record-light.jpg",
    dark: "/landing/screenshot-record-dark.jpg",
    label: "꿈 기록",
    description:
      "오늘 꾼 꿈을 편하게 텍스트로 적어보세요. 날짜는 자동으로 태그되고, 기상 시 느낀 기분과 기억의 선명도(1~5점), 등장인물·장소 태그까지 함께 남길 수 있어요. 로그인 없이도 첫 기록은 바로 체험할 수 있어요.",
    width: 1332,
    height: 896,
  },
  {
    light: "/landing/screenshot-interpret-light-v3.jpg",
    dark: "/landing/screenshot-interpret-dark-v3.jpg",
    label: "AI 해석",
    description:
      "꿈 상징 사전을 먼저 검색하고, 그 근거를 바탕으로 전통 해몽과 심리학적 해석을 함께 들려드려요.",
    width: 1288,
    height: 944,
  },
  {
    light: "/landing/screenshot-care-light.jpg",
    dark: "/landing/screenshot-care-dark.jpg",
    label: "이미지 · 감정 케어",
    description:
      "해석을 받은 뒤에는 그 꿈의 분위기를 담은 이미지를 AI로 직접 만들어볼 수 있어요. 감정 톤이 불안이나 악몽으로 분류되면, 마음을 편안하게 다독여줄 수면 유도 음악이나 힐링 영상도 자동으로 추천해드려요.",
    width: 1568,
    height: 643,
  },
  {
    light: "/landing/screenshot-patterns-light-v2.jpg",
    dark: "/landing/screenshot-patterns-dark-v2.jpg",
    label: "패턴 분석",
    description:
      "쌓인 꿈 기록을 임베딩으로 벡터화한 뒤, 비슷한 상황과 감정끼리 클러스터로 자동으로 묶어드려요. 각 클러스터의 대표 감정과 상징, 짧은 인사이트 문구까지 확인할 수 있고, 버튼 한 번만 누르면 바로 실행돼요.",
    width: 1568,
    height: 1280,
  },
  {
    light: "/landing/screenshot-report-light.jpg",
    dark: "/landing/screenshot-report-dark.jpg",
    label: "월간 리포트",
    description:
      "최근 한 달간 기록한 꿈 개수와 부정적 감정 꿈 횟수, 평균 기억 선명도를 통계로 보여주고, 감정 변화 추이 그래프와 자주 등장하는 인물의 관계 네트워크, 꿈 키워드 클러스터 분포까지 시각화해서 한눈에 정리해드려요.",
    width: 1288,
    height: 929,
  },
  {
    light: "/landing/screenshot-dictionary-light.jpg",
    dark: "/landing/screenshot-dictionary-dark.jpg",
    label: "꿈 사전",
    description:
      "이빨 빠지는 꿈, 추락하는 꿈처럼 사람들이 자주 궁금해하는 꿈들을 카테고리별로 모아뒀어요. 각 상징마다 전통 해몽과 심리학적 해석을 함께 볼 수 있고, 로그인 없이 검색만으로 바로 찾아볼 수 있어요.",
    width: 1428,
    height: 840,
  },
];

const TECH_BADGES = [
  "Claude API",
  "RAG 검색",
  "text-embedding-3-small",
  "ml-kmeans 클러스터링",
  "pgvector",
  "Next.js",
  "Supabase",
];

const STEPS = [
  {
    number: "1",
    tone: "primary",
    title: "기록",
    description: "아침에 일어나서 기억나는 꿈을 편안하게 적어보세요.",
  },
  {
    number: "2",
    tone: "tertiary",
    title: "해석",
    description: "AI가 근거를 갖춰 전통 해몽과 심리학적 해석을 들려줘요.",
  },
  {
    number: "3",
    tone: "secondary",
    title: "발견",
    description: "기록이 쌓일수록 반복되는 패턴과 감정을 발견하게 돼요.",
  },
];

const FAQS = [
  {
    q: "로그인을 꼭 해야 하나요?",
    a: "아니요. 첫 꿈 기록과 해석, 꿈 사전은 로그인 없이 바로 체험할 수 있어요. 꿈 목록·패턴 분석·월간 리포트처럼 기록이 쌓여야 의미 있는 기능만 로그인이 필요해요.",
  },
  {
    q: "AI가 지어낸 해석 아닌가요?",
    a: "꿈 상징 사전을 먼저 검색(RAG)해서 그 근거를 함께 인용하도록 만들었어요. 근거 없이 답을 지어내지 않도록 설계했습니다.",
  },
  {
    q: "제 꿈 기록은 안전한가요?",
    a: "본인 계정으로 기록한 꿈은 본인만 조회할 수 있도록 데이터베이스 접근 권한(RLS)이 걸려 있어요.",
  },
];

/** 화면에 스크롤로 들어올 때 아래에서 위로 살짝 떠오르며 나타나는 연출. */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${visible ? "opacity-100 blur-none translate-y-0" : "opacity-0 blur-md translate-y-12"} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const LIFT_CARD =
  "transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl";

/**
 * 가운데 카드만 온전히 보이고 좌우 카드는 살짝 작게 비치는 캐러셀.
 * 스크롤/스와이프로 카드 하나씩 스냅되며, 가운데에 걸린 카드를
 * IntersectionObserver(중앙 40% 영역)로 감지해 활성 카드로 표시한다.
 */
function ShowcaseCarousel({
  items,
  isLight,
}: {
  items: typeof SHOWCASE;
  isLight: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // 카드 너비가 모바일(85vw)과 데스크톱(640px)에서 컨테이너 대비 비율이 크게
  // 달라서, IntersectionObserver의 rootMargin/threshold 조합으로는 좁은
  // 화면에서 "가운데에 왔다"는 조건이 아예 충족되지 않는 문제가 있었다.
  // 대신 스크롤 위치를 기준으로 컨테이너 중앙에 가장 가까운 카드를 직접
  // 계산하면 화면 크기와 무관하게 항상 정확하게 동작한다.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    function updateActiveIndex() {
      if (!container) return;
      const containerCenter =
        container.getBoundingClientRect().left + container.clientWidth / 2;
      const cards = Array.from(
        container.querySelectorAll<HTMLElement>("[data-card-index]"),
      );
      let closestIndex = 0;
      let closestDistance = Infinity;
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const distance = Math.abs(rect.left + rect.width / 2 - containerCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = Number(card.getAttribute("data-card-index"));
        }
      });
      setActiveIndex(closestIndex);
    }

    let rafId: number | null = null;
    function handleScroll() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveIndex);
    }

    updateActiveIndex();
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  function scrollToIndex(index: number) {
    const container = containerRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(items.length - 1, index));
    container
      .querySelector<HTMLElement>(`[data-card-index="${clamped}"]`)
      ?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
  }

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-6 pb-4 -mx-4 md:mx-0"
      >
        <div
          aria-hidden
          className="shrink-0 w-[7.5vw] sm:w-[15vw] lg:w-[calc((100%-640px)/2)]"
        />
        {items.map((item, i) => {
          const isActive = i === activeIndex;
          return (
            <div
              key={item.label}
              data-card-index={i}
              className={`shrink-0 snap-center w-[85vw] sm:w-[70vw] lg:w-[640px] transition-all duration-500 ease-out ${
                isActive ? "scale-100 opacity-100" : "scale-90 opacity-40"
              }`}
            >
              <div
                className={`glass-card rounded-2xl overflow-hidden ${LIFT_CARD}`}
              >
                <div className="overflow-hidden">
                  <Image
                    src={isLight ? item.light : item.dark}
                    alt={item.label}
                    width={item.width}
                    height={item.height}
                    className="w-full h-auto"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-headline-md text-headline-md mb-2">
                    {item.label}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div
          aria-hidden
          className="shrink-0 w-[7.5vw] sm:w-[15vw] lg:w-[calc((100%-640px)/2)]"
        />
      </div>

      <button
        type="button"
        onClick={() => scrollToIndex(activeIndex - 1)}
        disabled={activeIndex === 0}
        aria-label="이전 화면"
        className="hidden md:flex absolute left-2 top-[38%] -translate-y-1/2 w-11 h-11 rounded-full bg-surface-container/80 backdrop-blur-xl border border-white/10 items-center justify-center hover:bg-surface-container hover:scale-110 transition-all disabled:opacity-0 disabled:pointer-events-none"
      >
        <span className="material-symbols-outlined">chevron_left</span>
      </button>
      <button
        type="button"
        onClick={() => scrollToIndex(activeIndex + 1)}
        disabled={activeIndex === items.length - 1}
        aria-label="다음 화면"
        className="hidden md:flex absolute right-2 top-[38%] -translate-y-1/2 w-11 h-11 rounded-full bg-surface-container/80 backdrop-blur-xl border border-white/10 items-center justify-center hover:bg-surface-container hover:scale-110 transition-all disabled:opacity-0 disabled:pointer-events-none"
      >
        <span className="material-symbols-outlined">chevron_right</span>
      </button>

      <div className="flex justify-center gap-2 mt-2">
        {items.map((item, i) => (
          <button
            key={item.label}
            type="button"
            onClick={() => scrollToIndex(i)}
            aria-label={`${item.label} 화면으로 이동`}
            className={`h-2 rounded-full transition-all ${
              i === activeIndex
                ? "w-6 bg-primary"
                : "w-2 bg-on-surface-variant/25 hover:bg-on-surface-variant/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function LandingClient() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const isLight = theme === "light";

  return (
    <div
      className={`${isLight ? "landing-light-theme" : "landing-dark-theme"} bg-surface text-on-surface font-body-md min-h-screen overflow-x-hidden relative transition-colors duration-300`}
    >
      <div className="ambient-glow absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-primary -z-10 animate-pulse" />
      <div className="ambient-glow absolute top-[30%] right-[-200px] w-[600px] h-[600px] bg-tertiary-container -z-10 animate-pulse" />
      <div className="ambient-glow absolute bottom-[10%] left-[-100px] w-[400px] h-[400px] bg-secondary-container -z-10 animate-pulse" />

      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-surface/60 backdrop-blur-xl border-b border-white/20 shadow-[0_8px_30px_rgba(139,92,246,0.1)]">
        <div className="flex justify-between items-center px-4 md:px-margin-desktop max-w-[1200px] mx-auto h-20">
          <span className="font-headline-lg text-headline-md font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-tertiary-container animate-gradient-text whitespace-nowrap">
            MongLog
          </span>
          <div className="hidden md:flex gap-8">
            <a
              href="#features"
              className="text-on-surface-variant/80 hover:text-primary transition-all duration-300 font-label-md text-label-md whitespace-nowrap"
            >
              기능
            </a>
            <a
              href="#showcase"
              className="text-on-surface-variant/80 hover:text-primary transition-all duration-300 font-label-md text-label-md whitespace-nowrap"
            >
              실제 화면
            </a>
            <a
              href="#faq"
              className="text-on-surface-variant/80 hover:text-primary transition-all duration-300 font-label-md text-label-md whitespace-nowrap"
            >
              FAQ
            </a>
          </div>
          <div className="flex gap-2 md:gap-4 items-center">
            <button
              type="button"
              onClick={() => setTheme(isLight ? "dark" : "light")}
              aria-label="라이트/다크 모드 전환"
              className="p-2 rounded-full hover:bg-primary/10 transition-all duration-300 text-on-surface-variant active:scale-90 hover:rotate-45"
            >
              <span className="material-symbols-outlined">
                {isLight ? "dark_mode" : "light_mode"}
              </span>
            </button>
            <Link
              href="/login"
              className="hidden md:block font-label-md text-label-md text-primary"
            >
              로그인
            </Link>
            <Link
              href="/"
              className="shimmer-border bg-gradient-to-r from-primary to-primary-container text-white px-6 py-2 rounded-full font-label-md text-label-md hover:shadow-lg hover:shadow-primary/40 hover:scale-105 transition-all duration-300 active:scale-95"
            >
              무료 체험
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-stack-lg">
        {/* 1. 히어로 */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop relative z-10 flex flex-col items-center text-center mt-12 mb-24">
          <div className="inline-block mb-6 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-md animate-pulse">
            <span className="font-label-md text-label-md text-primary">
              로그인 없이 1회 무료 체험
            </span>
          </div>
          <h1 className="font-display-lg text-display-lg mb-4 max-w-3xl mx-auto text-on-surface">
            꿈을 기록하는 모두를 위한, <br className="hidden md:block" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-tertiary to-secondary animate-gradient-text">
              근거 있는 AI 꿈 해몽
            </span>
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto mb-10">
            몽로그는 꿈 상징 사전을 검색한 근거로 전통 해몽과 심리학적 해석을
            함께 들려주고, <br />
            쌓여가는 기록에서 반복되는 무의식의 패턴을 발견해주는 AI 꿈
            일기입니다.
          </p>
          <Link
            href="/"
            className="shimmer-border bg-gradient-to-r from-primary to-tertiary text-white px-10 py-4 rounded-full font-bold text-headline-md shadow-[0_0_40px_rgba(107,56,212,0.4)] hover:scale-110 hover:shadow-[0_0_60px_rgba(107,56,212,0.6)] transition-all duration-300 active:scale-95"
          >
            무료로 꿈 기록해보기
          </Link>

          <Reveal delay={200} className="w-full">
            <div className="glass-card glow-effect mt-16 w-full max-w-4xl mx-auto relative rounded-3xl overflow-hidden p-2 floating">
              <Image
                src={
                  isLight
                    ? "/landing/screenshot-interpret-light-v3.jpg"
                    : "/landing/screenshot-interpret-dark-v3.jpg"
                }
                alt="몽로그의 꿈 해석 결과 화면"
                width={1288}
                height={944}
                priority
                className="w-full h-auto rounded-2xl"
              />
            </div>
          </Reveal>
        </section>

        {/* 2. 문제/공감 */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop py-stack-lg relative z-10">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-headline-lg text-headline-lg mb-4">
                이런 적 없으신가요?
              </h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {PAIN_POINTS.map((point, i) => (
              <Reveal key={point.title} delay={i * 120}>
                <div
                  className={`glass-card rounded-2xl p-8 text-center flex flex-col items-center h-full ${LIFT_CARD}`}
                >
                  <span className="material-symbols-outlined text-error text-4xl mb-4">
                    {point.icon}
                  </span>
                  <h3 className="font-headline-md text-headline-md mb-2">
                    {point.title}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {point.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 3. 솔루션/기능 소개 */}
        <section
          id="features"
          className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop py-stack-lg relative z-10"
        >
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-headline-lg text-headline-lg mb-4">
                몽로그는 이렇게 해결해요
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                4가지 핵심 기능으로 꿈 기록을 의미 있는 데이터로 바꿔드려요.
              </p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature, i) => {
              const tone = TONE_CLASSES[feature.tone];
              return (
                <Reveal key={feature.title} delay={i * 120}>
                  <div
                    className={`glass-card glow-effect rounded-2xl p-6 flex flex-col items-center text-center h-full group ${LIFT_CARD}`}
                  >
                    <div
                      className={`w-14 h-14 rounded-full ${tone.ring} flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}
                    >
                      <span
                        className={`material-symbols-outlined ${tone.text}`}
                      >
                        {feature.icon}
                      </span>
                    </div>
                    <h3 className="font-headline-md text-base font-bold mb-2">
                      {feature.title}
                    </h3>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">
                      {feature.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* 실제 화면 쇼케이스 */}
        <section
          id="showcase"
          className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop py-stack-lg relative z-10"
        >
          <Reveal>
            <div className="text-center mb-10">
              <h2 className="font-headline-lg text-headline-lg mb-4">
                실제 화면으로 둘러보기
              </h2>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <ShowcaseCarousel items={SHOWCASE} isLight={isLight} />
          </Reveal>
        </section>

        {/* 4. 기술 신뢰 (Social Proof 대체) */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop py-stack-lg relative z-10">
          <Reveal>
            <div className="glass-card rounded-3xl p-8 text-center overflow-hidden">
              <p className="font-label-md text-label-md text-on-surface-variant mb-6">
                이런 기술로 만들었어요
              </p>
              <div className="relative overflow-hidden">
                <div className="flex gap-3 w-max animate-marquee">
                  {[...TECH_BADGES, ...TECH_BADGES].map((badge, i) => (
                    <span
                      key={`${badge}-${i}`}
                      className="shrink-0 px-4 py-2 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm hover:bg-primary hover:text-white transition-colors duration-300"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* 5. 작동 방식 */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop py-stack-lg relative z-10">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-headline-lg text-headline-lg mb-4">
                어떻게 작동하나요?
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                간단한 3단계예요.
              </p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {STEPS.map((step, i) => {
              const tone = TONE_CLASSES[step.tone];
              return (
                <Reveal key={step.number} delay={i * 150}>
                  <div
                    className={`glass-card glow-effect rounded-2xl p-8 flex flex-col items-center text-center relative z-10 h-full ${LIFT_CARD}`}
                  >
                    <div
                      className={`w-16 h-16 rounded-full ${tone.ring} flex items-center justify-center mb-6 ${i === 0 ? "floating" : i === 1 ? "floating-delayed" : "floating"}`}
                    >
                      <span
                        className={`font-headline-md text-headline-md ${tone.text}`}
                      >
                        {step.number}
                      </span>
                    </div>
                    <h3 className="font-headline-md text-headline-md mb-3">
                      {step.title}
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* 6. 가격 정책 */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop py-stack-lg relative z-10">
          <Reveal>
            <div className="glass-card rounded-3xl p-8 md:p-12 text-center">
              <span className="material-symbols-outlined text-primary text-4xl mb-4 inline-block floating">
                redeem
              </span>
              <h2 className="font-headline-lg text-headline-lg mb-2">
                완전 무료예요
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                별도 요금제 없이 모든 기능을 무료로 이용할 수 있어요. (하루
                해석/분석 횟수에 약간의 제한만 있어요.)
              </p>
            </div>
          </Reveal>
        </section>

        {/* 7. FAQ */}
        <section
          id="faq"
          className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop py-stack-lg relative z-10"
        >
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-headline-lg text-headline-lg mb-4">
                자주 묻는 질문
              </h2>
            </div>
          </Reveal>
          <div className="max-w-2xl mx-auto space-y-4">
            {FAQS.map((item, i) => (
              <Reveal key={item.q} delay={i * 100}>
                <div className="glass-card rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]">
                  <h3 className="font-headline-md text-base font-bold mb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      help
                    </span>
                    {item.q}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {item.a}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 8. 최종 CTA */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-margin-desktop py-stack-lg relative z-10">
          <Reveal>
            <div className="glass-card glow-effect rounded-[40px] p-12 md:p-20 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[360px]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-tertiary/10 to-secondary/20 z-0" />
              <div className="absolute top-10 left-10 w-24 h-24 bg-primary/30 rounded-full blur-2xl floating" />
              <div className="absolute bottom-10 right-10 w-32 h-32 bg-secondary/30 rounded-full blur-2xl floating-delayed" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-tertiary/20 rounded-full blur-2xl floating-delayed" />
              <h2 className="font-display-lg text-display-lg mb-4 relative z-10 max-w-3xl bg-clip-text text-transparent bg-gradient-to-r from-primary via-tertiary to-secondary animate-gradient-text">
                당신의 밤을 지혜로 바꾸세요
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant mb-8 relative z-10 max-w-2xl mx-auto">
                단순한 꿈 기록을 넘어, 내면의 소리에 귀 기울이는 여정을 몽로그와
                함께 시작해보세요.
              </p>
              <Link
                href="/"
                className="shimmer-border bg-primary text-white px-12 py-4 rounded-full font-bold text-headline-md shadow-lg shadow-primary/30 hover:scale-110 transition-all duration-300 relative z-10 active:scale-95"
              >
                지금 무료로 시작하기
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      {/* 9. 푸터 */}
      <Footer />
    </div>
  );
}
