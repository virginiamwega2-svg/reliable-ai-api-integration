# Building Reliable AI API Integrations

A practical TypeScript project demonstrating reliable AI API integration through HTTP error handling, response parsing, runtime validation, timeout management, and automated failure testing.

## Why This Project?

An HTTP request can succeed while returning data that is unusable by an application.

Examples include:
- HTML error pages instead of JSON.
- Successful responses with unexpected structures.
- Malformed JSON.
- Network failures.
- Requests that exceed their timeout.

This project demonstrates how to handle these situations systematically.

## Technology Stack

- Node.js
- TypeScript
- Zod
- Native Fetch API
- Node.js HTTP server and test runner
- tsx

## What You Will Learn

- Normalize HTTP errors.
- Parse JSON and text responses.
- Handle malformed response bodies.
- Implement timeouts and cancellation.
- Validate untrusted API data using Zod.
- Test successful and unsuccessful API interactions.


## Project Structure

- src/ai-client.ts — validated AI client.
- src/api-client.ts — HTTP requests, errors, timeouts and cancellation.
- src/api-error.ts — normalized API error.
- src/response-parser.ts — response body parsing.
- src/response-schema.ts — Zod response schema.
- src/validate-response.ts — runtime validation.
- src/index.ts — runnable local demonstration.
- tests/ — automated test suite.
- package.json — dependencies and scripts.
- tsconfig.json — TypeScript configuration.


## Prerequisites

- Node.js with Fetch API and AbortSignal support.
- npm.

## Installation

Clone the repository from its GitHub URL, then enter the project directory.

Install dependencies:

    npm install

## Run the Demonstration

Start the local demonstration:

    npm run dev

The demo starts a local mock HTTP server. No external AI API key or paid provider account is required.

It demonstrates two scenarios:

1. A valid response that passes Zod validation.
2. An HTTP 200 response with a missing output_text field, which Zod rejects.

HTTP success does not guarantee application-level data validity.


## Testing

Run the automated test suite:

    npm test

The tests cover:

- HTTP errors, including HTML error pages.
- JSON error messages and error codes.
- Malformed JSON responses.
- Network failures.
- JSON media types.
- Request timeouts.
- Caller-provided cancellation.
- Invalid timeout values.
- Response parsing during cancellation.
- Runtime schema validation.
- Integration between the HTTP client and validated AI client.

## Type Checking and Production Build

Check TypeScript types:

    npm run typecheck

Compile the project:

    npm run build

| Command | Purpose |
|---|---|
| npm run dev | Run the local demonstration |
| npm test | Execute automated tests |
| npm run typecheck | Check TypeScript types |
| npm run build | Compile TypeScript into dist/ |


## Engineering Decisions

### 1. Separate response parsing and validation

Parsing determines whether a response body can be read. Validation determines whether the resulting data has the structure the application expects.

These are separate responsibilities.

### 2. Validate untrusted data at runtime

TypeScript types alone cannot validate data received from an external API.

Zod checks the actual response before the application relies on it.

### 3. Normalize HTTP errors

A dedicated ApiError class provides a predictable way to inspect HTTP status and available error codes.

### 4. Support timeouts and cancellation

The client supports configurable request timeouts and caller-provided cancellation signals.

When both are provided, their signals are combined so either condition can abort the request.

### 5. Test failure paths

The test suite deliberately exercises unexpected responses and failure conditions instead of checking only successful requests.

## Scope and Limitations

This is a focused reliability demonstration, not a complete production AI SDK.

- The demo uses a local mock API, not a live AI provider.
- The response schema is a normalized tutorial-specific shape, not an official provider response schema.
- Automatic retries are not implemented. Retry policies require consideration of idempotency and failure types.
- Provider-specific authentication, streaming, rate-limit orchestration, and production observability are outside the current scope.
- Passing tests does not by itself establish production readiness.


## Verified Quality Checkpoint

The current verified project checkpoint:

- TypeScript typecheck: passed.
- Automated tests: 17 passed, 0 failed.
- Production build: passed.
- Local demonstration: valid and invalid response scenarios executed successfully.

## License

MIT

