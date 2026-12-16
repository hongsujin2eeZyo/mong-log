# 몽로그 (Mong-log)

> 꿈을 기록하면, AI가 **근거를 찾아** 해석하고 **반복되는 패턴**을 발견해 줍니다.

**🔗 [mong-log.vercel.app](https://mong-log.vercel.app)** — 로그인 없이 꿈 기록과 AI 해석을 바로 체험해 볼 수 있어요.

| 기간 | 2026.07.30 ~ 2026.08.30 (약 1개월) |
| --- | --- |
| 인원 | 1인 개인 프로젝트 (땅울림 썸머코딩 LLM 스터디) |
| 역할 | 기획 · 디자인 · 프론트엔드 · 백엔드 · AI 파이프라인 · 배포 전체 |
| 결과 | 스터디 내 투표 **1위** |

### 왜 만들었나

- 꿈은 아침이면 금방 잊힙니다.
- 인터넷에 떠도는 해몽은 근거가 없습니다.
- 비슷한 꿈을 여러 번 꿔도 반복되는 패턴은 스스로 알아채기 어렵습니다.

이 세 가지 불편에서 출발해 **기록 → 근거 있는 해석 → 패턴 발견**으로 이어지는 서비스를 만들었습니다. "LLM API를 호출하는 앱"에 그치지 않도록 아래 세 가지를 직접 구현하는 것을 목표로 했습니다.

| | 흔한 방식 | 몽로그 |
| --- | --- | --- |
| **해석** | LLM이 알아서 그럴듯하게 지어냄 | 상징 사전을 **벡터 검색(RAG)** 한 결과를 근거로 해석 |
| **패턴 분석** | 기록 전체를 LLM에 넣고 요약 | 기록을 **임베딩 → k-means 클러스터링**한 뒤 묶음별로 요약 |
| **리포트** | 텍스트 한 덩어리 | 통계 + **감정 추이 그래프 · 인물 네트워크 · 클러스터 분포** |

<p align="center">
  <img src="public/landing/screenshot-interpret-light-v3.jpg" width="32%" alt="AI 꿈 해석 화면" />
  <img src="public/landing/screenshot-patterns-light-v2.jpg" width="32%" alt="패턴 분석 화면" />
  <img src="public/landing/screenshot-report-light.jpg" width="32%" alt="월간 리포트 화면" />
</p>

## 주요 기능

| 기능 | 설명 |
| --- | --- |
| 📝 꿈 기록 | 꿈 내용, 기상 시 감정, 기억 선명도(1~5), 등장인물·장소 태그("기억 안 남"도 선택 가능) |
| 🔮 AI 해석 | 전통 해몽 + 심리학적 해석을 나눠서 보여주고, 근거가 된 상징 사전 항목을 함께 표시. 꿈 분위기 이미지도 생성 |
| 🧩 패턴 분석 | 버튼을 누르면 쌓인 기록을 클러스터링해서, 반복되는 꿈의 묶음과 대표 상징·감정을 보여줌 |
| 📊 월간 리포트 | 최근 한 달의 꿈·악몽 횟수, 평균 선명도, 인물 순위와 시각화 |
| 🌙 감정 케어 | 꿈의 감정 톤이 슬픔·불안·혼란·악몽이면 수면 유도 유튜브 영상 추천 |
| 📖 꿈해몽 사전 | 이가 빠지는 꿈, 떨어지는 꿈처럼 많이 찾는 꿈 해몽을 로그인 없이 열람 |

<p align="center">
  <img src="public/landing/screenshot-record-light.jpg" width="24%" alt="꿈 기록 화면" />
  <img src="public/landing/screenshot-care-light.jpg" width="24%" alt="감정 케어 화면" />
  <img src="public/landing/screenshot-dictionary-light.jpg" width="24%" alt="꿈해몽 사전 화면" />
</p>

## 어떻게 동작하나요

### 1. RAG 기반 해석

```mermaid
flowchart LR
    A[꿈 텍스트] --> B[OpenAI 임베딩<br/>text-embedding-3-small]
    B --> C[(Supabase pgvector<br/>symbol_dictionary)]
    C -- "코사인 유사도 상위 5개 상징" --> D[Claude]
    A --> D
    D -- "JSON 스키마로 출력 강제" --> E[제목 · 전통/심리 해석<br/>핵심 상징 · 감정 톤]
    E --> F[(dreams 저장<br/>+ 임베딩 재사용)]
```

- **상징 사전 코퍼스**: 처음 10개였던 시드 데이터를 동의어 · 태몽 · 연애 · 한국 해몽 카테고리로 넓혀 **91개**로 늘렸습니다([`data/symbol-dictionary-seed.json`](data/symbol-dictionary-seed.json)). 임베딩할 때는 상징 이름만 쓰지 않고 *실제로 쓰는 표현(aliases) + 전통 해몽 + 심리학적 해석*을 합쳐서, "이가 빠졌어" 같은 구어체 꿈 설명도 잘 검색되게 했습니다.
- **검색**: pgvector의 `<=>` 연산자를 쓰는 RPC 함수 [`match_symbols`](supabase/match_symbols.sql)로 가장 가까운 상징 5개를 가져옵니다.
- **생성**: 검색된 상징을 프롬프트에 근거로 넣고 "검색 결과에 없는 내용은 지어내지 말라"고 지시합니다. 응답은 JSON 스키마로 강제해서 감정 톤이 항상 정해진 6개 값 중 하나로 나오게 했습니다.
- **감정 톤 보정**: 처음에는 '어둠', '추격' 같은 소재만 보고 부정적인 꿈으로 분류하는 경우가 많았습니다. 그래서 사용자가 직접 남긴 기상 시 감정을 가장 강한 근거로 쓰도록 프롬프트를 고쳤습니다.
- **임베딩 재사용**: 검색에 쓴 꿈 임베딩을 `dreams.embedding`에 그대로 저장해서, 패턴 분석 때 임베딩 API를 다시 호출하지 않습니다.

### 2. 임베딩 클러스터링 기반 패턴 분석

```mermaid
flowchart LR
    A[(내 꿈 임베딩들)] --> B["k-means<br/>(k = 기록 수에 따라 2~4)"]
    B --> C[클러스터별<br/>대표 상징 · 대표 감정 집계]
    C --> D[Claude Sonnet<br/>클러스터 제목 + 인사이트]
    D --> E[결과 + 가장 큰 클러스터의<br/>분위기 이미지]
```

- 기록이 4개 미만이면 분석하지 않고, 기록 수에 따라 k를 2~4로 정합니다([`lib/clustering.ts`](lib/clustering.ts)).
- k-means의 seed를 고정해서, 같은 데이터로 다시 실행해도 결과가 바뀌지 않습니다.
- 대표 상징과 감정은 **코드로 집계**하고, LLM은 그 결과에 이름을 붙이고 한두 문장으로 설명하는 일만 합니다. 짧은 작업이라 해석용 모델보다 빠른 Sonnet을 씁니다.
- 분석 결과는 `pattern_analysis_runs`에 저장해서 이전 분석 기록을 다시 볼 수 있습니다.

### 3. 통계 + 시각화 월간 리포트

| 시각화 | 만드는 방법 |
| --- | --- |
| 감정 추이 그래프 | 감정 톤을 -100(악몽) ~ +100(설렘) 점수로 바꿔 날짜별 평균을 커스텀 SVG로 그림 |
| 인물 네트워크 | 같은 꿈에 함께 나온 인물끼리 선으로 연결하고, 함께 나온 횟수를 선의 굵기로 표시(`react-force-graph-2d`) |
| 클러스터 분포 | 패턴 분석과 같은 클러스터링 결과의 비율 |

리포트 숫자는 전부 DB 데이터를 서버에서 직접 계산한 값이고, LLM은 쓰지 않습니다.

## 기술 스택

| 영역 | 사용 기술 | 선택 이유 |
| --- | --- | --- |
| 프레임워크 | Next.js (App Router), TypeScript, Tailwind CSS | 화면과 AI를 호출하는 API 라우트를 한 프로젝트에서 함께 관리 |
| DB / 인증 | Supabase (Postgres + pgvector, RLS), Supabase Auth (이메일, 구글, 익명) | 무료 티어에서 Postgres · 인증 · 벡터 검색을 한곳에서 사용 |
| LLM | Anthropic Claude: 해석 · 요소 추출(Opus), 클러스터 인사이트(Sonnet) | 품질이 중요한 해석에는 Opus, 짧은 인사이트 생성은 Sonnet으로 나눠 응답 지연을 줄임 |
| 임베딩 / 클러스터링 | OpenAI `text-embedding-3-small`, `ml-kmeans` | 단순 요약이 아니라 실제 데이터 분석으로 패턴을 찾기 위해 |
| 이미지 / 영상 | OpenAI `gpt-image-1`, YouTube Data API | 꿈 분위기 이미지 생성, 수면 유도 영상 검색 |
| 시각화 | 커스텀 SVG 차트, `react-force-graph-2d` | 감정 추이 그래프와 인물 관계 네트워크 표현 |
| 배포 | Vercel | Next.js와 바로 연동되고 데모 URL을 공유하기 쉬움 |

## 설계하면서 신경 쓴 점

- **로그인 없는 첫 체험**: 처음 온 사용자에게는 Supabase **익명 인증**으로 실제 `user_id`를 발급합니다. 그래서 로그인 전에 쓴 기록에도 RLS가 그대로 적용되고, 나중에 구글 계정을 연결(`linkIdentity`)하면 기록이 그대로 이어집니다.
- **RLS 기반 권한**: API 라우트에서는 요청한 사용자의 토큰으로 Supabase 클라이언트를 만들기 때문에, 서버 코드에서도 "본인 기록만" 정책을 우회하지 않습니다.
- **비용 관리**: 해석과 패턴 분석은 하루 1회로 제한합니다. 제한은 Claude·OpenAI를 호출하기 **전에** 확인하고, 패턴 분석 이미지는 낮은 품질로 생성합니다.
- **실패해도 결과는 보여주기**: 해석은 성공했는데 DB 저장만 실패하면, 해석 결과는 그대로 보여주고 저장 실패만 따로 알립니다.

## 트러블슈팅 요약

| 문제 | 원인 | 해결 |
| --- | --- | --- |
| "이빨이 빠지는 꿈"이 사전의 "이빨 빠짐"을 찾지 못함 | 시드가 10개뿐이었고, 사용자 표현과 사전 표현이 달라 임베딩 거리가 멀었음 | 상징마다 동의어 표현(aliases)을 넣어 함께 임베딩하고, 사전을 91개로 확장 |
| 이미지 생성이 실패해도 아무 반응이 없음 | RLS에 막힌 `update`는 에러를 내지 않고 "0행 변경"으로 끝남 | 변경된 행이 0개면 에러로 처리하고, 빠져 있던 UPDATE 정책 마이그레이션을 추가 |
| 모바일에서 캐러셀 활성 카드가 바뀌지 않음 | 좁은 화면에서는 `IntersectionObserver`의 threshold 조건이 절대 충족되지 않음 | 스크롤 위치로 화면 중앙에 가장 가까운 카드를 직접 계산 |
| 랜딩 다크모드 토글이 적용되지 않음 | 앱 전체 라이트 테마의 색상 변수를 그대로 물려받음 | 다크 테마용 색상 변수를 따로 다시 선언 |

## AI 활용 (Claude Code)

**구현은 맡기고, 판단은 직접 했습니다.**

- **역할 나누기**: 구현 · 디버깅 · 디자인 수정은 Claude Code에 맡기고, 커밋 · 푸시는 직접 확인
- **판단 재료로 쓰기**: 방향이 애매할 때는 AI의 의견을 먼저 물어보고 결정
- **원인 추적 위임**: 버그는 증상만 알려주고, 로그로 원인을 확정하는 반복 작업은 맡김. 아낀 시간은 방향과 디자인을 판단하는 데 씀
- **반복 작업 자동화**: `/commit`, `/dream-test` 같은 커스텀 슬래시 커맨드 사용
- **검증**: 라이트/다크 · 모바일 화면을 캡처해 확인하고, 콘솔 로그로 재현 → 원인 확정 → 수정

자세한 과정과 배운 점은 [회고 문서(RETROSPECTIVE.md)](RETROSPECTIVE.md)에 정리했습니다.

## 로컬에서 실행하기

```bash
git clone https://github.com/hongsujin2eeZyo/mong-log.git
cd mong-log
npm install
```

프로젝트 루트에 `.env.local`을 만들어 주세요.

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
YOUTUBE_API_KEY=

# 상징 사전 시딩 스크립트를 실행할 때만 필요 (서버/스크립트 전용, 절대 클라이언트에 노출 금지)
SUPABASE_SERVICE_ROLE_KEY=
```

Supabase에서 `vector` 확장을 켜고 `dreams`, `symbol_dictionary` 테이블을 만든 다음(스키마는 [`CLAUDE.md`](CLAUDE.md) 참고), `supabase/*.sql`을 SQL Editor에서 실행합니다. 그다음 상징 사전을 임베딩과 함께 넣고 개발 서버를 켜면 됩니다.

```bash
node scripts/seed-symbols.js   # 상징 사전 임베딩 생성 + 삽입
npm run dev                    # http://localhost:3000
```

## 프로젝트 구조

```
app/
├── page.tsx                  # 꿈 기록 입력
├── result/                   # 해석 결과
├── dreams/ · patterns/ · report/ · dictionary/
└── api/
    ├── interpret/            # RAG 검색 → Claude 해석 → 저장
    ├── analyze-patterns/     # 임베딩 클러스터링 → 인사이트
    ├── monthly-report/       # 통계 · 네트워크 · 클러스터 집계
    ├── generate-image/       # 꿈 분위기 이미지
    └── recommend-video/      # 수면 유도 영상
lib/
├── rag.ts · embeddings.ts · clustering.ts   # 핵심 파이프라인
├── claude.ts · image-gen.ts · youtube.ts    # 외부 API
└── supabase.ts · auth-client.ts             # 인증 / RLS 스코프 클라이언트
data/symbol-dictionary-seed.json             # RAG 코퍼스 (91개 상징)
supabase/*.sql                               # RPC 함수 · 마이그레이션
```
