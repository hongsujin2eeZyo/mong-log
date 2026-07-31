/**
 * scripts/seed-demo-dreams.js
 *
 * 발표 데모 모드 및 패턴 분석(클러스터링) 테스트용 샘플 dreams 데이터를 시딩한다.
 * is_demo = true로 삽입되어 RLS 정책상 로그인 없이도 조회 가능하다.
 *
 * 실행 방법:
 *   node scripts/seed-demo-dreams.js
 *
 * 필요한 환경변수 (.env.local):
 *   OPENAI_API_KEY
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY   <- anon key 아님! RLS를 우회해서 쓰기 위한 관리자 키.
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
  const seedPath = path.join(__dirname, "..", "data", "demo-dreams-seed.json");
  const dreams = JSON.parse(fs.readFileSync(seedPath, "utf-8"));

  console.log(`총 ${dreams.length}개 데모 꿈 기록 시딩 시작...`);

  // 재시딩 시 중복 삽입을 막기 위해 기존 데모 데이터를 비우고 새로 채운다
  const { error: deleteError } = await supabase
    .from("dreams")
    .delete()
    .eq("is_demo", true);
  if (deleteError) {
    console.error("❌ 기존 데모 데이터 삭제 실패:", deleteError.message);
    process.exit(1);
  }

  for (const dream of dreams) {
    const embedding = await embed(dream.content);

    const { error } = await supabase.from("dreams").insert({
      content: dream.content,
      mood: dream.mood,
      memory_vividness: dream.memory_vividness,
      character_tags: dream.character_tags,
      interpretation: dream.interpretation,
      interpretation_sources: dream.interpretation_sources,
      elements: dream.elements,
      emotion_tone: dream.emotion_tone,
      embedding,
      is_demo: true,
    });

    if (error) {
      console.error(`❌ "${dream.content.slice(0, 20)}..." 삽입 실패:`, error.message);
    } else {
      console.log(`✅ "${dream.content.slice(0, 20)}..." 삽입 완료`);
    }
  }

  console.log("데모 데이터 시딩 완료!");
}

main().catch((err) => {
  console.error("스크립트 실행 중 오류:", err);
  process.exit(1);
});
