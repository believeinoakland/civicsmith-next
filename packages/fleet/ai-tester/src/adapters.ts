import type { TestCredential } from "@civicsmith/fleet-keyholder";
import type { TestAdapter } from "../contract.ts";

export const TEST_ADAPTERS = Object.freeze([
  Object.freeze({ name: "openai-responses", version: 1 }),
  Object.freeze({ name: "openai-chat", version: 1 }),
  Object.freeze({ name: "anthropic-messages", version: 1 }),
] as const satisfies readonly TestAdapter[]);

export type AdapterName = (typeof TEST_ADAPTERS)[number]["name"];

/** Where each form's calls go after the AI's address, and how they carry a key. */
export const CALLS: { readonly [N in AdapterName]: { readonly path: string; readonly credential: TestCredential } } = {
  "openai-responses": { path: "/responses", credential: "bearer" },
  "openai-chat": { path: "/chat/completions", credential: "bearer" },
  "anthropic-messages": { path: "/messages", credential: "x-api-key" },
};

/** The settings an own run may add, in each adapter's form: those known to change nothing of what a call may cost at
 *  most, and those the test itself always sets, which change nothing. */
export const SETTINGS: { readonly [N in AdapterName]: readonly string[] } = {
  "openai-responses": [
    ...["model", "stream", "store"],
    ...["reasoning", "text", "temperature", "top_p", "parallel_tool_calls", "tool_choice", "truncation"],
    ...["metadata", "user", "safety_identifier", "prompt_cache_key"],
  ],
  "openai-chat": [
    ...["model", "stream"],
    ...["reasoning", "reasoning_effort", "verbosity", "thinking", "enable_thinking", "chat_template_kwargs"],
    ...["temperature", "top_p", "top_k", "min_p", "seed", "stop", "logit_bias"],
    ...["presence_penalty", "frequency_penalty", "repetition_penalty", "parallel_tool_calls", "tool_choice"],
    ...["metadata", "user", "safety_identifier", "prompt_cache_key"],
  ],
  "anthropic-messages": [
    ...["model", "stream"],
    ...["thinking", "output_config", "temperature", "top_p", "top_k", "stop_sequences", "tool_choice", "metadata"],
  ],
};
