export interface InterpretSource {
  symbol: string;
  traditional_meaning: string;
  psychological_meaning: string;
}

export interface InterpretResult {
  title: string;
  traditional_interpretation: string;
  psychological_interpretation: string;
  elements: string[];
  emotion_tone: string;
  interpretation_sources: InterpretSource[];
  dream_id: string | null;
  saved: boolean;
  save_error?: string;
  image_url?: string | null;
}

/** /result 페이지로 해석 결과를 넘길 때 쓰는 sessionStorage 키 */
export const RESULT_STORAGE_KEY = "mong-log:last-result";
