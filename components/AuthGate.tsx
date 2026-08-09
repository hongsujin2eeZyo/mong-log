import Link from "next/link";

export function AuthGate({ feature }: { feature: string }) {
  return (
    <div className="max-w-lg mx-auto p-stack-lg rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center text-center gap-4">
      <span className="material-symbols-outlined text-primary text-4xl">
        lock
      </span>
      <h2 className="font-headline-md text-headline-md">로그인이 필요해요</h2>
      <p className="text-on-surface-variant">
        {feature}은(는) 로그인 후 이용할 수 있어요. 꿈 기록과 해석, 꿈 사전은
        로그인 없이도 계속 체험하실 수 있습니다.
      </p>
      <Link
        href="/login"
        className="px-8 py-3 rounded-full bg-gradient-to-r from-primary to-secondary text-on-primary font-bold hover:shadow-[0_0_20px_rgba(192,193,255,0.4)] transition-all active:scale-95"
      >
        로그인 / 회원가입
      </Link>
    </div>
  );
}
