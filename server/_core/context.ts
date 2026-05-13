/** 请求上下文模块 */

import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";

export interface Context {
  sessionId: string;
}

export function createContext({ req }: CreateExpressContextOptions): Context {
  const sessionId = (req.headers["x-session-id"] as string) || "default";
  return { sessionId };
}

export type { CreateExpressContextOptions };
