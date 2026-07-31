-- symbol_dictionary 벡터 유사도 검색용 RPC 함수
--
-- 실행 방법: Supabase 대시보드 > SQL Editor에서 실행 (최초 1회, 이후 수정 시 재실행)
-- lib/rag.ts의 supabase.rpc("match_symbols", ...) 호출이 이 함수를 사용한다.

create or replace function match_symbols (
  query_embedding vector(1536),
  match_count int default 5
)
returns table (
  symbol text,
  traditional_meaning text,
  psychological_meaning text,
  similarity float
)
language sql stable
as $$
  select
    symbol,
    traditional_meaning,
    psychological_meaning,
    1 - (embedding <=> query_embedding) as similarity
  from symbol_dictionary
  order by embedding <=> query_embedding
  limit match_count;
$$;
