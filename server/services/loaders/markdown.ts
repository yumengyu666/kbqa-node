/** Markdown 加载器 */

import * as fs from "fs";
import * as path from "path";

export interface LoadedDocument {
  content: string;
  metadata: {
    document_id: string;
    chunk_id: string;
    source: string;
    file_path: string;
    file_type: string;
    category: string;
  };
}

export function loadMarkdownFiles(
  dirPath: string,
  category: string = ""
): LoadedDocument[] {
  const documents: LoadedDocument[] = [];

  function walkDir(dir: string, currentCategory: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walkDir(fullPath, entry.name);
      } else if (entry.name.endsWith(".md")) {
        const content = fs.readFileSync(fullPath, "utf-8");
        const cleanContent = cleanMarkdown(content);

        // 分块
        const chunks = splitIntoChunks(cleanContent, 500);

        for (let i = 0; i < chunks.length; i++) {
          const chunkId = `${Buffer.from(fullPath).toString("base64").slice(0, 20)}_${i}`;
          documents.push({
            content: chunks[i],
            metadata: {
              document_id: chunkId,
              chunk_id: chunkId,
              source: entry.name,
              file_path: fullPath,
              file_type: "md",
              category: currentCategory || category,
            },
          });
        }
      }
    }
  }

  walkDir(dirPath, category);
  return documents;
}

function cleanMarkdown(content: string): string {
  return content
    .replace(/!\[.*?\]\(.*?\)/g, "") // 移除图片
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // 链接仅保留文本
    .replace(/<[^>]+>/g, "") // 移除 HTML 标签
    .replace(/```[\s\S]*?```/g, "") // 移除代码块
    .replace(/[|:-]{3,}/g, "") // 移除表格分隔线
    .replace(/\n{3,}/g, "\n\n") // 压缩空行
    .trim();
}

function splitIntoChunks(
  text: string,
  chunkSize: number,
  overlap: number = 100
): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end));
    start += chunkSize - overlap;
  }

  return chunks;
}
