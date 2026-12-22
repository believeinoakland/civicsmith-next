import type { AdapterName } from "../../src/adapters.ts";
import type { Adapter } from "./adapter.ts";
import { anthropicMessages } from "./anthropic-messages.ts";
import { openaiChat } from "./openai-chat.ts";
import { openaiResponses } from "./openai-responses.ts";

export const ADAPTERS: { readonly [N in AdapterName]: Adapter } = {
  "openai-responses": openaiResponses,
  "openai-chat": openaiChat,
  "anthropic-messages": anthropicMessages,
};
