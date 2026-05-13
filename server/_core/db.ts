/** 数据库连接模块 */

import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { env } from "./env";

// 数据库连接（从 DATABASE_URL 环境变量读取）
let dbInstance: ReturnType<typeof drizzle> | null = null;

export function getDb() {
  if (!dbInstance) {
    if (env.DATABASE_URL) {
      const pool = mysql.createPool(env.DATABASE_URL);
      dbInstance = drizzle(pool);
    } else {
      console.warn("[DB] DATABASE_URL 未配置，数据库功能不可用");
      // 返回一个 mock db，避免运行时崩溃
      dbInstance = undefined as any;
    }
  }
  return dbInstance;
}

export const db = getDb();
