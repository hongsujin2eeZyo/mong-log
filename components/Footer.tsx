export function Footer() {
  return (
    <footer className="p-stack-lg bg-surface-container-lowest border-t border-white/5 flex flex-col items-center gap-4 w-full text-center mt-stack-lg pb-32 md:pb-stack-lg">
      <div className="font-headline-md text-headline-md text-primary font-bold">
        MongLog
      </div>
      <div className="flex gap-stack-md flex-wrap justify-center">
        <a
          className="text-on-surface-variant hover:text-primary hover:underline transition-all font-label-sm text-label-sm"
          href="#"
        >
          이용약관
        </a>
        <a
          className="text-on-surface-variant hover:text-primary hover:underline transition-all font-label-sm text-label-sm"
          href="#"
        >
          개인정보처리방침
        </a>
        <a
          className="text-on-surface-variant hover:text-primary hover:underline transition-all font-label-sm text-label-sm"
          href="#"
        >
          문의하기
        </a>
      </div>
      <p className="text-on-surface-variant font-body-md text-body-md opacity-80">
        © 2026 MongLog (몽로그). 당신의 무의식을 기록하세요.
      </p>
    </footer>
  );
}
