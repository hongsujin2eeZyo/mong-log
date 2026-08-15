const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * 서버는 UTC로 돌아가지만 이 앱의 사용자는 전부 한국시간(KST, UTC+9, DST 없음) 기준으로
 * "오늘"과 "날짜"를 인식한다. UTC 자정을 그대로 쓰면 실제로는 KST 오전 9시가 하루의
 * 경계가 되어버리므로, 아래 함수들로 KST 기준 경계를 명시적으로 계산한다.
 */

/** 지금 이 순간을 KST 기준 "오늘 자정"으로 환산한 실제 UTC 시각(Date)을 반환한다. */
export function kstDayStart(now: Date = new Date()): Date {
  const kstShifted = new Date(now.getTime() + KST_OFFSET_MS);
  kstShifted.setUTCHours(0, 0, 0, 0);
  return new Date(kstShifted.getTime() - KST_OFFSET_MS);
}

/** timestamptz 문자열을 KST 기준 "YYYY-MM-DD" 날짜 키로 변환한다. */
export function kstDateKey(iso: string): string {
  const kstShifted = new Date(new Date(iso).getTime() + KST_OFFSET_MS);
  return kstShifted.toISOString().slice(0, 10);
}

/** timestamptz 문자열의 KST 기준 요일(0=일 ~ 6=토)을 반환한다. */
export function kstWeekday(iso: string): number {
  const kstShifted = new Date(new Date(iso).getTime() + KST_OFFSET_MS);
  return kstShifted.getUTCDay();
}
