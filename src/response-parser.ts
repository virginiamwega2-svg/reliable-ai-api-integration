export async function parseResponseBody(
  response: Response,
  signal?: AbortSignal | null
): Promise<unknown> {
  const contentType =
    response.headers.get("content-type") ?? "";

  const isJson =
    /^application\/(?:json|[\w.-]+\+json)(?:\s*;|$)/i.test(
      contentType.trim()
    );

  if (isJson) {
    try {
      return await response.json();
    } catch (error) {
      if (signal?.aborted) {
        throw signal.reason ?? error;
      }

      return undefined;
    }
  }

  if (contentType.toLowerCase().includes("text/")) {
    try {
      return await response.text();
    } catch (error) {
      if (signal?.aborted) {
        throw signal.reason ?? error;
      }

      return undefined;
    }
  }

  return undefined;
}
