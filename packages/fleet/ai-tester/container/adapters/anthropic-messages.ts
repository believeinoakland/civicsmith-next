// Anthropic's Messages form.

import type { JsonValue } from "@civicsmith/found-ai-gate";
import { type Fields, isFields } from "../../src/wire.ts";
import { type Adapter, base64, count, shapeOf, text } from "./adapter.ts";

/** What each reason to stop means; any other is an end. */
const STOPPED: { readonly [reason: string]: "calls" | "length" | "refused" } = {
  tool_use: "calls",
  max_tokens: "length",
  model_context_window_exceeded: "length",
  refusal: "refused",
};

export const anthropicMessages: Adapter = {
  path: "/messages",
  headers: (key) => ({ "anthropic-version": "2023-06-01", ...(key === null ? {} : { "x-api-key": key }) }),
  said: (messages) => [
    {
      role: "user",
      content: messages.map((message): JsonValue => {
        if (message.kind === "words") return { type: "text", text: message.text };
        if (message.kind === "result") return { type: "tool_result", tool_use_id: message.call, content: message.text };
        return { type: "image", source: { type: "base64", media_type: "image/png", data: base64(message.png) } };
      }),
    },
  ],
  body: ({ model, told, tools, history, most }) => ({
    model,
    ...(told === "" ? {} : { system: told }),
    messages: history,
    ...(tools.length === 0
      ? {}
      : { tools: tools.map((tool) => ({ name: tool.name, description: tool.does, input_schema: shapeOf(tool) })) }),
    max_tokens: most,
    stream: false,
  }),
  extras: {},
  read(given) {
    if (isFields(given.error)) return { error: given.error };
    if (!Array.isArray(given.content)) return null;
    const blocks = given.content.filter(isFields);
    const calls = blocks
      .filter(({ type }) => type === "tool_use")
      .map((block) => ({ id: text(block.id), tool: text(block.name), takes: (block.input ?? null) as JsonValue }));
    const usage: Fields = isFields(given.usage) ? given.usage : {};
    return {
      text: blocks
        .filter(({ type }) => type === "text")
        .map((block) => text(block.text))
        .join(""),
      calls,
      stopped: STOPPED[text(given.stop_reason)] ?? (calls.length > 0 ? "calls" : "finished"),
      model: typeof given.model === "string" ? given.model : null,
      usage: {
        input: count(usage.input_tokens),
        cacheRead: count(usage.cache_read_input_tokens) ?? 0,
        cacheWrite: count(usage.cache_creation_input_tokens) ?? 0,
        output: count(usage.output_tokens),
      },
      kept: blocks.length === 0 ? [] : [{ role: "assistant", content: blocks as unknown as readonly JsonValue[] }],
    };
  },
};
