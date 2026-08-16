import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface GenerateImageOptions {
  size?: "1024x1024" | "1024x1536" | "1536x1024";
  quality?: "low" | "medium" | "high";
}

/**
 * 꿈 분위기 이미지를 생성하고 data URI(base64) 형태의 이미지 문자열을 반환한다.
 * gpt-image-1은 URL이 아닌 base64만 반환하므로, 장기 보관이 필요하면
 * 호출 측에서 이 데이터를 디코딩해 별도 스토리지에 업로드해야 한다.
 */
export async function generateDreamImage(
  prompt: string,
  { size = "1024x1024", quality = "medium" }: GenerateImageOptions = {},
): Promise<string> {
  const response = await openai.images.generate({
    model: "gpt-image-1",
    prompt,
    size,
    quality,
    n: 1,
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) {
    throw new Error("이미지 생성 결과에서 base64 데이터를 찾을 수 없습니다.");
  }

  return `data:image/png;base64,${b64}`;
}
