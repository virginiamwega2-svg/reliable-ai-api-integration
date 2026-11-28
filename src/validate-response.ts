import {
  aiResponseSchema,
  type AiResponse
} from "./response-schema.js";

export function validateAiResponse(
  data: unknown
): AiResponse {
  return aiResponseSchema.parse(data);
}
