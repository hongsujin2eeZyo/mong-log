-- dreams 테이블에 "장소" 전용 태그 컬럼 추가
--
-- 기존 character_tags에 인물/장소가 섞여 들어가면서, 인물 관계 네트워크(월간 리포트)에
-- 장소 태그까지 노드로 잡히는 문제가 있었다. 입력 단계에서 등장인물/장소 태그를
-- 분리해서 받도록 바꾸면서, 장소는 이 컬럼에 따로 저장한다.
--
-- 실행 방법: Supabase 대시보드 > SQL Editor에서 1회 실행
-- app/api/interpret/route.ts가 location_tags를 이 컬럼에 저장한다.

alter table dreams add column if not exists location_tags text[];
