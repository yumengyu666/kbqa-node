/** 共享类型和常量 */

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface SourceItem {
  file: string;
  content: string;
  chunkIds: string[];
}

export interface RAGChatResponse {
  answer: string;
  sources: SourceItem[];
}

export interface AgentChatResponse {
  type: "response" | "confirmation_needed" | "slot_filling" | "error";
  content: string;
  tool?: string;
  args?: Record<string, any>;
  sources?: SourceItem[];
}

export type ChatMode = "knowledge" | "agent";

export interface Conversation {
  id: string;
  title: string;
}
