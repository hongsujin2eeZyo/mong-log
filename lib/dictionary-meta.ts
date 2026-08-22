export const DICTIONARY_CATEGORIES = [
  "신체/질병",
  "자연/초자연",
  "동물",
  "불안/혼란",
  "성취/전환",
  "태몽",
  "재물",
  "사람",
  "연애",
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
    category: "자연/초자연",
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
    category: "자연/초자연",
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
    category: "자연/초자연",
    tags: ["기반 흔들림", "불안"],
  },
  "눈이 오는 꿈": {
    icon: "ac_unit",
    category: "자연/초자연",
    tags: ["재물", "평온"],
  },
  "무지개를 보는 꿈": {
    icon: "flare",
    category: "자연/초자연",
    tags: ["희망", "좋은 소식"],
  },
  "홍수가 나는 꿈": {
    icon: "flood",
    category: "자연/초자연",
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
  "돼지가 나오는 꿈": {
    icon: "savings",
    category: "동물",
    tags: ["재물운", "길몽"],
  },
  "호랑이가 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["권위", "용맹"],
  },
  "소가 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["근면", "재물"],
  },
  "쥐가 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["잔걱정", "다산"],
  },
  "거북이가 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["장수", "안정"],
  },
  "용이 나오는 꿈": {
    icon: "auto_awesome",
    category: "동물",
    tags: ["권세", "성취"],
  },
  "코끼리가 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["지혜", "든든함"],
  },
  "말이 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["출세", "활력"],
  },
  "곰이 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["힘", "인내"],
  },
  "여우가 나오는 꿈": {
    icon: "pets",
    category: "동물",
    tags: ["영민함", "경계"],
  },
  "손톱이 길어지는 꿈": {
    icon: "back_hand",
    category: "신체/질병",
    tags: ["재물", "소유욕"],
  },
  "눈썹이 빠지는 꿈": {
    icon: "visibility_off",
    category: "신체/질병",
    tags: ["체면", "인연"],
  },
  "몸에 털이 나는 꿈": {
    icon: "pets",
    category: "신체/질병",
    tags: ["활력", "본능"],
  },
  "아이로 돌아가는 꿈": {
    icon: "child_care",
    category: "신체/질병",
    tags: ["퇴행", "순수함"],
  },
  "키가 커지는 꿈": {
    icon: "trending_up",
    category: "신체/질병",
    tags: ["성장", "자신감"],
  },
  "로또에 당첨되는 꿈": {
    icon: "confirmation_number",
    category: "재물",
    tags: ["횡재", "기대"],
  },
  "지갑을 잃어버리는 꿈": {
    icon: "account_balance_wallet",
    category: "재물",
    tags: ["손실", "불안"],
  },
  "금덩이를 얻는 꿈": {
    icon: "diamond",
    category: "재물",
    tags: ["재물", "길몽"],
  },
  "빚을 갚는 꿈": {
    icon: "payments",
    category: "재물",
    tags: ["해방감", "책임"],
  },
  "옛 애인이 나오는 꿈": {
    icon: "history",
    category: "연애",
    tags: ["미련", "회상"],
  },
  "짝사랑하는 사람이 나오는 꿈": {
    icon: "favorite_border",
    category: "연애",
    tags: ["갈망", "설렘"],
  },
  "죽은 사람이 나오는 꿈": {
    icon: "self_improvement",
    category: "사람",
    tags: ["그리움", "애도"],
    caution: true,
  },
  "아기를 안는 꿈": {
    icon: "child_friendly",
    category: "사람",
    tags: ["새로운 시작", "돌봄"],
  },
  "낯선 사람과 싸우는 꿈": {
    icon: "sports_kabaddi",
    category: "사람",
    tags: ["내적 갈등", "스트레스"],
  },
  "부모님이 우는 꿈": {
    icon: "sentiment_very_dissatisfied",
    category: "사람",
    tags: ["걱정", "죄책감"],
  },
  "화장실을 못 찾는 꿈": {
    icon: "wc",
    category: "불안/혼란",
    tags: ["답답함", "긴장"],
  },
  "엘리베이터를 타는 꿈": {
    icon: "elevator",
    category: "성취/전환",
    tags: ["지위 변화", "통제감"],
  },
  "계단을 오르내리는 꿈": {
    icon: "stairs",
    category: "성취/전환",
    tags: ["성취", "노력"],
  },
  "비행기를 놓치는 꿈": {
    icon: "flight",
    category: "불안/혼란",
    tags: ["기회 상실", "조급함"],
  },
  "브레이크가 안 듣는 꿈": {
    icon: "directions_car",
    category: "불안/혼란",
    tags: ["통제 상실", "불안"],
  },
  "감옥에 갇히는 꿈": {
    icon: "lock",
    category: "불안/혼란",
    tags: ["억압", "답답함"],
  },
  "밥을 먹는 꿈": {
    icon: "restaurant",
    category: "성취/전환",
    tags: ["충족감", "안정"],
  },
  "과일을 따는 꿈": {
    icon: "nutrition",
    category: "성취/전환",
    tags: ["결실", "성과"],
  },
  "쌀을 씻거나 담는 꿈": {
    icon: "rice_bowl",
    category: "재물",
    tags: ["재물", "풍요"],
  },
  "반지를 잃어버리는 꿈": {
    icon: "diamond",
    category: "연애",
    tags: ["관계 불안", "손실"],
  },
  "신발을 잃어버리는 꿈": {
    icon: "directions_walk",
    category: "불안/혼란",
    tags: ["방향 상실", "불안정"],
  },
  "귀신을 보는 꿈": {
    icon: "nightlight",
    category: "자연/초자연",
    tags: ["억눌린 감정", "경고"],
    caution: true,
  },
  "조상이 나오는 꿈": {
    icon: "self_improvement",
    category: "자연/초자연",
    tags: ["조언", "보호"],
  },
  "부처님이나 절이 나오는 꿈": {
    icon: "temple_buddhist",
    category: "자연/초자연",
    tags: ["평온", "깨달음"],
  },
  "하늘에서 빛이 내려오는 꿈": {
    icon: "wb_sunny",
    category: "자연/초자연",
    tags: ["계시", "축복"],
  },
  "우주나 은하수를 보는 꿈": {
    icon: "auto_awesome",
    category: "자연/초자연",
    tags: ["초월", "가능성"],
  },
  "호박을 따는 태몽": {
    icon: "eco",
    category: "태몽",
    tags: ["길몽", "풍요"],
  },
  "복숭아를 얻는 태몽": {
    icon: "eco",
    category: "태몽",
    tags: ["장수", "건강"],
  },
  "산삼을 캐는 태몽": {
    icon: "eco",
    category: "태몽",
    tags: ["귀함", "건강"],
  },
  "곰이 나오는 태몽": {
    icon: "pets",
    category: "태몽",
    tags: ["건강", "끈기"],
  },
  "고백하는 꿈": {
    icon: "favorite",
    category: "연애",
    tags: ["진심", "설렘"],
  },
  "이별하는 꿈": {
    icon: "heart_broken",
    category: "연애",
    tags: ["관계 정리", "불안"],
  },
  "애인이 바람피우는 꿈": {
    icon: "psychology_alt",
    category: "연애",
    tags: ["관계 불안", "애착"],
    caution: true,
  },
  "소개팅하는 꿈": {
    icon: "handshake",
    category: "연애",
    tags: ["새 인연", "기대감"],
  },
  "키스하는 꿈": {
    icon: "favorite",
    category: "연애",
    tags: ["친밀감", "갈망"],
  },
  "옛 애인과 재회하는 꿈": {
    icon: "history",
    category: "연애",
    tags: ["미련", "정리"],
  },
  "프러포즈를 받는 꿈": {
    icon: "diamond",
    category: "연애",
    tags: ["확신", "기대"],
  },
  "연예인과 사귀는 꿈": {
    icon: "star",
    category: "연애",
    tags: ["동경", "이상"],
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
