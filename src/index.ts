import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import { requestValidatedAiResponse } from "./ai-client.js";

const server = createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");

  if (req.url === "/success") {
    res.writeHead(200);
    res.end(
      JSON.stringify({
        id: "response-demo-001",
        model: "demo-model",
        output_text: "Your order has been confirmed."
      })
    );
    return;
  }

  if (req.url === "/invalid") {
    res.writeHead(200);
    res.end(
      JSON.stringify({
        id: "response-demo-002",
        model: "demo-model"
      })
    );
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ message: "Route not found" }));
});

async function main(): Promise<void> {
  server.listen(0, "127.0.0.1");

  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    console.log("\n--- Reliable AI API Integration Demo ---\n");

    console.log("1. Testing a valid response:");

    const result = await requestValidatedAiResponse(
      `${baseUrl}/success`
    );

    console.log("Validated response:", result);

    console.log("\n2. Testing an invalid response:");

    try {
      await requestValidatedAiResponse(`${baseUrl}/invalid`);
    } catch (error) {
      if (error instanceof Error) {
        console.log("Validation correctly rejected the response:");
        console.log(error.message);
      } else {
        console.log("An unexpected error occurred:", error);
      }
    }
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });
  }
}

main().catch((error: unknown) => {
  console.error("Demo failed:", error);
  process.exitCode = 1;
});
