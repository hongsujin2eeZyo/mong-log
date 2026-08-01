"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

/**
 * 소셜 로그인(OAuth) 리다이렉트 목적지.
 * supabase-js는 detectSessionInUrl 옵션(기본 true)으로 이 페이지가 로드되는 시점에
 * URL의 인가 코드를 자동으로 세션과 교환하므로, 여기서는 세션이 잡힐 때까지 기다렸다가
 * 홈으로 이동시키기만 하면 된다.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      for (let i = 0; i < 20; i++) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (cancelled) return;
        if (session) {
          router.replace("/");
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      if (!cancelled) {
        setError("로그인 처리에 실패했습니다. 다시 시도해주세요.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-surface text-on-surface text-center px-4">
      {error ? (
        <>
          <p className="text-error font-body-md text-body-md">{error}</p>
          <a
            href="/login"
            className="px-6 py-3 rounded-full bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-fixed font-label-md text-label-md font-bold"
          >
            로그인으로 돌아가기
          </a>
        </>
      ) : (
        <p className="text-on-surface-variant font-label-md text-label-md">
          로그인 처리 중...
        </p>
      )}
    </div>
  );
}
