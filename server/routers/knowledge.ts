import { publicProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getVectorDocuments } from "../db";

export const knowledgeRouter = router({
  list: publicProcedure
    .input(
      z.object({
        category: z.string().optional(),
        fileType: z.string().optional(),
        limit: z.number().default(20),
      })
    )
    .query(async ({ input }) => {
      const docs = await getVectorDocuments(
        input.category || "",
        input.limit
      );
      return {
        total: docs.length,
        documents: docs.map((d) => ({
          documentId: d.documentId,
          fileName: d.fileName,
          fileType: d.fileType,
          category: d.category,
          chunkId: d.chunkId,
        })),
      };
    }),
});
