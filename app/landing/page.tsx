import { LandingClient } from "./LandingClient";

export const metadata = {
  title: "몽로그 (Mong-log) — 근거 있는 꿈 해몽, 반복되는 무의식의 패턴",
  description:
    "꿈을 기록하면 AI가 전통 해몽과 심리학적 해석을 근거와 함께 들려주고, 쌓인 기록에서 반복되는 상징과 감정 패턴을 발견해줍니다.",
};

export default function LandingPage() {
  return <LandingClient />;
}
