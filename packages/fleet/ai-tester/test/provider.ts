// Stand-in providers: each reads a request in its own form and answers in it, as its provider's pages describe. None is a
// real one, and every key is made up.

import type { JsonValue } from "@civicsmith/found-ai-gate";
import type { Sender } from "../container/caller.ts";
import type { AdapterName } from "../src/adapters.ts";

export const KEY = "sk-made-up-0123456789";

type Loose = { readonly [field: string]: any };
/** What a request asks, whatever its form: everything said so far by our side, the last of it, and what it may write. */
export type Heard = {
  readonly url: string;
  readonly headers: { readonly [name: string]: string };
  readonly body: Loose;
  readonly told: string;
  readonly said: readonly string[];
  readonly results: number;
  readonly pictures: number;
  readonly tools: readonly string[];
  readonly most: number;
};
export type Says = {
  readonly text?: string;
  readonly calls?: readonly (readonly [tool: string, takes: JsonValue])[];
  readonly stopped?: "length" | "refused";
  readonly model?: string;
  readonly input?: number;
  readonly output?: number;
  readonly cached?: number;
  /** Of what was sent, what was written to a cache unasked: as is usual, and to be kept there for long. */
  readonly written?: readonly [usual: number, long: number];
  /** Leaves what was used unsaid. */
  readonly uncounted?: boolean;
};
export type Behaves = (heard: Heard, call: number) => Says | Response | Promise<Says | Response>;

export const PATHS: { readonly [N in AdapterName]: string } = {
  "openai-responses": "/responses",
  "openai-chat": "/chat/completions",
  "anthropic-messages": "/messages",
};

const items = (v: unknown): readonly Loose[] => (Array.isArray(v) ? v : []);

const HEARS: { readonly [N in AdapterName]: (body: Loose) => Omit<Heard, "url" | "headers" | "body"> } = {
  "openai-responses": (body) => {
    const parts = items(body.input).flatMap((item) => (item.role === "user" ? items(item.content) : []));
    return {
      told: body.instructions ?? "",
      said: parts.filter(({ type }) => type === "input_text").map(({ text }) => text),
      results: items(body.input).filter(({ type }) => type === "function_call_output").length,
      pictures: parts.filter(({ type }) => type === "input_image").length,
      tools: items(body.tools).map(({ name }) => name),
      most: body.max_output_tokens,
    };
  },
  "openai-chat": (body) => {
    const users = items(body.messages).filter(({ role }) => role === "user");
    const parts = users.flatMap(({ content }) =>
      typeof content === "string" ? [{ type: "text", text: content } as Loose] : items(content),
    );
    return {
      told: items(body.messages).find(({ role }) => role === "system")?.content ?? "",
      said: parts.filter(({ type }) => type === "text").map(({ text }) => text),
      results: items(body.messages).filter(({ role }) => role === "tool").length,
      pictures: parts.filter(({ type }) => type === "image_url").length,
      tools: items(body.tools).map((tool) => tool.function.name),
      most: body.max_tokens ?? body.max_completion_tokens,
    };
  },
  "anthropic-messages": (body) => {
    const parts = items(body.messages).flatMap(({ role, content }) => (role === "user" ? items(content) : []));
    return {
      told: body.system ?? "",
      said: parts.filter(({ type }) => type === "text").map(({ text }) => text),
      results: parts.filter(({ type }) => type === "tool_result").length,
      pictures: parts.filter(({ type }) => type === "image").length,
      tools: items(body.tools).map(({ name }) => name),
      most: body.max_tokens,
    };
  },
};

const SAYS: { readonly [N in AdapterName]: (says: Says, call: number) => Loose } = {
  "openai-responses": ({ text, calls = [], stopped, model = "model-1", uncounted, ...used }, call) => ({
    id: `resp_${call}`,
    model,
    status: stopped === "length" ? "incomplete" : "completed",
    error: null,
    incomplete_details: stopped === "length" ? { reason: "max_output_tokens" } : null,
    output: [
      { type: "reasoning", id: `rs_${call}`, summary: [], encrypted_content: `thought-${call}` },
      ...(text === undefined
        ? []
        : [
            {
              type: "message",
              role: "assistant",
              content: [stopped === "refused" ? { type: "refusal", refusal: text } : { type: "output_text", text }],
            },
          ]),
      ...calls.map(([name, takes], n) => ({
        type: "function_call",
        call_id: `call_${call}_${n}`,
        name,
        arguments: typeof takes === "string" ? takes : JSON.stringify(takes),
      })),
    ],
    ...(uncounted
      ? {}
      : {
          usage: {
            input_tokens: used.input ?? 100,
            input_tokens_details: { cached_tokens: used.cached ?? 0 },
            output_tokens: used.output ?? 20,
          },
        }),
  }),
  "openai-chat": ({ text, calls = [], stopped, model = "model-1", uncounted, ...used }, call) => ({
    id: `chat_${call}`,
    model,
    choices: [
      {
        index: 0,
        finish_reason: stopped === "length" ? "length" : calls.length > 0 ? "tool_calls" : "stop",
        message: {
          role: "assistant",
          content: stopped === "refused" ? null : (text ?? null),
          refusal: stopped === "refused" ? text : null,
          ...(calls.length === 0
            ? {}
            : {
                tool_calls: calls.map(([name, takes], n) => ({
                  id: `call_${call}_${n}`,
                  type: "function",
                  function: { name, arguments: typeof takes === "string" ? takes : JSON.stringify(takes) },
                })),
              }),
        },
      },
    ],
    ...(uncounted
      ? {}
      : {
          usage: {
            prompt_tokens: used.input ?? 100,
            prompt_tokens_details: { cached_tokens: used.cached ?? 0 },
            completion_tokens: used.output ?? 20,
          },
        }),
  }),
  "anthropic-messages": (
    { text, calls = [], stopped, model = "model-1", uncounted, written: [usual, long] = [0, 0], ...used },
    call,
  ) => ({
    id: `msg_${call}`,
    type: "message",
    role: "assistant",
    model,
    stop_reason:
      stopped === "length"
        ? "max_tokens"
        : stopped === "refused"
          ? "refusal"
          : calls.length > 0
            ? "tool_use"
            : "end_turn",
    content: [
      ...(text === undefined ? [] : [{ type: "text", text }]),
      ...calls.map(([name, input], n) => ({ type: "tool_use", id: `call_${call}_${n}`, name, input })),
    ],
    ...(uncounted
      ? {}
      : {
          usage: {
            input_tokens: (used.input ?? 100) - (used.cached ?? 0) - usual - long,
            cache_read_input_tokens: used.cached ?? 0,
            cache_creation_input_tokens: usual + long,
            cache_creation: { ephemeral_5m_input_tokens: usual, ephemeral_1h_input_tokens: long },
            output_tokens: used.output ?? 20,
          },
        }),
  }),
};

/** One that uses a tool where it is given any, and then answers with nothing the gate can take. */
export const plain: Behaves = ({ tools, results }) =>
  tools.length > 0 && results === 0 ? { calls: [["search", { words: "the contract" }]] } : { text: "{}" };

export const refusal = (status: number, error: Loose, headers: Record<string, string> = {}): Response =>
  new Response(JSON.stringify({ error }), { status, headers });

export function provider(form: AdapterName, behaves: Behaves = plain) {
  const heard: Heard[] = [];
  const send: Sender = async (url, { headers, body, signal }) => {
    const read = JSON.parse(body) as Loose;
    const call = heard.length;
    const one: Heard = { url, headers, body: read, ...HEARS[form](read) };
    heard.push(one);
    const broken = new Promise<never>((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
    const says = await Promise.race([behaves(one, call), broken]);
    return says instanceof Response ? says : Response.json(SAYS[form](says, call));
  };
  return { form, heard, send };
}
