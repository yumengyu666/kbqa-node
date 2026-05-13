import { publicProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { executeRAG } from "../services/rag";
import { executeAgent, confirmToolCall } from "../services/agent";

export const chatRouter = router({
  /**
   * RAG 知识库问答
   */
  ragChat: publicProcedure
    .input(
      z.object({
        query: z.string(),
        history: z
          .array(
            z.object({
              role: z.enum(["user", "assistant"]),
              content: z.string(),
            })
          )
          .optional()
          .nullable(),
      })
    )
    .mutation(async ({ input }) => {
      const { query, history } = input;
      const result = await executeRAG(query);
      return {
        answer: result.answer,
        sources: result.sources,
      };
    }),

  /**
   * Agent 工单助手
   */
  agentChat: publicProcedure
    .input(
      z.object({
        query: z.string(),
        sessionId: z.string().default("default"),
      })
    )
    .mutation(async ({ input }) => {
      const { query, sessionId } = input;
      const result = await executeAgent(query, sessionId);
      return result;
    }),

  /**
   * 确认 Agent 操作
   */
  confirmAction: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
        action: z.enum(["confirm", "cancel"]),
      })
    )
    .mutation(async ({ input }) => {
      const { sessionId, action } = input;
      const result = await confirmToolCall(sessionId, action);
      return result;
    }),

  /**
   * 重置 Agent 会话
   */
  resetSession: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const { sessionId } = input;
      const { getOrCreateAgentSession, updateAgentSession } = await import(
        "../db"
      );
      await updateAgentSession(sessionId, { lastTool: null, lastArgs: null });
      return { status: "ok", message: `会话 ${sessionId} 已重置` };
    }),
});
