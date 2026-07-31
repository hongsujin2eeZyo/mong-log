"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const BOTTOM_LINKS = [
  { href: "/", label: "홈", icon: "bedtime" },
  { href: "/dreams", label: "기록", icon: "edit_note" },
  { href: "/patterns", label: "분석", icon: "insights" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-3 md:hidden bg-surface-container/20 backdrop-blur-2xl border-t border-white/5 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] rounded-t-xl">
      {BOTTOM_LINKS.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={
              isActive
                ? "flex flex-col items-center justify-center text-primary-fixed-dim scale-110"
                : "flex flex-col items-center justify-center text-on-surface-variant/50 hover:text-primary/80 transition-all"
            }
          >
            <span
              className="material-symbols-outlined"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {link.icon}
            </span>
            <span className="font-label-sm text-label-sm">{link.label}</span>
          </Link>
        );
      })}
      <a
        href="#"
        className="flex flex-col items-center justify-center text-on-surface-variant/50 hover:text-primary/80 transition-all"
      >
        <span className="material-symbols-outlined">auto_stories</span>
        <span className="font-label-sm text-label-sm">사전</span>
      </a>
      <a
        href="#"
        className="flex flex-col items-center justify-center text-on-surface-variant/50 hover:text-primary/80 transition-all"
      >
        <span className="material-symbols-outlined">person</span>
        <span className="font-label-sm text-label-sm">프로필</span>
      </a>
    </nav>
  );
}
