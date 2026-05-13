/** Excel 加载器 */

import * as fs from "fs";
import * as path from "path";
import type { LoadedDocument } from "./markdown";

export function loadExcelFiles(dirPath: string): LoadedDocument[] {
  const documents: LoadedDocument[] = [];

  if (!fs.existsSync(dirPath)) return documents;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    if (
      !entry.isFile() ||
      !(entry.name.endsWith(".xlsx") || entry.name.endsWith(".xls"))
    ) {
      continue;
    }

    const fullPath = path.join(dirPath, entry.name);
    const chunkId = `${Buffer.from(fullPath).toString("base64").slice(0, 20)}_0`;

    documents.push({
      content: `[Excel 文档: ${entry.name}] - 需要实际 Excel 解析`,
      metadata: {
        document_id: chunkId,
        chunk_id: chunkId,
        source: entry.name,
        file_path: fullPath,
        file_type: "xlsx",
        category: "excel",
      },
    });
  }

  return documents;
}
