import { ApiError } from "./api-error.js";
import { parseResponseBody } from "./response-parser.js";

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

export async function request(
  url: string,
  options: RequestOptions = {}
): Promise<unknown> {
  const { timeoutMs, signal, ...fetchOptions } = options;

  let requestSignal = signal;

  if (timeoutMs !== undefined) {
    if (
      !Number.isSafeInteger(timeoutMs) ||
      timeoutMs <= 0 ||
      timeoutMs > 2 ** 32 - 1
    ) {
      throw new RangeError(
        "timeoutMs must be a positive integer no greater than 2 ** 32 - 1"
      );
    }

    const timeoutSignal = AbortSignal.timeout(timeoutMs);

    requestSignal = signal
      ? AbortSignal.any([signal, timeoutSignal])
      : timeoutSignal;
  }

  const response = await fetch(url, {
    ...fetchOptions,
    signal: requestSignal
  });

  const body = await parseResponseBody(response, requestSignal);

  if (!response.ok) {
    const errorBody =
      typeof body === "object" && body !== null
        ? body as Record<string, unknown>
        : undefined;

    const message =
      typeof errorBody?.message === "string"
        ? errorBody.message
        : `AI API request failed: ${response.status}`;

    const code =
      typeof errorBody?.code === "string"
        ? errorBody.code
        : undefined;

    throw new ApiError(message, {
      status: response.status,
      code
    });
  }

  return body;
}
