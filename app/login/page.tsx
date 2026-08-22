"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ensureAnonymousSession, signInWithGoogle } from "@/lib/auth-client";
import { GoogleIcon } from "@/components/GoogleIcon";

type Mode = "login" | "signup";

const REMEMBERED_EMAIL_KEY = "mong-log:remembered-email";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "Invalid login credentials": "이메일 또는 비밀번호가 올바르지 않습니다.",
  "Email not confirmed": "이메일 인증이 완료되지 않았습니다. 메일함을 확인해주세요.",
  "User already registered": "이미 가입된 이메일입니다.",
  "Password should be at least 6 characters":
    "비밀번호는 6자 이상이어야 합니다.",
  "Anonymous sign-ins are disabled":
    "일시적으로 로그인할 수 없습니다. 잠시 후 다시 시도해주세요.",
  "email rate limit exceeded":
    "이메일 발송 한도를 초과했습니다. 잠시 후 다시 시도해주세요.",
};

function translateAuthError(message: string): string {
  return AUTH_ERROR_MESSAGES[message] ?? message;
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // 이전에 "로그인 상태 유지"를 체크하고 로그인한 적이 있으면 이메일을 기억해뒀다가 미리 채워준다.
  useEffect(() => {
    const rememberedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY);
    if (rememberedEmail) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage는 브라우저 전용이라 마운트 후에만 읽을 수 있다
      setEmail(rememberedEmail);
    }
  }, []);

  // 이미 실제 계정으로 로그인된 상태에서 이 페이지에 접근하면, 회원가입 폼을 통해
  // 실수로 자신의 계정 이메일/비밀번호를 덮어쓸 수 있으므로 홈으로 돌려보낸다.
  useEffect(() => {
    let cancelled = false;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!cancelled && session && !session.user.is_anonymous) {
        router.replace("/");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;

        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }

        router.push("/");
      } else {
        // ensureAnonymousSession()은 이미 세션이 있으면(익명이든 실계정이든) 그대로 반환하므로,
        // 다른 탭 등에서 이미 실제 계정으로 로그인된 상태라면 여기서 updateUser를 호출했을 때
        // 그 계정의 이메일/비밀번호를 덮어써버릴 수 있다. 회원가입 진행 전에 다시 한번 확인한다.
        const {
          data: { session: existingSession },
        } = await supabase.auth.getSession();
        if (existingSession && !existingSession.user.is_anonymous) {
          throw new Error("이미 로그인되어 있어요. 로그아웃 후 다시 시도해주세요.");
        }

        // 회원가입: 기존 익명 세션을 실제 계정으로 전환해 그동안 기록한 꿈을 그대로 유지한다.
        await ensureAnonymousSession();
        const { data, error: updateError } = await supabase.auth.updateUser(
          { email, password, data: { username } },
          { emailRedirectTo: `${window.location.origin}/auth/callback` },
        );
        if (updateError) throw updateError;

        if (!data.user?.email_confirmed_at) {
          setMessage("확인 이메일을 보냈어요. 메일함을 확인해주세요.");
        } else {
          router.push("/");
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? translateAuthError(err.message)
          : "문제가 발생했습니다.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleModeChange(nextMode: Mode) {
    setMode(nextMode);
    setUsername("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setError(null);
    setMessage(null);
  }

  async function handleGoogleLogin() {
    setError(null);
    const { error } = await signInWithGoogle();
    if (error) setError(translateAuthError(error));
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-gutter bg-surface text-on-surface font-body-md">
      <main className="w-full max-w-[440px]">
        <header className="text-center mb-stack-lg">
          <div className="inline-flex items-center justify-center p-4 rounded-full bg-primary-container/10 mb-4">
            <span
              className="material-symbols-outlined text-primary text-4xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              auto_awesome
            </span>
          </div>
          <h1 className="font-display-lg text-display-lg mb-2">
            <Link
              href="/"
              className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent hover:opacity-80 transition-opacity active:scale-95 inline-block"
            >
              MongLog
            </Link>
          </h1>
          <p className="font-body-md text-on-surface-variant max-w-[300px] mx-auto">
            당신의 무의식 속으로 들어가 꿈의 풍경을 탐험해보세요.
          </p>
        </header>

        <div className="p-8 rounded-2xl shadow-2xl bg-surface-container-low/30 backdrop-blur-2xl border border-white/10">
          <div className="flex items-center justify-between mb-8 p-1 bg-surface-container-lowest/50 rounded-full border border-white/5">
            <button
              type="button"
              onClick={() => handleModeChange("login")}
              className={`flex-1 py-2 font-label-md text-label-md rounded-full transition-all ${
                mode === "login"
                  ? "bg-secondary-container/30 text-on-secondary-container"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("signup")}
              className={`flex-1 py-2 font-label-md text-label-md rounded-full transition-all ${
                mode === "signup"
                  ? "bg-secondary-container/30 text-on-secondary-container"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              회원가입
            </button>
          </div>

          <form className="space-y-stack-sm" onSubmit={handleSubmit}>
            {mode === "signup" && (
              <div className="space-y-1">
                <label
                  className="font-label-sm text-label-sm text-on-surface-variant block ml-1 uppercase tracking-widest"
                  htmlFor="username"
                >
                  이름
                </label>
                <div className="relative group border-b border-white/10 transition-colors focus-within:border-tertiary">
                  <input
                    id="username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="몽로그에서 사용할 이름"
                    className="w-full border-none focus:ring-0 py-3 text-on-surface font-body-md placeholder:text-on-surface-variant/30 bg-white/5"
                  />
                  <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant/40 group-focus-within:text-tertiary transition-colors">
                    badge
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label
                className="font-label-sm text-label-sm text-on-surface-variant block ml-1 uppercase tracking-widest"
                htmlFor="email"
              >
                이메일 주소
              </label>
              <div className="relative group border-b border-white/10 transition-colors focus-within:border-tertiary">
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dreamer@ether.com"
                  className="w-full border-none focus:ring-0 py-3 text-on-surface font-body-md placeholder:text-on-surface-variant/30 bg-white/5"
                />
                <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant/40 group-focus-within:text-tertiary transition-colors">
                  alternate_email
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <label
                className="font-label-sm text-label-sm text-on-surface-variant block ml-1 uppercase tracking-widest"
                htmlFor="password"
              >
                비밀번호
              </label>
              <div className="relative group border-b border-white/10 transition-colors focus-within:border-tertiary">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border-none focus:ring-0 py-3 text-on-surface font-body-md placeholder:text-on-surface-variant/30 bg-white/5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant/40 hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? "visibility" : "visibility_off"}
                  </span>
                </button>
              </div>
            </div>

            {mode === "login" && (
              <div className="flex items-center py-2">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-transparent text-primary focus:ring-primary focus:ring-offset-0"
                  />
                  <span className="font-label-sm text-label-sm text-on-surface-variant group-hover:text-on-surface">
                    로그인 상태 유지
                  </span>
                </label>
              </div>
            )}

            {error && (
              <p className="text-error font-label-sm text-label-sm">{error}</p>
            )}
            {message && (
              <p className="text-primary font-label-sm text-label-sm">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="glow-button w-full py-4 rounded-xl bg-gradient-to-r from-primary-container to-secondary-container text-on-primary font-label-md text-label-md active:scale-95 disabled:opacity-60"
            >
              {loading
                ? "처리 중..."
                : mode === "login"
                  ? "의식의 문 열기"
                  : "꿈의 일기장 만들기"}
            </button>
          </form>

          {mode === "login" && (
            <>
              <div className="relative my-8 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/5" />
                </div>
                <span className="relative bg-surface-container px-4 font-label-sm text-label-sm text-on-surface-variant/60 uppercase tracking-widest">
                  또는 SNS 계정으로 연결
                </span>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-all active:scale-95"
              >
                <GoogleIcon />
                <span className="font-label-sm text-label-sm text-on-surface">
                  Google
                </span>
              </button>
            </>
          )}
        </div>

        <footer className="mt-8 text-center">
          <p className="font-label-sm text-label-sm text-on-surface-variant/50 max-w-[320px] mx-auto">
            로그인 시 몽로그의{" "}
            <a className="underline hover:text-on-surface transition-colors" href="#">
              이용약관
            </a>{" "}
            및{" "}
            <a className="underline hover:text-on-surface transition-colors" href="#">
              개인정보 처리방침
            </a>
            에 동의하게 됩니다.
          </p>
        </footer>
      </main>
    </div>
  );
}
