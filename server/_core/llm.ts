/** LLM 调用接口 — 供 _core 内部使用 */

import { OpenAI } from "openai";
import { env } from "./env";

export const llmClient = new OpenAI({
  apiKey: env.DEEPSEEK_API_KEY,
  baseURL: env.DEEPSEEK_BASE_URL,
});
