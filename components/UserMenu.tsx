"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

function getDisplayName(user: User): string {
  return (
    (user.user_metadata?.username as string | undefined) ??
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    user.email ??
    "사용자"
  );
}

export function UserMenu() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  async function handleLogout() {
    await supabase.auth.signOut();
    setOpen(false);
    router.push("/");
  }

  const isRealUser = !!user && !user.is_anonymous;

  if (!isRealUser) {
    return (
      <Link
        href="/login"
        className="material-symbols-outlined text-primary hover:bg-white/5 transition-all duration-300 p-2 rounded-full scale-95 active:scale-90"
      >
        account_circle
      </Link>
    );
  }

  const displayName = getDisplayName(user);
  const showEmailLine = user.email && displayName !== user.email;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="material-symbols-outlined text-primary hover:bg-white/5 transition-all duration-300 p-2 rounded-full scale-95 active:scale-90"
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        account_circle
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-surface-container-high/95 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-white/5">
            <p className="font-label-md text-label-md text-on-surface truncate">
              {displayName}
            </p>
            {showEmailLine && (
              <p className="font-label-sm text-label-sm text-on-surface-variant/60 truncate">
                {user.email}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-left px-4 py-3 font-label-md text-label-md text-error hover:bg-white/5 transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">
              logout
            </span>
            로그아웃
          </button>
        </div>
      )}
    </div>
  );
}
