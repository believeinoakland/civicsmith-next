import type { Adapter } from "../../contract.ts";
import { openaiChat, workersAi } from "./chat.ts";
import { anthropicMessages, MESSAGES_HOME } from "./messages.ts";
import { programs } from "./programs.ts";
import { openaiChatgpt, openaiResponses, RESPONSES_HOME } from "./responses.ts";

export const ADAPTERS: readonly Adapter[] = Object.freeze(
  [openaiResponses, openaiChat, anthropicMessages, openaiChatgpt, workersAi, ...programs].map((one) =>
    Object.freeze({ ...one, engines: Object.freeze([...one.engines]) }),
  ),
);

/** Where the provider whose form it is takes it, for an account called with no gateway between, by the adapter's name.
 *  One not here goes only to an address that is stated. */
export const HOMES: ReadonlyMap<string, string> = new Map([
  [openaiResponses.name, RESPONSES_HOME],
  [anthropicMessages.name, MESSAGES_HOME],
]);
