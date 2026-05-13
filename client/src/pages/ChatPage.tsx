import { useState, useEffect, useRef, useCallback } from "react";
import { trpc } from "../lib/trpc";
import MessageBubble from "../components/MessageBubble";
import ChatBox from "../components/ChatBox";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: { file: string; content: string; chunkIds?: string[] }[];
}

interface ChatPageProps {
  sessionId: string;
}

const WELCOME_HINTS = [
  "如何创建飞书群组？",
  "怎么设置考勤打卡规则？",
  "视频会议怎么录制？",
  "如何添加管理员？",
];

export default function ChatPage({ sessionId }: ChatPageProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const ragChat = trpc.chat.ragChat.useMutation();

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
      }
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = async (text: string) => {
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      // 取最近 3 轮对话作为改写上下文
      const prevMsgs = messages.slice(-6);
      const history = prevMsgs.map(({ role, content }) => ({ role, content }));

      const result = await ragChat.mutateAsync({
        query: text,
        history,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.answer,
          sources: result.sources,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "请求失败，请稍后重试",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-root">
      <header className="chat-topbar">
        <span className="topbar-title">知识库问答</span>
        <span className="topbar-subtitle">
          基于飞书帮助文档 · {messages.length} 条消息
        </span>
      </header>

      <div ref={listRef} className="chat-messages">
        {messages.length === 0 && !loading && (
          <div className="welcome">
            <div className="welcome-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                <line x1="9" y1="10" x2="15" y2="10" />
                <line x1="12" y1="7" x2="12" y2="13" />
              </svg>
            </div>
            <h2 className="welcome-heading">飞书知识库 AI 助手</h2>
            <p className="welcome-desc">
              基于飞书帮助文档的智能问答系统，随时问我飞书的任何功能
            </p>
            <div className="welcome-hints">
              {WELCOME_HINTS.map((hint) => (
                <button key={hint} className="hint-chip" onClick={() => handleSend(hint)}>
                  {hint}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <MessageBubble
            key={idx}
            role={msg.role}
            content={msg.content}
            sources={msg.sources}
          />
        ))}

        {loading && (
          <div className="msg-row assistant">
            <div className="msg-avatar">
              <div className="avatar-ai breathing">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </div>
            </div>
            <div className="msg-bubble assistant loading-bubble">
              <div className="typing-dots">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          </div>
        )}
      </div>

      <ChatBox onSend={handleSend} loading={loading} />
    </div>
  );
}
