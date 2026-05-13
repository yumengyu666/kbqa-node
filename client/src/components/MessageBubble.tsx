import { useState } from "react";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  sources?: { file: string; content: string; chunkIds?: string[] }[];
}

export default function MessageBubble({ role, content, sources }: MessageBubbleProps) {
  const [srcOpen, setSrcOpen] = useState(false);

  return (
    <div className={`msg-row ${role}`}>
      {role === "assistant" && (
        <div className="msg-avatar">
          <div className="avatar-ai">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
        </div>
      )}

      <div className={`msg-bubble ${role}`}>
        <div className="msg-content">{content}</div>

        {sources && sources.length > 0 && (
          <div className="msg-sources">
            <button className="sources-toggle" onClick={() => setSrcOpen(!srcOpen)}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span>参考来源 · {sources.length} 篇文档</span>
              <svg className={`sources-chevron ${srcOpen ? "open" : ""}`} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {srcOpen && (
              <div className="sources-list">
                {sources.map((src, i) => (
                  <div key={i} className="source-item">
                    <div className="source-item-header">
                      <span className="source-file">{src.file}</span>
                    </div>
                    <div className="source-content">{src.content}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {role === "user" && (
        <div className="msg-avatar">
          <div className="avatar-user">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
