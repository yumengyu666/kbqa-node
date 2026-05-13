import { useState, useEffect, useRef, useCallback } from "react";
import { trpc } from "../lib/trpc";
import MessageBubble from "../components/MessageBubble";
import ChatBox from "../components/ChatBox";
import ToolCard from "../components/ToolCard";

interface AgentMessage {
  role: "user" | "assistant" | "system";
  content: string;
  type?: "response" | "confirmation_needed" | "slot_filling";
  tool?: string;
  args?: Record<string, any>;
}

interface AgentPageProps {
  sessionId: string;
}

export default function AgentPage({ sessionId }: AgentPageProps) {
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const agentChat = trpc.chat.agentChat.useMutation();
  const confirmAction = trpc.chat.confirmAction.useMutation();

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
      const result = await agentChat.mutateAsync({
        query: text,
        sessionId,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.content,
          type: result.type,
          tool: result.tool,
          args: result.args,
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

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const result = await confirmAction.mutateAsync({
        sessionId,
        action: "confirm",
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.content,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "确认操作失败",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setLoading(true);
    try {
      const result = await confirmAction.mutateAsync({
        sessionId,
        action: "cancel",
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.content,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "取消操作失败",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-root">
      <header className="chat-topbar">
        <span className="topbar-title">智能助手</span>
        <span className="topbar-subtitle">
          Agent 工单模式 · {messages.length} 条消息
        </span>
      </header>

      <div ref={listRef} className="chat-messages">
        {messages.length === 0 && !loading && (
          <div className="welcome">
            <div className="welcome-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            </div>
            <h2 className="welcome-heading">智能工单助手</h2>
            <p className="welcome-desc">
              创建工单、查询员工信息、发送通知，输入你的需求开始使用
            </p>
            <div className="welcome-hints">
              {["查询张三的员工信息", "创建一个打印机故障工单", "给李四发送通知"].map(
                (hint) => (
                  <button
                    key={hint}
                    className="hint-chip"
                    onClick={() => handleSend(hint)}
                  >
                    {hint}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => {
          if (msg.type === "confirmation_needed" && msg.tool && msg.args) {
            return (
              <div key={idx} className="msg-row assistant">
                <div className="msg-avatar">
                  <div className="avatar-ai agent">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                    </svg>
                  </div>
                </div>
                <div className="msg-bubble assistant">
                  <div className="msg-content">{msg.content}</div>
                  <ToolCard
                    tool={msg.tool}
                    args={msg.args}
                    onConfirm={handleConfirm}
                    onCancel={handleCancel}
                  />
                </div>
              </div>
            );
          }

          return (
            <MessageBubble
              key={idx}
              role={msg.role as "user" | "assistant"}
              content={msg.content}
            />
          );
        })}

        {loading && (
          <div className="msg-row assistant">
            <div className="msg-avatar">
              <div className="avatar-ai agent breathing">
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

      <ChatBox
        onSend={handleSend}
        loading={loading}
        placeholder="输入你的需求，如「帮我查张三的信息」"
      />
    </div>
  );
}
