# 몽로그 (Mong-log)

꿈을 기록하면 AI가 전통 해몽 + 심리학적 해석을 섞어 해석해주고, 누적된 기록에서 반복되는 상징·감정·인물 패턴을 발견해주는 앱.

땅울림 썸머코딩 LLM 스터디 개인 프로젝트. 포트폴리오 목적으로 아래 3가지 기술적 깊이를 갖추는 것이 핵심 목표:

1. **RAG 기반 해석** — LLM이 지어내는 해석이 아니라, 꿈 상징 사전 DB를 검색(retrieval)한 근거 기반 해석
2. **임베딩 클러스터링 기반 패턴 분석** — 단순 텍스트 요약이 아니라 벡터화 → 유사도 클러스터링
3. **통계 + 시각화 기반 월간 리포트** — 텍스트 리포트가 아니라 그래프/네트워크 시각화

## 기술 스택

- Next.js (App Router) + Tailwind CSS
- Supabase (Postgres + pgvector), Supabase Auth (이메일/비밀번호 + 구글/카카오 소셜 로그인)
- Anthropic Claude API (해석 생성, 요소 추출, 클러스터 요약)
- OpenAI text-embedding-3-small (임베딩), ml-kmeans (클러스터링)
- OpenAI 이미지 API 또는 Stability AI (꿈 분위기 이미지)
- YouTube Data API (수면 유도 영상 추천)
- Recharts (그래프), react-force-graph (인물 네트워크 그래프)
- 배포: Vercel

## 핵심 기능

1. **꿈 기록**: 텍스트 입력 + 날짜 자동 태깅, 기상 시 감정, 기억 선명도(1~5점), 등장인물 해시태그(선택, "기억 안남" 가능)
2. **AI 즉석 해석 (RAG)**: `symbol_dictionary` 벡터 검색 → 근거 기반 해석 생성, 요소/감정 톤 추출, 분위기 이미지 생성
3. **패턴 발견 (임베딩 클러스터링)**: 버튼 클릭 시 수동 실행. 임베딩 → 클러스터링 → 클러스터별 대표 감정/상징 + 인사이트 문구
4. **유명한 꿈해몽 탭**: 치아 빠지는 꿈, 추락하는 꿈 등 대중적인 꿈 해몽을 로그인 없이 열람
5. **온보딩/회원가입 유도**: 로그인 없이 첫 기록 + 해석 1회 무료 체험 → 다음날 재이용 또는 패턴 분석 클릭 시 회원가입 유도
6. **감정 케어**: 감정 톤이 불안/악몽으로 분류되면 수면 유도 유튜브 영상 추천
7. **월간 리포트**: 최근 1개월 통계(꿈/악몽 횟수, 평균 선명도, 인물 순위) + 시각화(감정 추이 그래프, 인물 네트워크, 클러스터 분포)
8. **발표 데모 모드**: 로그인 없이 즉석 입력 체험 + 미리 시딩된 샘플 데이터로 클러스터링/시각화 시연 (`is_demo` 플래그로 실제 기록과 분리)

## DB 스키마 핵심

- `dreams`: content, mood, memory_vividness, character_tags, interpretation, interpretation_sources, elements, emotion_tone, embedding(vector), cluster_id, image_url, is_demo, user_id
- `symbol_dictionary`: symbol, traditional_meaning, psychological_meaning, embedding(vector) — RAG 검색 대상 코퍼스
- RLS: 본인 기록만 조회/생성 가능, `is_demo = true`는 로그인 없이도 허용

## 폴더 구조

```
app/
├── page.tsx              # 메인: 꿈 기록 입력
├── dreams/page.tsx        # 기록 목록
├── patterns/page.tsx      # 패턴 분석 (클러스터링 + 시각화)
├── report/page.tsx        # 월간 리포트
├── demo/page.tsx          # 발표 데모 모드
├── login/page.tsx         # 로그인/회원가입
├── auth/callback/route.ts # 소셜 로그인 콜백
└── api/
    ├── interpret/route.ts
    ├── generate-image/route.ts
    ├── recommend-video/route.ts
    ├── monthly-report/route.ts
    └── analyze-patterns/route.ts
lib/
├── supabase.ts / claude.ts / image-gen.ts / youtube.ts
├── embeddings.ts / clustering.ts / rag.ts
data/
└── symbol-dictionary-seed.json
```

## 개발 가이드

### 커밋 메시지 컨벤션

```
<type>: <설명>
```

| type       | 의미                                 | 예시                                     |
| ---------- | ------------------------------------ | ---------------------------------------- |
| `feat`     | 새 기능 추가                         | `feat: 꿈 기록 입력 폼 구현`             |
| `fix`      | 버그 수정                            | `fix: 감정 톤 분류 오류 수정`            |
| `chore`    | 설정/잡일 (패키지 설치, 환경설정 등) | `chore: Supabase 클라이언트 초기 설정`   |
| `docs`     | 문서 수정                            | `docs: README 환경변수 안내 추가`        |
| `style`    | 코드 포맷팅 (기능 변경 없음)         | `style: Tailwind 클래스 정리`            |
| `refactor` | 리팩토링 (기능 변경 없음)            | `refactor: interpret API 응답 구조 정리` |
| `test`     | 테스트 코드                          | `test: 클러스터링 함수 유닛테스트 추가`  |

설명은 한글, 명령형("~함/~추가" 형태로 간결하게)

### 브랜치 / 커밋 규칙

- 기본은 `main`에 바로 커밋 (혼자 작업)
- 실험적인 큰 기능(RAG, 클러스터링처럼 잘 안 될 수 있는 것)은 `feat/기능명` 브랜치에서 작업 후 merge
- 커밋은 기능 단위로 진행 (너무 잘게 쪼개지 않아도 됨)
- 커밋 전 체크: API 키 하드코딩 여부, `console.log` 디버깅 코드 잔존 여부 확인
- API 키(Anthropic, OpenAI, Supabase, YouTube)는 `.env.local`에 저장하고 절대 커밋하지 않음
- `symbol_dictionary` 시딩 데이터는 초기에 스크립트로 임베딩까지 생성해서 한 번에 삽입
- 발표 데모용 샘플 `dreams` 데이터(`is_demo = true`)는 별도 시딩 스크립트로 준비
- 비기능 요구사항: 로그인 없이도 데모 체험 가능해야 함 (발표 필수 조건)
