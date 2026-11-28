import assert from "node:assert/strict";
import test from "node:test";
import { parseResponseBody } from "../src/response-parser.js";

test("preserves timeout errors during JSON body parsing", async () => {
  const timeoutError = new DOMException(
    "The operation timed out",
    "TimeoutError"
  );

  const controller = new AbortController();

  const response = {
    headers: new Headers({
      "content-type": "application/json"
    }),
    json: async () => {
      controller.abort(timeoutError);
      throw timeoutError;
    }
  } as unknown as Response;

  await assert.rejects(
    parseResponseBody(response, controller.signal),
    (error: unknown) => error === timeoutError
  );
});

test("preserves timeout errors during text body parsing", async () => {
  const timeoutError = new DOMException(
    "The operation timed out",
    "TimeoutError"
  );

  const controller = new AbortController();

  const response = {
    headers: new Headers({
      "content-type": "text/plain"
    }),
    text: async () => {
      controller.abort(timeoutError);
      throw timeoutError;
    }
  } as unknown as Response;

  await assert.rejects(
    parseResponseBody(response, controller.signal),
    (error: unknown) => error === timeoutError
  );
});

test("returns undefined for malformed JSON when not aborted", async () => {
  const response = new Response("{invalid json", {
    headers: {
      "content-type": "application/json"
    }
  });

  assert.equal(
    await parseResponseBody(response),
    undefined
  );
});
