import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

/**
 * 브라우저에서 호출한다. 세션이 없는 첫 방문자에게는
 * Supabase 익명 인증(signInAnonymously)으로 실제 user_id를 발급해,
 * 로그인 없이도 "본인 기록" RLS 정책을 통과해 꿈을 저장/조회할 수 있게 한다.
 * (Supabase 대시보드에서 Anonymous Sign-Ins가 활성화되어 있어야 한다.)
 *
 * 반환된 session.access_token을 API 요청의 Authorization: Bearer 헤더에 담아 보내면
 * 서버는 getScopedSupabase(request)로 그 사용자 권한으로 스코핑된 클라이언트를 사용한다.
 */
export async function ensureAnonymousSession(): Promise<Session> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) return session;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) {
    throw new Error(`익명 인증 실패: ${error.message}`);
  }
  if (!data.session) {
    throw new Error("익명 인증에 성공했지만 세션을 받지 못했습니다.");
  }

  return data.session;
}

/**
 * 구글 OAuth로 로그인한다. 익명 세션(로그인 없이 체험 중)이 있으면 새 계정을
 * 만드는 대신 그 익명 계정에 구글 계정을 연결해서, 지금까지 기록한 꿈이
 * user_id 그대로 유지되게 한다.
 */
export async function signInWithGoogle(): Promise<{ error: string | null }> {
  const redirectTo = `${window.location.origin}/auth/callback`;

  const {
    data: { session: currentSession },
  } = await supabase.auth.getSession();

  if (currentSession?.user.is_anonymous) {
    const { error } = await supabase.auth.linkIdentity({
      provider: "google",
      options: { redirectTo },
    });
    return { error: error?.message ?? null };
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  return { error: error?.message ?? null };
}
