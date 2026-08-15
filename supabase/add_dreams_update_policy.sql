-- dreams 테이블에 본인 기록 수정(UPDATE) 정책 추가
--
-- 지금까지 RLS에는 본인 기록 조회(SELECT)/생성(INSERT) 정책만 있고 UPDATE 정책이 없어서,
-- /api/generate-image에서 생성한 분위기 이미지를 dreams.image_url에 저장하는 update 호출이
-- 에러 없이 조용히 아무 행도 바꾸지 못하고 있었다 (RLS가 막으면 0건 처리로 그냥 넘어감).
--
-- 실행 방법: Supabase 대시보드 > SQL Editor에서 1회 실행

create policy "Users can update own dreams"
  on dreams for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
