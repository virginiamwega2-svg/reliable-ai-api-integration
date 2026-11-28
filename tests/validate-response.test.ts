import { test } from "node:test";
import assert from "node:assert/strict";

import { ZodError } from "zod";
import { validateAiResponse } from "../src/validate-response.ts";

test("accepts a valid AI response", () => {
  const result = validateAiResponse({
    id: "response_123",
    model: "example-model",
    output_text: "Your request was successful."
  });

  assert.equal(result.id, "response_123");
  assert.equal(result.model, "example-model");
  assert.equal(result.output_text, "Your request was successful.");
});

test("rejects an AI response with an invalid structure", () => {
  assert.throws(
    () =>
      validateAiResponse({
        id: 123,
        model: null,
        output_text: false
      }),
    ZodError
  );
});
