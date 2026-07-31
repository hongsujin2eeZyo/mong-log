-- dreams 테이블에 AI가 생성한 짧은 제목을 저장할 컬럼 추가
--
-- 실행 방법: Supabase 대시보드 > SQL Editor에서 1회 실행
-- app/api/interpret/route.ts가 Claude가 생성한 title을 이 컬럼에 저장한다.

alter table dreams add column if not exists title text;
