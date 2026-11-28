import { test } from "node:test";
import assert from "node:assert/strict";

import { request } from "../src/api-client.js";
import { ApiError } from "../src/api-error.js";

test("preserves HTTP 502 when the server returns HTML", async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () =>
    new Response("<html><body>Bad Gateway</body></html>", {
      status: 502,
      headers: { "content-type": "text/html" }
    });

  try {
    await assert.rejects(
      request("https://example.test/ai"),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 502);
        assert.equal(error.message, "AI API request failed: 502");
        assert.equal(error.body, undefined);
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("preserves message and code from a JSON error response", async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        message: "Invalid API request",
        code: "INVALID_REQUEST"
      }),
      {
        status: 400,
        headers: { "content-type": "application/json" }
      }
    );

  try {
    await assert.rejects(
      request("https://example.test/ai"),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 400);
        assert.equal(error.message, "Invalid API request");
        assert.equal(error.code, "INVALID_REQUEST");
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("preserves HTTP status when the JSON error body is malformed", async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () =>
    new Response('{"message": "Something went wrong"', {
      status: 500,
      headers: { "content-type": "application/json" }
    });

  try {
    await assert.rejects(
      request("https://example.test/ai"),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 500);
        assert.equal(error.message, "AI API request failed: 500");
        assert.equal(error.body, undefined);
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("preserves network errors instead of converting them to ApiError", async () => {
  const originalFetch = globalThis.fetch;
  const networkError = new TypeError("Failed to fetch");

  globalThis.fetch = async () => {
    throw networkError;
  };

  try {
    await assert.rejects(
      request("https://example.test/ai"),
      (error: unknown) => {
        assert.equal(error, networkError);
        assert.equal(error instanceof ApiError, false);
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("parses JSON responses using the application/problem+json media type", async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        message: "Resource not found",
        code: "RESOURCE_NOT_FOUND"
      }),
      {
        status: 404,
        headers: { "content-type": "application/problem+json" }
      }
    );

  try {
    await assert.rejects(
      request("https://example.com/ai"),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 404);
        assert.equal(error.message, "Resource not found");
        assert.equal(error.code, "RESOURCE_NOT_FOUND");
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("aborts a request when its timeout is reached", async () => {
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
      request("https://example.test/ai", { timeoutMs: 20 }),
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

test("preserves caller-provided cancellation", async () => {
  const originalFetch = globalThis.fetch;
  const controller = new AbortController();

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
    const pendingRequest = request(
      "https://example.test/ai",
      {
        signal: controller.signal,
        timeoutMs: 5000
      }
    );

    controller.abort();

    await assert.rejects(
      pendingRequest,
      (error: unknown) => {
        assert.ok(error instanceof DOMException);
        assert.equal(error.name, "AbortError");
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("rejects invalid timeout values", async () => {
  await assert.rejects(
    request("https://example.test/ai", { timeoutMs: 0 }),
    RangeError
  );

  await assert.rejects(
    request("https://example.test/ai", { timeoutMs: -100 }),
    RangeError
  );

  await assert.rejects(
    request("https://example.test/ai", { timeoutMs: 1.5 }),
    RangeError
  );

  await assert.rejects(
    request("https://example.test/ai", { timeoutMs: Infinity }),
    RangeError
  );

  await assert.rejects(
    request("https://example.test/ai", { timeoutMs: NaN }),
    RangeError
  );

  await assert.rejects(
    request("https://example.test/ai", {
      timeoutMs: 2 ** 32
    }),
    RangeError
  );
});
