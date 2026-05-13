/** Embedding 模块 — 向量化处理 */

/**
 * 嵌入向量生成接口
 * 在本地环境使用简单的 TF-IDF 风格向量生成
 * Manus 平台部署时替换为云端向量服务
 */

export async function generateEmbedding(text: string): Promise<number[]> {
  // 简化实现：基于字符 bigram 的稀疏向量
  // Manus 平台部署时替换为真实 embedding API
  const chars = [...text].filter((ch) => ch.trim() !== "");
  const vector: number[] = new Array(512).fill(0);

  for (let i = 0; i < chars.length - 1; i++) {
    const bg = chars[i] + chars[i + 1];
    let hash = 0;
    for (let j = 0; j < bg.length; j++) {
      hash = (hash * 31 + bg.charCodeAt(j)) % 512;
    }
    vector[Math.abs(hash)] += 1;
  }

  // 归一化
  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  if (norm > 0) {
    for (let i = 0; i < vector.length; i++) {
      vector[i] /= norm;
    }
  }

  return vector;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
