"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserMenu } from "./UserMenu";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "꿈 기록" },
  { href: "/dreams", label: "꿈 목록" },
  { href: "/patterns", label: "패턴 분석" },
  { href: "/report", label: "월간 리포트" },
  { href: "/dictionary", label: "꿈 사전" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-surface/10 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_32px_0_rgba(192,193,255,0.1)] w-full">
      <div className="flex flex-wrap justify-between items-center gap-y-2 w-full px-4 md:px-margin-desktop py-unit max-w-[1200px] mx-auto">
        <Link
          href="/"
          className="font-headline-lg text-headline-md font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary-fixed-dim to-secondary tracking-tight whitespace-nowrap"
        >
          MongLog
        </Link>
        <nav className="hidden md:flex flex-wrap gap-x-stack-md gap-y-2">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  isActive
                    ? "text-primary font-bold border-b-2 border-primary pb-1 font-label-md text-label-md whitespace-nowrap"
                    : "text-on-surface-variant/70 font-medium hover:text-primary transition-colors font-label-md text-label-md whitespace-nowrap"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
