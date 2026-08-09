# 몽로그 (Mong-log)

> 꿈을 기록하면 AI가 해석해드려요

꿈을 기록하면 전통 해몽과 심리학적 해석을 섞은 AI 해석을 받고, 누적된 기록에서 반복되는 상징·감정·인물 패턴을 발견할 수 있는 웹앱입니다.

땅울림 썸머코딩 LLM 스터디 개인 프로젝트로 시작했습니다.

## 주요 특징

- **RAG 기반 해석** — LLM이 지어내는 해석이 아니라, 꿈 상징 사전 DB를 검색한 근거를 바탕으로 해석을 생성합니다.
- **임베딩 클러스터링 기반 패턴 분석** — 꿈 기록을 벡터화하고 유사도 기반으로 클러스터링해서, 단순 텍스트 요약이 아닌 실제 데이터 분석 결과를 보여줍니다.
- **통계 + 시각화 월간 리포트** — 감정 변화 추이, 인물 네트워크, 클러스터 분포를 그래프로 시각화합니다.

## 기능

- 꿈 기록 (텍스트, 감정, 기억 선명도, 등장인물 해시태그)
- AI 즉석 해석 + 분위기 이미지 생성
- 감정 톤이 부정적일 때 수면 유도 영상 추천
- 버튼 클릭 시 실행되는 패턴 분석 (클러스터링)
- 월간 리포트 (통계 + 시각화)
- 유명한 꿈해몽 사전 탭
- 로그인 없이 꿈 기록·AI 해석·꿈 사전 체험 가능 (꿈 목록·패턴 분석·월간 리포트는 로그인 필요)

## 기술 스택

| 영역       | 사용 기술                                      |
| ---------- | ---------------------------------------------- |
| 프레임워크 | Next.js (App Router), Tailwind CSS             |
| DB / 인증  | Supabase (Postgres + pgvector), Supabase Auth  |
| AI         | Anthropic Claude API, OpenAI 임베딩/이미지 API |
| 시각화     | 커스텀 SVG 차트, react-force-graph-2d          |
| 배포       | Vercel                                         |

## 시작하기

### 1. 설치

```bash
git clone https://github.com/hongsujin2eeZyo/mong-log.git
cd mong-log
npm install
```

### 2. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 만들고 아래 값을 채워주세요.

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
YOUTUBE_API_KEY=

# 아래는 로컬에서 시딩 스크립트(scripts/*.js) 실행할 때만 필요 (배포 환경엔 불필요)
SUPABASE_SERVICE_ROLE_KEY=
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

## 프로젝트 구조

자세한 폴더 구조와 DB 스키마는 [`CLAUDE.md`](./CLAUDE.md)를 참고해주세요.
