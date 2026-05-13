/**
 * LLM 调用模块 — DeepSeek API（兼容 OpenAI 格式）
 * 完全保留原项目的 DeepSeek API 调用方式
 */

import { OpenAI } from "openai";

const deepseekClient = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || "",
  baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1",
});

export async function generateAnswer(
  prompt: string,
  maxRetries: number = 2
): Promise<string> {
  if (!process.env.DEEPSEEK_API_KEY) {
    return "错误：未配置 DEEPSEEK_API_KEY";
  }

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await deepseekClient.chat.completions.create({
        model: process.env.LLM_MODEL || "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 2048,
      });

      const content = response.choices[0]?.message.content;
      if (content) {
        return content;
      }
    } catch (error) {
      console.error(`DeepSeek API 调用失败 (${attempt + 1}/${maxRetries}):`, error);
      if (attempt === maxRetries) {
        return `AI 服务暂时不可用：${error}`;
      }
    }
  }

  return "AI 服务暂时不可用，请稍后重试。";
}

/**
 * 调用 DeepSeek 进行 RAG 生成
 */
export async function callDeepSeekForRAG(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  try {
    const response = await deepseekClient.chat.completions.create({
      model: process.env.LLM_MODEL || "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2048,
    });

    return response.choices[0]?.message.content || "无法生成回答";
  } catch (error) {
    console.error("DeepSeek RAG 调用失败:", error);
    throw error;
  }
}

/**
 * 调用 DeepSeek 进行 Agent 工具调用
 */
export async function callDeepSeekForAgent(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  try {
    const response = await deepseekClient.chat.completions.create({
      model: process.env.AGENT_MODEL || "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 2048,
    });

    return response.choices[0]?.message.content || "无法生成回答";
  } catch (error) {
    console.error("DeepSeek Agent 调用失败:", error);
    throw error;
  }
}
