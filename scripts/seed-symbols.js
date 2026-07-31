/**
 * scripts/seed-symbols.js
 *
 * 실행 방법:
 *   node scripts/seed-symbols.js
 *
 * 필요한 환경변수 (.env.local):
 *   OPENAI_API_KEY
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY   <- anon key 아님! RLS를 우회해서 쓰기 위한 관리자 키.
 *                                   Supabase 대시보드 > Settings > API Keys 에서 "service_role" 값 사용.
 *                                   이 키는 절대 클라이언트/브라우저 코드에 노출되면 안 됨 (서버/스크립트 전용).
 */

/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config({ path: ".env.local" });
const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");
const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

async function embed(text) {
  const res = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return res.data[0].embedding;
}

async function main() {
  const seedPath = path.join(
    __dirname,
    "..",
    "data",
    "symbol-dictionary-seed.json",
  );
  const symbols = JSON.parse(fs.readFileSync(seedPath, "utf-8"));

  console.log(`총 ${symbols.length}개 상징 시딩 시작...`);

  // 재시딩 시 중복 삽입을 막기 위해 기존 데이터를 비우고 새로 채운다
  const { error: deleteError } = await supabase
    .from("symbol_dictionary")
    .delete()
    .neq("symbol", "__never_matches__");
  if (deleteError) {
    console.error("❌ 기존 데이터 삭제 실패:", deleteError.message);
    process.exit(1);
  }

  for (const item of symbols) {
    // 검색 품질을 위해 상징명 + 실사용 문장 형태(aliases) + 두 의미를 합쳐서 임베딩
    const aliasText = item.aliases?.length ? item.aliases.join(", ") : "";
    const combinedText = `${item.symbol}${aliasText ? ` (${aliasText})` : ""}. 전통 해몽: ${item.traditional_meaning}. 심리학적 해석: ${item.psychological_meaning}`;
    const embedding = await embed(combinedText);

    const { error } = await supabase.from("symbol_dictionary").insert({
      symbol: item.symbol,
      traditional_meaning: item.traditional_meaning,
      psychological_meaning: item.psychological_meaning,
      embedding,
    });

    if (error) {
      console.error(`❌ "${item.symbol}" 삽입 실패:`, error.message);
    } else {
      console.log(`✅ "${item.symbol}" 삽입 완료`);
    }
  }

  console.log("시딩 완료!");
}

main().catch((err) => {
  console.error("스크립트 실행 중 오류:", err);
  process.exit(1);
});
