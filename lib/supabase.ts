import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** RLS 컨텍스트 없이 익명(anon) 권한으로만 접근하는 기본 클라이언트. */
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

/** 요청의 Authorization: Bearer 헤더에서 액세스 토큰을 추출한다. */
export function getAccessToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
}

/**
 * 특정 사용자의 액세스 토큰으로 인증된 Supabase 클라이언트를 만든다.
 * PostgREST가 이 토큰을 검증해 auth.uid()를 그 사용자로 해석하므로,
 * RLS 정책("본인 기록만 조회/생성 가능")을 그대로 둔 채 요청자 본인 권한으로 조회/삽입할 수 있다.
 * 익명 인증(supabase.auth.signInAnonymously())으로 얻은 토큰도 동일하게 동작한다.
 */
export function createUserScopedClient(accessToken: string): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${accessToken}` } } },
  );
}

/**
 * 요청에 액세스 토큰이 있으면 그 사용자 권한으로 스코핑된 클라이언트를,
 * 없으면 익명 권한만 갖는 기본 클라이언트를 반환한다.
 */
export function getScopedSupabase(request: Request): SupabaseClient {
  const token = getAccessToken(request);
  return token ? createUserScopedClient(token) : supabase;
}
