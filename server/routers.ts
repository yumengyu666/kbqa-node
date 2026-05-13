import { publicProcedure, router } from "./_core/trpc";
import { chatRouter } from "./routers/chat";

export const appRouter = router({
  chat: chatRouter,
  system: router({
    health: publicProcedure.query(() => ({ status: "ok" })),
  }),
});

export type AppRouter = typeof appRouter;
