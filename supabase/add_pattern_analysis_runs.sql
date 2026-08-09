-- 패턴 분석(/api/analyze-patterns) 1인당 하루 1회 제한을 위한 실행 기록 테이블
--
-- dreams 테이블과 달리 패턴 분석은 새 레코드를 남기지 않는 읽기+계산 작업이라,
-- "오늘 이미 실행했는지" 확인할 별도 로그가 필요하다.
--
-- 실행 방법: Supabase 대시보드 > SQL Editor에서 1회 실행

create table if not exists pattern_analysis_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table pattern_analysis_runs enable row level security;

create policy "Users can view own pattern analysis runs"
  on pattern_analysis_runs for select
  using (auth.uid() = user_id);

create policy "Users can insert own pattern analysis runs"
  on pattern_analysis_runs for insert
  with check (auth.uid() = user_id);
