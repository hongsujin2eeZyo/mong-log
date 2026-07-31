import { supabase } from "./supabase";
import { embedText } from "./embeddings";

export interface SymbolMatch {
  symbol: string;
  traditional_meaning: string;
  psychological_meaning: string;
  similarity: number;
}

/**
 * symbol_dictionary에서 dreamText와 의미적으로 가장 유사한 상징을 검색한다.
 * supabase/match_symbols.sql의 match_symbols RPC 함수가 선행 배포되어 있어야 한다.
 */
export async function searchSymbols(
  dreamText: string,
  matchCount = 5,
): Promise<SymbolMatch[]> {
  const queryEmbedding = await embedText(dreamText);

  const { data, error } = await supabase.rpc("match_symbols", {
    query_embedding: queryEmbedding,
    match_count: matchCount,
  });

  if (error) {
    throw new Error(`symbol_dictionary 검색 실패: ${error.message}`);
  }

  return data ?? [];
}
