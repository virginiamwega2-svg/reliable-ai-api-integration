import { z } from "zod";

export const aiResponseSchema = z.object({
  id: z.string().min(1),
  model: z.string().min(1),
  output_text: z.string()
});

export type AiResponse = z.infer<typeof aiResponseSchema>;
