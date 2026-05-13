import React from "react";

interface SidebarProps {
  mode: "knowledge" | "agent";
  conversations: { id: string; title: string }[];
  currentId: string;
  onAddConv: () => void;
  onSwitchMode: (mode: "knowledge" | "agent") => void;
  onSwitchConv: (id: string) => void;
}

export default function Sidebar({
  mode,
  conversations,
  currentId,
  onAddConv,
  onSwitchMode,
  onSwitchConv,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo-row">
          <span className={`logo-icon ${mode}`}>✦</span>
          <span className="logo-text">KBQA</span>
        </div>
        <button className="new-chat-btn" onClick={onAddConv} title="新对话">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>

      <div className="mode-tabs">
        <button
          className={`mode-tab ${mode === "knowledge" ? "active" : ""}`}
          onClick={() => onSwitchMode("knowledge")}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          知识问答
        </button>
        <button
          className={`mode-tab ${mode === "agent" ? "active" : ""}`}
          onClick={() => onSwitchMode("agent")}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          智能助手
        </button>
      </div>

      <nav className="conv-list">
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className={`conv-item ${conv.id === currentId ? "active" : ""}`}
            onClick={() => onSwitchConv(conv.id)}
          >
            <svg className="conv-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="conv-title">{conv.title}</span>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="footer-text">
          {mode === "knowledge" ? "飞书知识库 · RAG 问答" : "智能助手 · Agent 模式"}
        </span>
      </div>
    </aside>
  );
}
