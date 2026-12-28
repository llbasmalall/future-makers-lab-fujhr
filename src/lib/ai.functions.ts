import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { AI_TOOLS, LIMITS, type AiReply } from "@/lib/ai-tools";

const Input = z.object({
  tool: z.enum(AI_TOOLS),
  visitId: z.uuid(),
  context: z.string().max(LIMITS.context),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(LIMITS.total),
      }),
    )
    .min(1)
    .max(LIMITS.messages)
    .refine((m) => m.at(-1)?.role === "user")
    .refine((m) => (m.at(-1)?.content.length ?? 0) <= LIMITS.prompt + 200)
    .refine((m) => m.reduce((n, x) => n + x.content.length, 0) <= LIMITS.total + LIMITS.prompt),
});

export const askAi = createServerFn({ method: "POST" })
  .validator(Input)
  .handler(async ({ data }): Promise<AiReply> => {
    const { runAiTool } = await import("@/lib/ai.server");
    return runAiTool(data);
  });
