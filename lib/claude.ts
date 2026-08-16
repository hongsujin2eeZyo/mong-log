import Anthropic from "@anthropic-ai/sdk";
import type { SymbolMatch } from "./rag";
import { EMOTION_TONES } from "./emotion-tones";

export { EMOTION_TONES, NEGATIVE_EMOTION_TONES } from "./emotion-tones";

const anthropic = new Anthropic();

export interface InterpretationResult {
  title: string;
  traditional_interpretation: string;
  psychological_interpretation: string;
  elements: string[];
  emotion_tone: (typeof EMOTION_TONES)[number];
}

/**
 * RAG로 검색된 symbol_dictionary 근거를 바탕으로 꿈 해석을 생성한다.
 * 근거가 빈약한 답변을 피하기 위해 상징 검색 결과를 시스템 프롬프트에 명시하고
 * output_config.format으로 응답 스키마를 강제한다.
 */
export async function generateInterpretation(
  dreamText: string,
  symbols: SymbolMatch[],
  mood?: string | null,
): Promise<InterpretationResult> {
  const symbolContext = symbols.length
    ? symbols
        .map(
          (s) =>
            `- ${s.symbol}\n  전통 해몽: ${s.traditional_meaning}\n  심리학적 해석: ${s.psychological_meaning}`,
        )
        .join("\n")
    : "(관련 상징 없음)";

  const response = await anthropic.messages.create({
    model: "claude-opus-5",
    max_tokens: 2048,
    thinking: { type: "disabled" },
    output_config: {
      effort: "medium",
      format: {
        type: "json_schema",
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            traditional_interpretation: { type: "string" },
            psychological_interpretation: { type: "string" },
            elements: { type: "array", items: { type: "string" } },
            emotion_tone: { type: "string", enum: EMOTION_TONES },
          },
          required: [
            "title",
            "traditional_interpretation",
            "psychological_interpretation",
            "elements",
            "emotion_tone",
          ],
          additionalProperties: false,
        },
      },
    },
    system:
      "당신은 꿈 해몽 전문가입니다. 아래 제공되는 '상징 사전 검색 결과'를 근거로 삼아 사용자의 꿈을 해석하세요. " +
      "검색 결과에 없는 내용은 지어내지 말고, 제공된 상징 정보를 우선적으로 인용해 해석에 반영하세요. " +
      "title은 꿈 내용을 함축한 시적이고 짧은 제목(15자 내외, 예: '푸른 숲을 유영하는 거대한 고래의 꿈')으로 작성하세요. " +
      "traditional_interpretation은 전통 해몽 관점의 해석 문단, psychological_interpretation은 심리학적 관점의 해석 문단으로 나눠 각각 작성하세요. " +
      "elements는 꿈에 등장한 핵심 상징/사물/행동을 나열하고, emotion_tone은 꿈 전체의 정서적 톤을 하나로 분류하세요. " +
      "emotion_tone을 정할 때는 꿈 내용에 등장하는 소재(어둠, 추격, 죽음 등)만 보고 기계적으로 부정적으로 판단하지 마세요. " +
      "꿈속 소재가 다소 강렬하거나 기묘해도 사용자가 실제로 느낀 감정이 평온했다면 '평온'으로 분류해야 합니다. " +
      "사용자가 기상 시 감정을 직접 남겼다면 그것이 실제 느낀 감정에 대한 가장 강한 근거이므로 이를 최우선으로 반영하고, 없다면 꿈 내용 전반의 정서를 보고 판단하세요.",
    messages: [
      {
        role: "user",
        content:
          `꿈 내용: "${dreamText}"\n\n` +
          `사용자가 기상 시 직접 남긴 감정: ${mood ?? "(기록하지 않음)"}\n\n` +
          `상징 사전 검색 결과:\n${symbolContext}`,
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("Claude가 해당 요청에 대한 해석 생성을 거부했습니다.");
  }

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude 응답에서 텍스트 블록을 찾을 수 없습니다.");
  }

  return JSON.parse(textBlock.text) as InterpretationResult;
}

export interface ClusterInsightResult {
  title: string;
  insight: string;
}

/**
 * 클러스터의 대표 상징/감정 톤을 바탕으로 짧은 제목과 한두 문장짜리 인사이트를 생성한다.
 */
export async function generateClusterInsight(
  representativeElements: string[],
  dominantEmotionTone: string,
  size: number,
): Promise<ClusterInsightResult> {
  // 클러스터 제목/한두 문장짜리 인사이트는 짧고 가벼운 생성 작업이라, 품질이 중요한
  // 꿈 해석(generateInterpretation)과 달리 더 빠른 sonnet으로 레이턴시를 줄인다.
  const response = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 512,
    thinking: { type: "disabled" },
    output_config: {
      effort: "low",
      format: {
        type: "json_schema",
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            insight: { type: "string" },
          },
          required: ["title", "insight"],
          additionalProperties: false,
        },
      },
    },
    system:
      "당신은 꿈 패턴 분석가입니다. 주어진 클러스터의 대표 상징과 감정 톤을 바탕으로, " +
      "title은 이 클러스터의 주제를 함축한 짧고 시적인 이름(10자 내외, 예: '미지의 여행지', '깊은 바다속')으로 작성하고, " +
      "insight는 사용자에게 도움이 될 만한 통찰을 한두 문장으로 담백하게 작성하세요. 과장하거나 " +
      "단정적으로 예언하듯 말하지 말고, 반복되는 패턴이 무엇을 의미할 수 있는지 설명하세요.",
    messages: [
      {
        role: "user",
        content:
          `이 클러스터는 총 ${size}개의 꿈 기록으로 구성되어 있습니다.\n` +
          `대표 상징/요소: ${representativeElements.join(", ")}\n` +
          `대표 감정 톤: ${dominantEmotionTone}`,
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("Claude가 해당 요청에 대한 인사이트 생성을 거부했습니다.");
  }

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude 응답에서 텍스트 블록을 찾을 수 없습니다.");
  }

  return JSON.parse(textBlock.text) as ClusterInsightResult;
}
