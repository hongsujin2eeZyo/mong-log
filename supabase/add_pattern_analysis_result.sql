-- pattern_analysis_runs에 분석 결과 자체를 저장해서, 과거 분석 기록을 날짜별로 조회할 수 있게 한다.
-- 기존에는 하루 1회 제한을 걸기 위한 실행 이력(id, user_id, created_at)만 저장했는데,
-- 여기에 결과(result)를 함께 저장해두면 매번 재분석(Claude 호출) 없이 과거 기록을 그대로 다시 보여줄 수 있다.
--
-- 실행 방법: Supabase 대시보드 > SQL Editor에서 1회 실행

alter table pattern_analysis_runs add column if not exists result jsonb;

create index if not exists pattern_analysis_runs_user_created_idx
  on pattern_analysis_runs (user_id, created_at desc);
