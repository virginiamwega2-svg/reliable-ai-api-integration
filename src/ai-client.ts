import {
  request,
  type RequestOptions
} from "./api-client.js";

import { validateAiResponse } from "./validate-response.js";
import type { AiResponse } from "./response-schema.js";

export async function requestValidatedAiResponse(
  url: string,
  options: RequestOptions = {}
): Promise<AiResponse> {
  const data = await request(url, options);

  return validateAiResponse(data);
}
