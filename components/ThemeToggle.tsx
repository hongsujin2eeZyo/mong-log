"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "mong-log-theme";

export function ThemeToggle() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    // 레이아웃의 인라인 스크립트가 하이드레이션 전에 이미 data-theme를 설정해뒀으므로,
    // 마운트 시점에 그 값을 한 번 읽어와 버튼 아이콘 상태와 동기화한다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLight(document.documentElement.getAttribute("data-theme") === "light");
  }, []);

  function toggle() {
    const next = !isLight;
    setIsLight(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem(STORAGE_KEY, "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem(STORAGE_KEY, "dark");
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="라이트/다크 모드 전환"
      className="material-symbols-outlined text-on-surface-variant hover:bg-white/5 hover:text-primary transition-all duration-300 p-2 rounded-full active:scale-90"
    >
      {isLight ? "dark_mode" : "light_mode"}
    </button>
  );
}
