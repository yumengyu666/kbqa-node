/** PDF 加载器 */

import * as fs from "fs";
import * as path from "path";
import type { LoadedDocument } from "./markdown";

export function loadPdfFiles(dirPath: string): LoadedDocument[] {
  const documents: LoadedDocument[] = [];

  if (!fs.existsSync(dirPath)) return documents;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".pdf")) continue;

    const fullPath = path.join(dirPath, entry.name);
    // PDF 文本提取：简化实现，生产环境使用 pdf-parse 或 Manus 平台服务
    // 此处仅记录文件元信息，实际文本提取由 ingest pipeline 处理
    const chunkId = `${Buffer.from(fullPath).toString("base64").slice(0, 20)}_0`;

    documents.push({
      content: `[PDF 文档: ${entry.name}] - 需要实际 PDF 解析`,
      metadata: {
        document_id: chunkId,
        chunk_id: chunkId,
        source: entry.name,
        file_path: fullPath,
        file_type: "pdf",
        category: "pdf",
      },
    });
  }

  return documents;
}
