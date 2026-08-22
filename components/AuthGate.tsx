"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { signInWithGoogle } from "@/lib/auth-client";
import { GoogleIcon } from "@/components/GoogleIcon";

export function AuthGate({
  feature,
  children,
}: {
  feature: string;
  children?: ReactNode;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleLogin() {
    setLoading(true);
    setError(null);
    const { error: oauthError } = await signInWithGoogle();
    if (oauthError) {
      setError("로그인에 실패했어요. 잠시 후 다시 시도해주세요.");
      setLoading(false);
    }
    // 성공하면 구글 인증 페이지로 리디렉션되므로 별도 상태 정리가 필요 없다.
  }

  return (
    <div className="relative min-h-[420px]">
      {children && (
        <div
          aria-hidden
          className="pointer-events-none select-none blur-[4px] opacity-70"
        >
          {children}
        </div>
      )}
      <div
        className={
          children
            ? "absolute inset-0 flex items-start justify-center pt-12 px-4"
            : "flex justify-center px-4"
        }
      >
        <div className="relative w-full max-w-sm">
          <div className="absolute -inset-6 bg-gradient-to-br from-primary/20 via-secondary/10 to-transparent blur-2xl rounded-full -z-10" />
          <div className="p-8 rounded-3xl bg-surface-container-low/60 backdrop-blur-2xl border border-white/10 shadow-2xl flex flex-col items-center text-center gap-5">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_4px_20px_rgba(192,193,255,0.35)]">
              <span className="material-symbols-outlined text-on-primary text-2xl">
                lock
              </span>
            </div>
            <div>
              <h2 className="font-headline-md text-headline-md mb-2">
                로그인이 필요해요
              </h2>
              <p className="text-on-surface-variant font-body-md text-body-md">
                {feature}은(는) 로그인 후 이용할 수 있어요. 꿈 기록과 해석, 꿈
                사전은 로그인 없이도 계속 체험하실 수 있습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-3.5 rounded-full bg-white text-gray-700 font-bold shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all active:scale-95 active:translate-y-0 disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-md"
            >
              <GoogleIcon />
              {loading ? "이동하는 중..." : "1초 만에 구글로 로그인하기"}
            </button>
            {error && (
              <p className="text-error font-label-sm text-label-sm -mt-2">
                {error}
              </p>
            )}
            <Link
              href="/login"
              className="font-label-sm text-label-sm text-on-surface-variant/60 hover:text-primary transition-colors"
            >
              다른 방법으로 로그인 / 회원가입
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
