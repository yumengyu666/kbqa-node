import { useState, useRef } from "react";

interface ChatBoxProps {
  onSend: (message: string) => void;
  loading: boolean;
  placeholder?: string;
}

export default function ChatBox({
  onSend,
  loading,
  placeholder = "输入你的问题，Enter 发送，Shift+Enter 换行",
}: ChatBoxProps) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    onSend(trimmed);
    setText("");
  };

  const handleKeydown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <footer className="chat-input-area">
      <div className="input-shell">
        <textarea
          ref={inputRef}
          className="input-field"
          placeholder={placeholder}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeydown}
        />
        <button
          className={`send-btn ${text.trim() && !loading ? "active" : ""}`}
          disabled={!text.trim() || loading}
          onClick={handleSend}
        >
          {!loading ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          ) : (
            <svg className="spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
              <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>
      <p className="input-hint">KBQA 基于飞书帮助文档，答案仅供参考</p>
    </footer>
  );
}
