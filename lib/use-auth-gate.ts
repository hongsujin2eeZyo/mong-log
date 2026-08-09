"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type AuthGateStatus = "checking" | "authed" | "guest";

/**
 * 익명 세션은 통과시키지 않고, 실제 계정(이메일/비밀번호 또는 OAuth)으로
 * 로그인된 경우에만 "authed"를 반환한다. 꿈 목록/패턴 분석/월간 리포트처럼
 * 회원가입을 유도하고 싶은 기능에서 사용한다.
 */
export function useAuthGate(): {
  status: AuthGateStatus;
  session: Session | null;
} {
  const [status, setStatus] = useState<AuthGateStatus>("checking");
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    function apply(nextSession: Session | null) {
      setSession(nextSession);
      setStatus(
        nextSession && !nextSession.user.is_anonymous ? "authed" : "guest",
      );
    }

    supabase.auth.getSession().then(({ data }) => apply(data.session));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      apply(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { status, session };
}
