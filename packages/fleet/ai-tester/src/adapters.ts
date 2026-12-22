import type { TestAdapter } from "../contract.ts";

export const TEST_ADAPTERS = Object.freeze([
  Object.freeze({ name: "openai-responses", version: 1 }),
  Object.freeze({ name: "openai-chat", version: 1 }),
  Object.freeze({ name: "anthropic-messages", version: 1 }),
] as const satisfies readonly TestAdapter[]);

export type AdapterName = (typeof TEST_ADAPTERS)[number]["name"];
