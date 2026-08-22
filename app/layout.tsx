import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Plus_Jakarta_Sans, Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "몽로그 (Mong-log)",
  description:
    "꿈을 기록하면 AI가 전통 해몽과 심리학적 해석을 함께 들려줍니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`dark ${plusJakartaSans.variable} ${beVietnamPro.variable} ${geistSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/*
          Material Symbols Outlined은 next/font/google 매니페스트에 없어서 next/font로 옮길 수 없다.
          no-page-custom-font 룰은 Pages Router에서 페이지마다 폰트가 중복 로드되는 걸 막기 위한 것인데,
          이 파일은 앱 전체에 한 번만 적용되는 App Router 루트 레이아웃이라 해당 룰이 오탐을 낸다.
        */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        {/* 저장된 테마를 하이드레이션 전에 동기적으로 적용해서, 라이트 모드로
            저장돼 있던 사용자가 새로고침할 때 다크 화면이 잠깐 번쩍이는 걸 막는다. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
              var t = localStorage.getItem("mong-log-theme");
              if (t === "light") document.documentElement.setAttribute("data-theme", "light");
            } catch (e) {}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
