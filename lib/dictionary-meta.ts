export const DICTIONARY_CATEGORIES = [
  "신체/질병",
  "자연/재해",
  "동물",
  "불안/혼란",
  "성취/전환",
] as const;

export type DictionaryCategory = (typeof DICTIONARY_CATEGORIES)[number];

export interface DictionaryMeta {
  icon: string;
  category: DictionaryCategory;
  tags: string[];
  /** 실제 해석 내용이 조심스러운 주제라 강조 배지를 붙이는 항목 */
  caution?: boolean;
}

const DEFAULT_META: DictionaryMeta = {
  icon: "auto_awesome",
  category: "성취/전환",
  tags: [],
};

/**
 * data/symbol-dictionary-seed.json에 등록된 상징에 대한 화면 표시용 메타데이터.
 * symbol_dictionary 테이블 자체에는 카테고리/아이콘 컬럼이 없어서, 시드된 10개 항목에 한해
 * 여기서 큐레이션한다. 목록에 없는 새 항목은 DEFAULT_META로 대체된다.
 */
export const DICTIONARY_META: Record<string, DictionaryMeta> = {
  "이빨 빠짐": {
    icon: "dentistry",
    category: "신체/질병",
    tags: ["자존감", "건강 걱정"],
  },
  "하늘에서 떨어지는 꿈": {
    icon: "south",
    category: "불안/혼란",
    tags: ["불안", "통제력 상실"],
  },
  "쫓기는 꿈": {
    icon: "directions_run",
    category: "불안/혼란",
    tags: ["회피", "스트레스"],
    caution: true,
  },
  "물에 빠지는 꿈": {
    icon: "waves",
    category: "자연/재해",
    tags: ["감정 압도", "무의식"],
  },
  "날아다니는 꿈": {
    icon: "flight",
    category: "성취/전환",
    tags: ["자유", "성취"],
  },
  "시험 보는 꿈": {
    icon: "history_edu",
    category: "성취/전환",
    tags: ["평가", "완벽주의"],
  },
  "뱀이 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["변화", "위협"],
  },
  "불이 나는 꿈": {
    icon: "local_fire_department",
    category: "자연/재해",
    tags: ["열정", "변화"],
  },
  "죽음을 보는 꿈": {
    icon: "nightlight",
    category: "성취/전환",
    tags: ["전환", "새로운 시작"],
    caution: true,
  },
  "길을 잃는 꿈": {
    icon: "signpost",
    category: "불안/혼란",
    tags: ["방향 상실", "혼란"],
  },
};

export function getDictionaryMeta(symbol: string): DictionaryMeta {
  return DICTIONARY_META[symbol] ?? DEFAULT_META;
}

const THEMES = [
  { icon: "text-primary", chip: "bg-primary/20", tag: "text-primary-fixed-dim bg-primary/10" },
  { icon: "text-secondary", chip: "bg-secondary/20", tag: "text-secondary-fixed-dim bg-secondary/10" },
  { icon: "text-tertiary", chip: "bg-tertiary/20", tag: "text-tertiary-fixed-dim bg-tertiary/10" },
  { icon: "text-blue-400", chip: "bg-blue-500/20", tag: "text-blue-300 bg-blue-500/10" },
  { icon: "text-orange-400", chip: "bg-orange-500/20", tag: "text-orange-300 bg-orange-500/10" },
];

export function getDictionaryTheme(index: number) {
  return THEMES[index % THEMES.length];
}
