// OpenAI's Responses form. Nothing is kept with the provider: the conversation is sent whole each time, the model's own
// items with it.

import type { JsonValue } from "@civicsmith/found-ai-gate";
import { type Fields, isFields } from "../../src/wire.ts";
import { type Adapter, base64, bearer, count, list, parsed, shapeOf, text, uncached } from "./adapter.ts";

/** Reasoning not kept with the provider can be sent back only where it came encrypted. */
const isSendable = (item: Fields): boolean => item.type !== "reasoning" || typeof item.encrypted_content === "string";

export const openaiResponses: Adapter = {
  path: "/responses",
  headers: bearer,
  said(messages) {
    const content = messages.flatMap((message): JsonValue[] => {
      if (message.kind === "words") return [{ type: "input_text", text: message.text }];
      if (message.kind === "picture")
        return [{ type: "input_image", detail: "high", image_url: `data:image/png;base64,${base64(message.png)}` }];
      return [];
    });
    return [
      ...messages.flatMap((message): JsonValue[] =>
        message.kind === "result"
          ? [{ type: "function_call_output", call_id: message.call, output: message.text }]
          : [],
      ),
      ...(content.length === 0 ? [] : [{ role: "user", content }]),
    ];
  },
  body: ({ model, told, tools, history, most }) => ({
    model,
    ...(told === "" ? {} : { instructions: told }),
    input: history,
    ...(tools.length === 0
      ? {}
      : {
          tools: tools.map((tool) => ({
            type: "function",
            name: tool.name,
            description: tool.does,
            parameters: shapeOf(tool),
            strict: true,
          })),
        }),
    max_output_tokens: most,
    store: false,
    stream: false,
  }),
  extras: { include: ["reasoning.encrypted_content"] },
  read(given) {
    if (isFields(given.error)) return { error: given.error };
    if (!Array.isArray(given.output)) return null;
    const items = given.output.filter(isFields);
    const parts = items
      .filter(({ type }) => type === "message")
      .flatMap(({ content }) => list(content).filter(isFields));
    const calls = items
      .filter(({ type }) => type === "function_call")
      .map((item) => ({ id: text(item.call_id), tool: text(item.name), takes: parsed(item.arguments) }));
    const why = isFields(given.incomplete_details) ? given.incomplete_details.reason : null;
    const isRefused = why === "content_filter" || parts.some(({ type }) => type === "refusal");
    const usage: Fields = isFields(given.usage) ? given.usage : {};
    const details: Fields = isFields(usage.input_tokens_details) ? usage.input_tokens_details : {};
    return {
      text: parts.map((part) => (part.type === "refusal" ? text(part.refusal) : text(part.text))).join(""),
      calls,
      stopped: isRefused
        ? "refused"
        : given.status === "incomplete"
          ? "length"
          : calls.length > 0
            ? "calls"
            : "finished",
      model: typeof given.model === "string" ? given.model : null,
      usage: {
        ...uncached(usage.input_tokens, details.cached_tokens),
        cacheWrite: 0,
        output: count(usage.output_tokens),
      },
      kept: items.filter(isSendable) as unknown as readonly JsonValue[],
    };
  },
};
