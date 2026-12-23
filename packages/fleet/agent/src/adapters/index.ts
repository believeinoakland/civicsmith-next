import type { Adapter } from "../../contract.ts";
import { openaiChat, workersAi } from "./chat.ts";
import { anthropicMessages } from "./messages.ts";
import { programs } from "./programs.ts";
import { openaiChatgpt, openaiResponses } from "./responses.ts";

export const ADAPTERS: readonly Adapter[] = Object.freeze(
  [openaiResponses, openaiChat, anthropicMessages, openaiChatgpt, workersAi, ...programs].map((one) =>
    Object.freeze({ ...one, engines: Object.freeze([...one.engines]) }),
  ),
);
