import { callDeepSeekForAgent } from "./llm";
import {
  getEmployeeInfo,
  createTicket,
  getOrCreateAgentSession,
  updateAgentSession,
} from "../db";

export interface AgentResponse {
  type: "response" | "confirmation_needed" | "slot_filling";
  content: string;
  tool?: string;
  args?: Record<string, any>;
}

/**
 * 意图分类：知识咨询 vs 任务执行
 */
export async function classifyIntent(
  query: string
): Promise<"knowledge" | "task"> {
  const systemPrompt = `你是一个意图分类器。根据用户的输入，判断用户是在进行"知识咨询"还是"任务执行"。

知识咨询：用户询问信息、提问问题，如"飞书会议怎么用"、"如何创建工单"。
任务执行：用户要求执行操作，如"帮我查一下张三的信息"、"创建一个工单"、"发送通知"。

只返回 "knowledge" 或 "task"，不要有其他文字。`;

  const response = await callDeepSeekForAgent(systemPrompt, query);
  return response.toLowerCase().includes("task") ? "task" : "knowledge";
}

/**
 * 执行 Agent 流程
 */
export async function executeAgent(
  query: string,
  sessionId: string
): Promise<AgentResponse> {
  try {
    // 1. 意图分类
    const intent = await classifyIntent(query);
    console.log("[Agent] Intent:", intent);

    if (intent === "knowledge") {
      return {
        type: "response",
        content: "这是一个知识咨询问题，请使用知识问答模式。",
      };
    }

    // 2. 获取会话状态
    const state = await getOrCreateAgentSession(sessionId);
    console.log("[Agent] Session state:", state);

    // 3. 工具调用
    const result = await processToolCall(query, state, sessionId);
    return result;
  } catch (error) {
    console.error("[Agent] Error:", error);
    throw error;
  }
}

/**
 * 处理工具调用
 */
async function processToolCall(
  query: string,
  state: any,
  sessionId: string
): Promise<AgentResponse> {
  const systemPrompt = `你是一个工单助手。根据用户的输入，判断需要调用哪个工具。

可用工具：
1. get_employee_info - 查询员工信息（参数：name）
2. create_ticket - 创建工单（参数：title, description, priority, assignee）
3. send_notification - 发送通知（参数：recipient, message）

如果用户的输入不完整（缺少必要参数），请要求用户补充信息。
如果工具调用涉及敏感操作（create_ticket, send_notification），需要用户确认。

请以 JSON 格式返回：
{
  "tool": "工具名称",
  "args": { "参数": "值" },
  "needsConfirmation": true/false
}

如果无法识别工具，返回：
{
  "tool": "none",
  "message": "我不太理解你的需求，能否详细说明一下？"
}`;

  const response = await callDeepSeekForAgent(systemPrompt, query);

  try {
    const toolCall = JSON.parse(response);

    if (toolCall.tool === "none") {
      return {
        type: "response",
        content: toolCall.message,
      };
    }

    // 执行工具
    const toolResult = await executeTool(toolCall.tool, toolCall.args);

    // 如果需要确认，返回确认请求
    if (toolCall.needsConfirmation) {
      return {
        type: "confirmation_needed",
        content: `即将执行「${toolCall.tool}」操作，请确认以下信息：\n${JSON.stringify(
          toolCall.args,
          null,
          2
        )}`,
        tool: toolCall.tool,
        args: toolCall.args,
      };
    }

    // 更新会话状态
    state.lastTool = toolCall.tool;
    state.lastArgs = toolCall.args;
    await updateAgentSession(sessionId, state);

    return {
      type: "response",
      content: toolResult,
    };
  } catch (error) {
    console.warn("[Agent] Tool call parsing failed:", error);
    return {
      type: "response",
      content: "我理解了您的需求，但需要更多信息。能否详细说明一下？",
    };
  }
}

/**
 * 执行工具
 */
async function executeTool(
  tool: string,
  args: Record<string, any>
): Promise<string> {
  switch (tool) {
    case "get_employee_info": {
      const emp = await getEmployeeInfo(args.name);
      if (!emp) {
        return `未找到员工 ${args.name}`;
      }
      const leaderInfo = emp.leader
        ? `，直属上级：${emp.leader.name}（${emp.leader.position}）`
        : "";
      return `员工信息：${emp.name} / ${emp.department} / ${emp.position}${leaderInfo}`;
    }

    case "create_ticket": {
      const ticketId = await createTicket({
        ticketId: `TICKET-${Date.now()}`,
        title: args.title,
        description: args.description,
        priority: args.priority || "medium",
        assigneeId: args.assigneeId,
        status: "open",
      });
      return `工单创建成功！工单号：${ticketId}，状态：open，指派给：${args.assignee}`;
    }

    case "send_notification": {
      console.log(
        `[Agent] Sending notification to ${args.recipient}: ${args.message}`
      );
      return `通知已发送给 ${args.recipient}`;
    }

    default:
      return "未知工具";
  }
}

/**
 * 确认工具调用
 */
export async function confirmToolCall(
  sessionId: string,
  action: "confirm" | "cancel"
): Promise<AgentResponse> {
  const state = await getOrCreateAgentSession(sessionId);

  if (action === "cancel") {
    return {
      type: "response",
      content: "操作已取消",
    };
  }

  // 执行工具
  const toolResult = await executeTool(state.lastTool, state.lastArgs);

  return {
    type: "response",
    content: toolResult,
  };
}
