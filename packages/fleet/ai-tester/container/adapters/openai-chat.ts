// The chat completions form, as most hosts and self-hosted servers take it. Where servers differ it keeps to what the
// oldest of them take.

import type { JsonValue } from "@civicsmith/found-ai-gate";
import { type Fields, isFields } from "../../src/wire.ts";
import { type Adapter, base64, bearer, count, list, parsed, shapeOf, text, uncached } from "./adapter.ts";

/** A message's words: a text, or a list of parts of which some are texts. */
const wordsOf = (content: unknown): string =>
  typeof content === "string"
    ? content
    : list(content)
        .filter(isFields)
        .map((part) => text(part.text))
        .join("");

export const openaiChat: Adapter = {
  path: "/chat/completions",
  headers: bearer,
  said(messages) {
    const parts = messages.flatMap((message): JsonValue[] => {
      if (message.kind === "words") return [{ type: "text", text: message.text }];
      if (message.kind === "picture")
        return [{ type: "image_url", image_url: { url: `data:image/png;base64,${base64(message.png)}` } }];
      return [];
    });
    const words = messages.flatMap((message) => (message.kind === "words" ? [message.text] : []));
    return [
      ...messages.flatMap((message): JsonValue[] =>
        message.kind === "result" ? [{ role: "tool", tool_call_id: message.call, content: message.text }] : [],
      ),
      // Only a text alone is taken by every server.
      ...(parts.length === 0
        ? []
        : [{ role: "user", content: parts.length === words.length ? words.join("\n\n") : parts }]),
    ];
  },
  body: ({ model, told, tools, history }) => ({
    model,
    messages: [...(told === "" ? [] : [{ role: "system", content: told }]), ...history],
    ...(tools.length === 0
      ? {}
      : {
          tools: tools.map((tool) => ({
            type: "function",
            function: { name: tool.name, description: tool.does, parameters: shapeOf(tool) },
          })),
        }),
    stream: false,
  }),
  // The models that reason refuse the older name, and older servers the newer.
  limits: ["max_tokens", "max_completion_tokens"],
  extras: {},
  read(given) {
    if (isFields(given.error)) return { error: given.error };
    const [choice] = list(given.choices);
    if (!isFields(choice) || !isFields(choice.message)) return null;
    const { message } = choice;
    const calls = list(message.tool_calls)
      .filter(isFields)
      .map(({ id, function: called }) => {
        const { name, arguments: takes }: Fields = isFields(called) ? called : {};
        return { id: text(id), tool: text(name), takes: isFields(takes) ? (takes as JsonValue) : parsed(takes) };
      });
    const refusal = text(message.refusal);
    const isRefused = choice.finish_reason === "content_filter" || refusal !== "";
    const words = wordsOf(message.content);
    const usage: Fields = isFields(given.usage) ? given.usage : {};
    const details: Fields = isFields(usage.prompt_tokens_details) ? usage.prompt_tokens_details : {};
    return {
      text: words === "" ? refusal : words,
      calls,
      stopped: isRefused
        ? "refused"
        : choice.finish_reason === "length"
          ? "length"
          : calls.length > 0
            ? "calls"
            : "finished",
      model: typeof given.model === "string" ? given.model : null,
      usage: {
        ...uncached(usage.prompt_tokens, details.cached_tokens),
        cacheWrite: 0,
        output: count(usage.completion_tokens),
      },
      // A server refuses a message of its own back where it holds nothing.
      kept: words === "" && calls.length === 0 ? [] : [message as unknown as JsonValue],
    };
  },
};
