"use client";

import { useEffect, useState } from "react";

interface LoadingOverlayProps {
  title: string;
  messages: string[];
  /** 평균적으로 이 정도 걸릴 거라 예상되는 시간(ms). 실제 진행률이 아니라
   *  이 값을 기준으로 그럴듯하게 차오르는 진행바를 보여주는 데 쓰인다. */
  estimatedDurationMs?: number;
}

export function LoadingOverlay({
  title,
  messages,
  estimatedDurationMs = 10000,
}: LoadingOverlayProps) {
  const [index, setIndex] = useState(0);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [messages.length]);

  useEffect(() => {
    // 실제 응답이 언제 올지는 알 수 없으므로, 예상 소요시간을 기준으로
    // 처음엔 빠르게, 95%에 가까워질수록 천천히 차오르는 곡선으로 흉내낸다.
    // 응답이 예상보다 늦어져도 100%처럼 보여서 사용자를 속이지 않도록 95%에서 멈춘다.
    const tau = estimatedDurationMs / 3;
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const next = 95 * (1 - Math.exp(-elapsed / tau));
      setPercent(Math.min(95, next));
    }, 100);
    return () => clearInterval(interval);
  }, [estimatedDurationMs]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-surface/80 backdrop-blur-md">
      <div className="flex flex-col items-center gap-6 px-6 text-center max-w-sm">
        <div className="relative w-20 h-10 flex items-center justify-center shrink-0">
          <span
            className="material-symbols-outlined text-primary text-4xl animate-pulse"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            auto_awesome
          </span>
        </div>
        <div>
          <p className="font-headline-md text-headline-md text-on-surface mb-2">
            {title}
          </p>
          <p
            key={index}
            className="font-body-md text-body-md text-on-surface-variant animate-[fadeIn_0.4s_ease]"
          >
            {messages[index]}
          </p>
        </div>
        <div className="w-full flex flex-col items-center gap-3">
          <div className="w-full max-w-[220px] h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-[width] duration-150 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="font-label-sm text-label-sm text-primary tabular-nums">
            {Math.round(percent)}%
          </span>
        </div>
      </div>
    </div>
  );
}
