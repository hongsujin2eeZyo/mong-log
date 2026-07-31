/**
 * 서버(lib/claude.ts)와 클라이언트 컴포넌트 양쪽에서 공유하는 감정 톤 상수.
 * lib/claude.ts는 Anthropic SDK를 초기화하므로 클라이언트 컴포넌트에서 직접
 * import하면 안 되고, 이 파일처럼 의존성 없는 별도 모듈에 둬야 한다.
 */
export const EMOTION_TONES = [
  "평온",
  "설렘",
  "슬픔",
  "불안",
  "혼란",
  "악몽",
] as const;

/** 감정 케어(수면 유도 영상 추천) 트리거 대상이 되는 부정적 감정 톤 */
export const NEGATIVE_EMOTION_TONES: ReadonlyArray<
  (typeof EMOTION_TONES)[number]
> = ["슬픔", "불안", "혼란", "악몽"];
