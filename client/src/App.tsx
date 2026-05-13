import { useState, useMemo } from "react";
import ChatPage from "./pages/ChatPage";
import AgentPage from "./pages/AgentPage";
import Sidebar from "./components/Sidebar";

export default function App() {
  const [mode, setMode] = useState<"knowledge" | "agent">("knowledge");
  const [knowledgeConvs, setKnowledgeConvs] = useState([
    { id: "1", title: "知识库问答" },
  ]);
  const [agentConvs, setAgentConvs] = useState([
    { id: "agent-1", title: "智能助手" },
  ]);
  const [currentId, setCurrentId] = useState("1");

  const conversations = useMemo(
    () => (mode === "knowledge" ? knowledgeConvs : agentConvs),
    [mode, knowledgeConvs, agentConvs]
  );

  const handleAddConv = () => {
    const id = String(Date.now());
    if (mode === "knowledge") {
      setKnowledgeConvs([...knowledgeConvs, { id, title: "新对话" }]);
      setCurrentId(id);
    } else {
      setAgentConvs([...agentConvs, { id: "agent-" + id, title: "新任务" }]);
      setCurrentId("agent-" + id);
    }
  };

  const handleSwitchMode = (newMode: "knowledge" | "agent") => {
    setMode(newMode);
  };

  const handleSwitchConv = (id: string) => {
    setCurrentId(id);
  };

  return (
    <div className="app-shell">
      <Sidebar
        mode={mode}
        conversations={conversations}
        currentId={currentId}
        onAddConv={handleAddConv}
        onSwitchMode={handleSwitchMode}
        onSwitchConv={handleSwitchConv}
      />
      <main className="chat-area">
        {mode === "knowledge" ? (
          <ChatPage sessionId={currentId} />
        ) : (
          <AgentPage sessionId={currentId} />
        )}
      </main>
    </div>
  );
}
