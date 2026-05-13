/** Rerank 模块 — 排序 + 定义类 chunk 加权 */

const STOP_CHARS = new Set("的了吗呢啊吧是有在哪个哪些怎么如何什么这那一二三");

const CONTROL_KEYWORDS = [
  "设置", "管理", "控制", "允许", "禁止",
  "权限", "入会权限", "发言权限", "共享权限", "静音",
];

const DEFINITION_KEYWORDS = [
  "包括", "包含", "分为", "是指", "定义",
  "功能", "作用", "能力", "支持", "可以",
  "用于", "提供",
];

function keywordOverlap(query: string, content: string): number {
  const chars = [...query].filter((ch) => !STOP_CHARS.has(ch) && ch.trim() !== "");
  if (chars.length < 2) {
    if (chars.length === 0) return 0;
    return chars.filter((ch) => content.includes(ch)).length / chars.length;
  }

  const bigrams: string[] = [];
  for (let i = 0; i < chars.length - 1; i++) {
    bigrams.push(chars[i] + chars[i + 1]);
  }
  if (bigrams.length === 0) return 0;
  const hits = bigrams.filter((bg) => content.includes(bg)).length;
  return hits / bigrams.length;
}

function permissionBoost(content: string): number {
  const controlHits = CONTROL_KEYWORDS.filter((kw) => content.includes(kw)).length;
  const defHits = DEFINITION_KEYWORDS.filter((kw) => content.includes(kw)).length;
  return Math.min(0.04 * controlHits + 0.02 * defHits, 0.15);
}

function isPermissionQuery(query: string): boolean {
  return ["权限", "功能"].some((kw) => query.includes(kw));
}

export interface RerankerDoc {
  content: string;
  source: string;
  score?: number;
  metadata?: Record<string, any>;
}

export function rerankerDocuments(
  query: string,
  docs: RerankerDoc[],
  topK: number = 5,
  keywordWeight: number = 0.3
): RerankerDoc[] {
  if (!docs || docs.length === 0) return [];

  const isPerm = isPermissionQuery(query);
  const scored: { score: number; doc: RerankerDoc }[] = [];

  for (const d of docs) {
    const content = d.content;
    const chromaScore = d.score ?? 1.0;

    const vecSim = 1.0 / (1.0 + chromaScore);
    const keywordSim = keywordOverlap(query, content);
    let combined = (1 - keywordWeight) * vecSim + keywordWeight * keywordSim;

    if (isPerm) {
      combined += permissionBoost(content);
    }

    scored.push({ score: combined, doc: d });
  }

  scored.sort((a, b) => b.score - a.score);

  // 确保至少 1 个控制能力类 chunk 进入结果（兜底替换末位）
  if (isPerm) {
    const ctrlIdx = scored.findIndex(
      (item) => permissionBoost(item.doc.content) > 0
    );
    if (ctrlIdx !== -1 && ctrlIdx >= topK) {
      [scored[topK - 1], scored[ctrlIdx]] = [scored[ctrlIdx], scored[topK - 1]];
    }
  }

  return scored.slice(0, topK).map((item) => item.doc);
}
