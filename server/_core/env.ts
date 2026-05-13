/** 环境变量模块 */

import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

export const env = {
  DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY || "",
  DEEPSEEK_BASE_URL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1",
  LLM_MODEL: process.env.LLM_MODEL || "deepseek-chat",
  REWRITER_MODEL: process.env.REWRITER_MODEL || "deepseek-chat",
  AGENT_MODEL: process.env.AGENT_MODEL || "deepseek-chat",
  DATABASE_URL: process.env.DATABASE_URL || "",
  PORT: parseInt(process.env.PORT || "3001", 10),
  NODE_ENV: process.env.NODE_ENV || "development",
  KNOWLEDGE_DIR: process.env.KNOWLEDGE_DIR || path.resolve(__dirname, "../../飞书FAQ_知识库"),
};
