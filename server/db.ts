/** 数据库查询函数 */

import { and, eq, like, desc, sql as drizzleSql } from "drizzle-orm";
import { db } from "./_core/db";
import {
  employees,
  tickets,
  conversations,
  messages,
  vectorDocuments,
  agentSessions,
} from "../drizzle/schema";
import type {
  Employee,
  InsertTicket,
  Conversation,
  Message,
  VectorDocument,
  AgentSession,
} from "../drizzle/schema";

// ═══════════════════════════════════════════════════════════════
// 员工查询
// ═══════════════════════════════════════════════════════════════

export async function getEmployeeInfo(name: string): Promise<Employee | null> {
  const result = await db
    .select()
    .from(employees)
    .where(eq(employees.name, name))
    .limit(1);
  return result[0] || null;
}

export async function getEmployeeById(
  id: number
): Promise<Employee | null> {
  const result = await db
    .select()
    .from(employees)
    .where(eq(employees.id, id))
    .limit(1);
  return result[0] || null;
}

// ═══════════════════════════════════════════════════════════════
// 工单操作
// ═══════════════════════════════════════════════════════════════

export async function createTicket(
  data: Omit<InsertTicket, "id" | "createdAt">
): Promise<string> {
  const result = await db.insert(tickets).values(data).$returningId();
  return result[0]?.id?.toString() || "";
}

export async function getTicketsByAssignee(
  assigneeId: number
): Promise<typeof tickets.$inferSelect[]> {
  return db.select().from(tickets).where(eq(tickets.assigneeId, assigneeId));
}

// ═══════════════════════════════════════════════════════════════
// 对话管理
// ═══════════════════════════════════════════════════════════════

export async function createConversation(
  data: Omit<Conversation, "id" | "createdAt" | "updatedAt">
): Promise<number> {
  const result = await db.insert(conversations).values(data).$returningId();
  return result[0]?.id || 0;
}

export async function getConversationsBySession(
  sessionId: string
): Promise<Conversation[]> {
  return db
    .select()
    .from(conversations)
    .where(eq(conversations.sessionId, sessionId));
}

// ═══════════════════════════════════════════════════════════════
// 消息管理
// ═══════════════════════════════════════════════════════════════

export async function addMessage(
  data: Omit<Message, "id" | "createdAt">
): Promise<void> {
  await db.insert(messages).values(data);
}

export async function getMessagesBySession(
  sessionId: string
): Promise<Message[]> {
  return db
    .select()
    .from(messages)
    .where(eq(messages.sessionId, sessionId))
    .orderBy(messages.createdAt);
}

// ═══════════════════════════════════════════════════════════════
// 向量文档查询
// ═══════════════════════════════════════════════════════════════

export async function getVectorDocuments(
  query: string,
  limit: number = 10
): Promise<VectorDocument[]> {
  // 简化实现：基于文件名或内容的关键词匹配
  return db
    .select()
    .from(vectorDocuments)
    .where(like(vectorDocuments.content, `%${query}%`))
    .orderBy(desc(vectorDocuments.createdAt))
    .limit(limit);
}

export async function insertVectorDocument(
  data: Omit<VectorDocument, "id" | "createdAt">
): Promise<void> {
  await db.insert(vectorDocuments).values(data);
}

// ═══════════════════════════════════════════════════════════════
// Agent 会话管理
// ═══════════════════════════════════════════════════════════════

export async function getOrCreateAgentSession(
  sessionId: string
): Promise<any> {
  const result = await db
    .select()
    .from(agentSessions)
    .where(eq(agentSessions.sessionId, sessionId))
    .limit(1);

  if (result.length > 0) {
    try {
      return JSON.parse(result[0].state);
    } catch {
      return { lastTool: null, lastArgs: null };
    }
  }

  // 创建新会话
  const defaultState = { lastTool: null, lastArgs: null };
  await db.insert(agentSessions).values({
    sessionId,
    state: JSON.stringify(defaultState),
  });

  return defaultState;
}

export async function updateAgentSession(
  sessionId: string,
  state: any
): Promise<void> {
  const stateJson = JSON.stringify(state);
  await db
    .update(agentSessions)
    .set({ state: stateJson, updatedAt: new Date() })
    .where(eq(agentSessions.sessionId, sessionId));
}
