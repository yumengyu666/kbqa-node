import { callDeepSeekForRAG } from "./llm";
import { getVectorDocuments } from "../db";
import { rewriteQuery } from "./rewriter";
import { rerankerDocuments } from "./reranker";

export interface RAGSource {
  fileName: string;
  content: string;
  chunkId: string;
}

export interface RAGResponse {
  answer: string;
  sources: RAGSource[];
}

/**
 * 执行 RAG 流程
 * 流程：Query Rewriting → 向量检索 → Reranker → LLM 生成
 */
export async function executeRAG(query: string): Promise<RAGResponse> {
  try {
    // 1. Query Rewriting
    const rewritten = await rewriteQuery(query);
    console.log("[RAG] Original query:", query);
    console.log("[RAG] Rewritten query:", rewritten);

    // 2. 向量检索
    const docs = await getVectorDocuments(rewritten, 10);
    console.log("[RAG] Retrieved documents:", docs.length);

    // 3. 重排序
    const ranked = await rerankerDocuments(rewritten, docs);
    console.log("[RAG] Ranked documents:", ranked.length);

    // 4. LLM 生成答案
    const context = ranked
      .slice(0, 5)
      .map((doc) => doc.content)
      .join("\n\n");

    const systemPrompt = `你是一个有帮助的企业知识库助手。根据提供的知识库内容回答用户的问题。
如果知识库中有相关内容，请基于这些内容进行回答。
如果知识库中没有相关内容，请诚实地说明。
回答应该清晰、准确、有条理。`;

    const userPrompt = `知识库内容：
${context}

用户问题：${query}

请基于上述知识库内容回答用户的问题。`;

    const answer = await callDeepSeekForRAG(systemPrompt, userPrompt);

    // 5. 构建响应
    return {
      answer,
      sources: ranked.map((doc) => ({
        fileName: doc.fileName,
        content: doc.content,
        chunkId: doc.chunkId,
      })),
    };
  } catch (error) {
    console.error("[RAG] Error:", error);
    throw error;
  }
}
