export const DICTIONARY_CATEGORIES = [
  "신체/질병",
  "자연/재해",
  "동물",
  "불안/혼란",
  "성취/전환",
  "태몽",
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
  "고양이가 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["경계심", "독립"],
  },
  "새가 나오는 꿈": {
    icon: "flight",
    category: "동물",
    tags: ["좋은 소식", "자유"],
  },
  "용이 나오는 태몽": {
    icon: "auto_awesome",
    category: "태몽",
    tags: ["길몽", "귀한 자손"],
  },
  "돼지가 나오는 태몽": {
    icon: "child_care",
    category: "태몽",
    tags: ["재물복", "건강"],
  },
  "머리카락이 빠지는 꿈": {
    icon: "content_cut",
    category: "신체/질병",
    tags: ["자신감 저하", "건강 걱정"],
  },
  "피를 흘리는 꿈": {
    icon: "bloodtype",
    category: "신체/질병",
    tags: ["에너지 소진", "길몽"],
  },
  "시력을 잃는 꿈": {
    icon: "visibility_off",
    category: "신체/질병",
    tags: ["현실 회피", "불안"],
  },
  "임신하는 꿈": {
    icon: "child_friendly",
    category: "성취/전환",
    tags: ["새로운 시작", "창조성"],
  },
  "지진이 나는 꿈": {
    icon: "warning",
    category: "자연/재해",
    tags: ["기반 흔들림", "불안"],
  },
  "눈이 오는 꿈": {
    icon: "ac_unit",
    category: "자연/재해",
    tags: ["재물", "평온"],
  },
  "무지개를 보는 꿈": {
    icon: "flare",
    category: "자연/재해",
    tags: ["희망", "좋은 소식"],
  },
  "홍수가 나는 꿈": {
    icon: "flood",
    category: "자연/재해",
    tags: ["과부하", "통제 상실"],
  },
  "개가 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["신뢰", "경계"],
  },
  "거미가 나오는 꿈": {
    icon: "bug_report",
    category: "동물",
    tags: ["복잡한 관계", "치밀함"],
  },
  "물고기를 잡는 꿈": {
    icon: "phishing",
    category: "동물",
    tags: ["성과", "노력의 결실"],
  },
  "나비가 나오는 꿈": {
    icon: "spa",
    category: "동물",
    tags: ["변화", "좋은 인연"],
  },
  "벌거벗은 채로 있는 꿈": {
    icon: "visibility",
    category: "불안/혼란",
    tags: ["수치심", "노출"],
  },
  "목소리가 안 나오는 꿈": {
    icon: "voice_over_off",
    category: "불안/혼란",
    tags: ["억압", "무력감"],
  },
  "거울을 보는 꿈": {
    icon: "face",
    category: "성취/전환",
    tags: ["자아 성찰", "전환"],
  },
  "시간에 쫓기는 꿈": {
    icon: "schedule",
    category: "불안/혼란",
    tags: ["조급함", "압박감"],
  },
  "돈을 줍는 꿈": {
    icon: "payments",
    category: "성취/전환",
    tags: ["재물운", "인정 욕구"],
  },
  "결혼하는 꿈": {
    icon: "favorite",
    category: "성취/전환",
    tags: ["관계의 결실", "통합"],
  },
  "이사하는 꿈": {
    icon: "moving",
    category: "성취/전환",
    tags: ["새 출발", "변화"],
  },
  "선물을 받는 꿈": {
    icon: "redeem",
    category: "성취/전환",
    tags: ["인정", "기대"],
  },
  "밤을 줍는 태몽": {
    icon: "eco",
    category: "태몽",
    tags: ["길몽", "야무진 자손"],
  },
  "잉어가 나오는 태몽": {
    icon: "phishing",
    category: "태몽",
    tags: ["출세운", "기대"],
  },
  "해와 달을 보는 태몽": {
    icon: "brightness_6",
    category: "태몽",
    tags: ["귀한 자손", "큰 성취"],
  },
  "보석을 얻는 태몽": {
    icon: "diamond",
    category: "태몽",
    tags: ["총명함", "복"],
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
