"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import {
  DICTIONARY_CATEGORIES,
  getDictionaryMeta,
  getDictionaryTheme,
} from "@/lib/dictionary-meta";

interface SymbolEntry {
  symbol: string;
  traditional_meaning: string;
  psychological_meaning: string;
}

const ALL_CATEGORY = "전체";

export default function DictionaryPage() {
  const [entries, setEntries] = useState<SymbolEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(ALL_CATEGORY);
  const [selected, setSelected] = useState<SymbolEntry | null>(null);

  useEffect(() => {
    let cancelled = false;

    supabase
      .from("symbol_dictionary")
      .select("symbol, traditional_meaning, psychological_meaning")
      .order("symbol", { ascending: true })
      .then(({ data, error: fetchError }) => {
        if (cancelled) return;
        if (fetchError) {
          setError("꿈 사전을 불러오는 중 오류가 발생했습니다.");
          return;
        }
        setEntries(data ?? []);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!entries) return [];
    const q = query.trim().toLowerCase();

    return entries.filter((entry) => {
      const meta = getDictionaryMeta(entry.symbol);
      const matchesCategory = category === ALL_CATEGORY || meta.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      const haystack =
        `${entry.symbol} ${entry.traditional_meaning} ${entry.psychological_meaning}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [entries, query, category]);

  return (
    <div className="font-body-md text-body-md min-h-screen flex flex-col items-center selection:bg-primary/30">
      <Header />

      <main className="relative z-10 max-w-[1200px] w-full mx-auto px-4 md:px-margin-desktop pt-stack-lg pb-stack-lg flex-grow">
        {/* Search & Hero */}
        <div className="text-center mb-stack-lg max-w-2xl mx-auto">
          <h1 className="font-display-lg text-[40px] leading-[1.2] tracking-[-0.02em] font-bold mb-4 text-on-surface">
            무의식의 언어, <span className="text-primary">꿈 사전</span>
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-8">
            당신의 밤이 보낸 신호를 해석해보세요. 전통 해몽과 심리학적 해석을 함께
            찾을 수 있습니다.
          </p>
          <div className="relative group bg-surface/20 backdrop-blur-xl border border-white/10 rounded-full shadow-[0_0_20px_rgba(192,193,255,0.2)]">
            <input
              className="w-full rounded-full pl-8 pr-16 py-4 focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-on-surface-variant/50 text-on-surface bg-transparent"
              placeholder="어떤 꿈을 꾸셨나요? (예: 이빨, 추락, 불)"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 bg-primary text-on-primary rounded-full">
              <span className="material-symbols-outlined text-[20px] leading-none">
                search
              </span>
            </span>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap justify-center gap-3 mb-stack-md">
          {[ALL_CATEGORY, ...DICTIONARY_CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={
                category === c
                  ? "px-6 py-2 rounded-full text-primary font-bold bg-primary/20 backdrop-blur-xl border border-primary/30 shadow-[0_0_15px_rgba(192,193,255,0.4)]"
                  : "px-6 py-2 rounded-full text-on-surface-variant hover:text-primary bg-surface/20 backdrop-blur-xl border border-white/10 transition-colors"
              }
            >
              {c}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-6 rounded-2xl bg-error-container/10 border border-error/20 text-error text-center">
            {error}
          </div>
        )}

        {!error && !entries && (
          <p className="text-center text-on-surface-variant/70 py-stack-lg">
            불러오는 중...
          </p>
        )}

        {entries && filtered.length === 0 && (
          <p className="text-center text-on-surface-variant/70 py-stack-lg">
            검색 결과가 없어요. 다른 키워드로 찾아보세요.
          </p>
        )}

        {/* Bento Grid of Dream Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((entry, i) => {
            const meta = getDictionaryMeta(entry.symbol);
            const theme = getDictionaryTheme(i);
            return (
              <div
                key={entry.symbol}
                onClick={() => setSelected(entry)}
                className="rounded-xl p-6 cursor-pointer group flex flex-col h-full bg-surface/20 backdrop-blur-xl border border-white/10 transition-all duration-300 hover:bg-surface-variant/20 hover:border-primary/30 hover:-translate-y-1 hover:shadow-[0_8px_32px_0_rgba(192,193,255,0.1)]"
              >
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                  <div
                    className={`w-12 h-12 rounded-lg ${theme.chip} flex items-center justify-center ${theme.icon} shadow-[0_0_15px_rgba(192,193,255,0.3)]`}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {meta.icon}
                    </span>
                  </div>
                  {meta.caution && (
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-error animate-pulse" />
                      <span className="text-[10px] text-error font-bold">
                        주의 깊은 해석 필요
                      </span>
                    </div>
                  )}
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface mb-2">
                  {entry.symbol}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant line-clamp-3 mb-6">
                  {entry.psychological_meaning}
                </p>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex gap-2 flex-wrap">
                    {meta.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`text-[12px] px-2 py-0.5 rounded ${theme.tag}`}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* AI Recommendation Section */}
        <div className="mt-stack-lg p-8 rounded-2xl bg-surface/20 backdrop-blur-xl border border-white/10 shimmer-border">
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="w-full md:w-1/3 aspect-video rounded-xl overflow-hidden shadow-2xl bg-gradient-to-br from-primary-container/40 to-secondary-container/40 flex items-center justify-center">
              <span
                className="material-symbols-outlined text-primary text-6xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                auto_awesome
              </span>
            </div>
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 text-tertiary mb-3">
                <span className="material-symbols-outlined text-sm">
                  auto_awesome
                </span>
                <span className="font-label-md text-label-md">맞춤형 꿈 분석</span>
              </div>
              <h2 className="font-headline-lg text-headline-lg mb-4">
                단순한 사전 그 이상을 경험하세요
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mb-6 leading-relaxed">
                몽로그의 AI는 이 사전의 상징 정보를 근거로, 오늘 당신이 꾼 꿈을
                직접 해석해드립니다. 지금 바로 어젯밤의 꿈을 기록해보세요.
              </p>
              <Link
                href="/"
                className="inline-block bg-gradient-to-r from-primary to-secondary text-on-primary px-8 py-3 rounded-full font-bold hover:shadow-[0_0_20px_rgba(192,193,255,0.4)] transition-all"
              >
                AI에게 꿈 해석 요청하기
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Modal for detailed interpretation */}
      {selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-surface/80 backdrop-blur-md"
            onClick={() => setSelected(null)}
          />
          <div className="relative w-full max-w-2xl rounded-3xl p-8 md:p-12 shadow-2xl overflow-y-auto max-h-[90vh] bg-surface-container-high/95 backdrop-blur-xl border border-white/10">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute top-6 right-6 text-on-surface-variant hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center text-primary shadow-[0_0_15px_rgba(192,193,255,0.3)]">
                <span
                  className="material-symbols-outlined text-4xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {getDictionaryMeta(selected.symbol).icon}
                </span>
              </div>
              <div>
                <h2 className="font-display-lg text-headline-lg text-on-surface">
                  {selected.symbol}
                </h2>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {getDictionaryMeta(selected.symbol).tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[12px] text-on-surface-variant bg-white/10 px-2 py-0.5 rounded"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <section className="p-4 bg-primary/5 border-l-4 border-primary rounded-r-lg">
                <h4 className="font-label-md text-primary mb-1">전통 해몽</h4>
                <p className="font-body-lg text-on-surface leading-relaxed">
                  {selected.traditional_meaning}
                </p>
              </section>
              <section>
                <h4 className="font-headline-md text-on-surface mb-3">
                  심리학적 해석
                </h4>
                <p className="font-body-md text-on-surface-variant leading-relaxed text-justify">
                  {selected.psychological_meaning}
                </p>
              </section>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <BottomNav />
    </div>
  );
}
