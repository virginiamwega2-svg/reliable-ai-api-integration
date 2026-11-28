import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { ZodError } from "zod";
import { requestValidatedAiResponse } from "../src/ai-client.js";
import { ApiError } from "../src/api-error.js";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("requestValidatedAiResponse", () => {
  it("returns a validated AI response", async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          id: "response-123",
          model: "example-model",
          output_text: "Hello from the AI API"
        }),
        {
          status: 200,
          headers: { "content-type": "application/json" }
        }
      );

    const result = await requestValidatedAiResponse(
      "https://example.com/ai"
    );

    assert.equal(result.id, "response-123");
    assert.equal(result.model, "example-model");
    assert.equal(result.output_text, "Hello from the AI API");
  });

  it("rejects a successful HTTP response with an invalid structure", async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          id: 123,
          model: null,
          output_text: false
        }),
        {
          status: 200,
          headers: { "content-type": "application/json" }
        }
      );

    await assert.rejects(
      requestValidatedAiResponse("https://example.com/ai"),
      ZodError
    );
  });

  it("preserves HTTP errors instead of treating them as validation errors", async () => {
    globalThis.fetch = async () =>
      new Response("<html>Bad Gateway</html>", {
        status: 502,
        headers: { "content-type": "text/html" }
      });

    await assert.rejects(
      requestValidatedAiResponse("https://example.com/ai"),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 502);
        return true;
      }
    );
  });
});
it("supports request timeouts through the validated client", async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async (_input, init) => {
    const signal = init?.signal;

    return new Promise<Response>((_resolve, reject) => {
      if (signal?.aborted) {
        reject(signal.reason);
        return;
      }

      signal?.addEventListener(
        "abort",
        () => reject(signal.reason),
        { once: true }
      );
    });
  };

  try {
    await assert.rejects(
      requestValidatedAiResponse(
        "https://example.test/ai",
        { timeoutMs: 20 }
      ),
      (error: unknown) => {
        assert.ok(error instanceof DOMException);
        assert.equal(error.name, "TimeoutError");
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
