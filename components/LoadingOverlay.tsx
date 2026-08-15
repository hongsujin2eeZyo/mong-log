"use client";

import { useEffect, useState } from "react";

interface LoadingOverlayProps {
  title: string;
  messages: string[];
}

export function LoadingOverlay({ title, messages }: LoadingOverlayProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-surface/80 backdrop-blur-md">
      <div className="flex flex-col items-center gap-6 px-6 text-center max-w-sm">
        <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
          <div className="absolute inset-0 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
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
      </div>
    </div>
  );
}
