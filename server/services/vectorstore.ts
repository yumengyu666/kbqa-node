/** 向量存储查询模块 */

import { generateEmbedding, cosineSimilarity } from "./embedding";
import { getVectorDocuments as getDbDocuments } from "../db";

export interface VectorDocument {
  content: string;
  score: number;
  metadata: {
    document_id: string;
    chunk_id: string;
    source: string;
    file_path?: string;
    file_type: string;
    category?: string;
  };
}

export interface SearchResult {
  content: string;
  source: string;
  score: number;
  metadata: Record<string, any>;
}

/**
 * 带 Metadata 的相似度检索
 */
export async function similaritySearchWithMetadata(
  query: string,
  topK: number = 10
): Promise<SearchResult[]> {
  const queryEmbedding = await generateEmbedding(query);

  // 从数据库获取所有文档（生产环境应使用向量数据库）
  const allDocs = await getDbDocuments(query, topK * 10);

  // 计算相似度并排序
  const scored: { doc: any; score: number }[] = [];
  for (const doc of allDocs) {
    // 简化：使用关键词匹配分数
    const score = keywordMatchScore(query, doc.content);
    scored.push({ doc, score });
  }

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, topK).map((item) => ({
    content: item.doc.content,
    source: item.doc.fileName,
    score: item.score,
    metadata: {
      document_id: item.doc.documentId,
      chunk_id: item.doc.chunkId,
      source: item.doc.fileName,
      file_type: item.doc.fileType,
      category: item.doc.category,
    },
  }));
}

function keywordMatchScore(query: string, content: string): number {
  const queryChars = [...query].filter((ch) => ch.trim() !== "");
  if (queryChars.length < 2) {
    return content.includes(query) ? 0.5 : 0;
  }

  let hits = 0;
  for (let i = 0; i < queryChars.length - 1; i++) {
    const bg = queryChars[i] + queryChars[i + 1];
    if (content.includes(bg)) {
      hits++;
    }
  }
  return hits / (queryChars.length - 1);
}
