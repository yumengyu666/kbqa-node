/** 服务器入口 */

import express from "express";
import cors from "cors";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { createContext } from "./context";
import { appRouter } from "../routers";
import { env } from "./env";

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use(
  "/trpc",
  createExpressMiddleware({
    router: appRouter,
    createContext,
  })
);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(env.PORT, () => {
  console.log(`[Server] KBQA API running on http://localhost:${env.PORT}`);
  console.log(`[Server] tRPC endpoint: http://localhost:${env.PORT}/trpc`);
});
