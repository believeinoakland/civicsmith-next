// The chat completions form, as most hosts and self-hosted servers take it, and the like of it by which the hosting
// platform's own AI is asked. Where servers differ it keeps to what the oldest of them take, and the list's settings
// say where more is taken. Read on 23 December 2026: https://docs.z.ai/api-reference/llm/chat-completion and
// https://docs.z.ai/guides/tools/web-search; https://openrouter.ai/docs/guides/features/server-tools/web-search;
// https://developers.cloudflare.com/workers-ai/features/function-calling/traditional/ and .../features/json-mode/.

import type { JsonValue, Message } from "@civicsmith/found-ai-gate";
import type { Adapter, Answered, Asking, OwnSearch } from "../../contract.ts";
import { count, type Fields, fieldsIn, isFields, isText, json, list, parsed, text, under } from "../values.ts";
import { BROKEN, guarded, refusalOf } from "./refusals.ts";
import { addedBy, isFlag, isOneOf, ownOf, readsSettings, searchIn, type Taken } from "./settings.ts";
import {
  costIn,
  eventsOf,
  isStream,
  isThere,
  metered,
  modelOf,
  mostWritten,
  pngAddress,
  resultOf,
  sentOf,
  takesOf,
  toldWithForm,
  toolsAs,
} from "./shared.ts";

/** The two ways in which hosts of this form offer a search of their own. In the first the results stand beside the
 *  answer; in the second they are its citations, each with its address. */
const SEARCH_TOOLS = ["web_search", "openrouter:web_search"] as const;

const TAKEN: Taken = {
  own: {
    stream: isFlag,
    /** The field that bounds what may be written, `null` where the provider names none. */
    bound: isOneOf("max_tokens", "max_completion_tokens", null),
    strict: isFlag,
    structured: isFlag,
    end_user: isOneOf("user", "safety_identifier"),
    search_tool: isOneOf(...SEARCH_TOOLS),
  },
  fields: [
    ...["reasoning", "reasoning_effort", "verbosity", "thinking", "enable_thinking", "chat_template_kwargs"],
    ...["temperature", "top_p", "top_k", "min_p", "seed", "stop", "logit_bias"],
    ...["presence_penalty", "frequency_penalty", "repetition_penalty", "parallel_tool_calls", "prompt_cache_key"],
  ],
};
const BUILT_IN_TAKEN: Taken = {
  own: { structured: isFlag },
  fields: [
    ...["reasoning_effort", "chat_template_kwargs", "temperature", "top_p", "top_k", "seed"],
    ...["presence_penalty", "frequency_penalty", "repetition_penalty"],
  ],
};

function said(messages: readonly Message[]): readonly JsonValue[] {
  const parts = messages.flatMap((message): JsonValue[] => {
    if (message.kind === "words") return [{ type: "text", text: message.text }];
    if (message.kind === "picture") return [{ type: "image_url", image_url: { url: pngAddress(message.png) } }];
    return [];
  });
  const words = messages.flatMap((message) => (message.kind === "words" ? [message.text] : []));
  const results = messages.flatMap((message): JsonValue[] =>
    message.kind === "result" ? [{ role: "tool", tool_call_id: message.call, content: message.text }] : [],
  );
  // Only a text alone is taken by every server.
  const content = parts.length === words.length ? words.join("\n\n") : parts;
  return [...results, ...(parts.length === 0 ? [] : [{ role: "user", content }])];
}

const conversation = ({ turns }: Asking, told: string): readonly JsonValue[] => [
  ...(told === "" ? [] : [{ role: "system", content: told }]),
  ...turns.flatMap((turn) => (turn.from === "us" ? said(turn.messages) : turn.kept)),
];

function searchTool(settings: JsonValue, most: number): readonly JsonValue[] {
  const by = ownOf(settings).search_tool;
  if (most <= 0 || searchOf(settings) === "none") return [];
  return by === "web_search"
    ? [{ type: by, web_search: { enable: "True", search_engine: "search-prime", search_result: "True" } }]
    : [{ type: text(by), parameters: { engine: "native", max_uses: Math.floor(most) } }];
}
/** An AI of which the settings do not say how its search is asked for has none in this form. */
const searchOf: Adapter["search"] = (settings) => (isText(ownOf(settings).search_tool) ? searchIn(settings) : "none");

function bodyOf(asking: Asking): { readonly [field: string]: JsonValue } {
  const { model, settings, told, tools, answer, endUser, mostSearches } = asking;
  const own = ownOf(settings);
  const isHeld = answer !== null && own.structured === true;
  const bound = own.bound === undefined ? "max_tokens" : own.bound;
  const offered: readonly JsonValue[] = [
    ...toolsAs(tools, ({ name, purpose, takes, whole }) => ({
      type: "function",
      function: {
        name,
        description: purpose,
        parameters: takes,
        ...(whole && own.strict === true ? { strict: true } : {}),
      },
    })),
    ...searchTool(settings, mostSearches),
  ];
  const isStreamed = own.stream === true;
  return {
    ...addedBy(TAKEN, settings),
    model,
    messages: conversation(asking, isHeld ? told : toldWithForm(told, answer)),
    ...(offered.length === 0 ? {} : { tools: offered }),
    ...(isHeld
      ? { response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema: answer } } }
      : {}),
    ...(isText(bound) ? { [bound]: mostWritten(asking) } : {}),
    ...(endUser !== null && isText(own.end_user) ? { [own.end_user]: endUser } : {}),
    stream: isStreamed,
    ...(isStreamed ? { stream_options: { include_usage: true } } : {}),
  };
}

/** A message's words: a text, or a list of parts of which some are texts. */
const wordsOf = (content: unknown): string =>
  isText(content)
    ? content
    : fieldsIn(content)
        .map((part) => text(part.text))
        .join("");

/** The searches made, as far as the form tells: that one was, once for all that came back, and never its words. */
function searchedIn(given: Fields, message: Fields): readonly OwnSearch[] {
  const cited = fieldsIn(message.annotations)
    .filter(({ type }) => type === "url_citation")
    .map((one) => under(one, "url_citation"));
  const all = [
    ...fieldsIn(given.web_search).map((one) => resultOf(one, { address: "link", title: "title", says: "content" })),
    ...cited.map((one) => resultOf(one, { address: "url", title: "title", says: "content" })),
  ].filter(isThere);
  const results = [...new Map(all.map((one) => [one.address, one])).values()];
  return results.length === 0 ? [] : [{ words: null, engine: null, came: "answered", results }];
}

function readCompletion(given: Fields): Answered | null {
  const [choice] = list(given.choices);
  if (!isFields(choice) || !isFields(choice.message)) return null;
  const { message } = choice;
  const calls = fieldsIn(message.tool_calls).map(({ id, function: called }) => {
    const { name, arguments: takes }: Fields = isFields(called) ? called : {};
    return { id: text(id), tool: text(name), takes: takesOf(takes) };
  });
  const refusal = text(message.refusal);
  const why = text(choice.finish_reason);
  const isRefused = ["content_filter", "sensitive"].includes(why) || refusal !== "";
  const isCut = ["length", "model_context_window_exceeded"].includes(why);
  const words = wordsOf(message.content);
  const usage = under(given, "usage");
  const searches = under(usage, "server_tool_use_details").web_search_requests;
  return {
    text: words === "" ? refusal : words,
    calls: isRefused || isCut ? [] : calls,
    searched: searchedIn(given, message),
    stopped: isRefused ? "refused" : isCut ? "length" : calls.length > 0 ? "calls" : "finished",
    model: modelOf(given),
    metered: metered({
      ...sentOf(usage.prompt_tokens, under(usage, "prompt_tokens_details")),
      output: count(usage.completion_tokens),
      search: count(searches),
    }),
    cost: costIn(usage),
    // A server refuses a message of its own back where it holds nothing.
    kept: words === "" && calls.length === 0 ? [] : [json(message)],
  };
}

/** The completion that a stream's pieces make; nothing where it broke off. */
function wholeOf(body: string): unknown {
  const whole: Record<string, unknown> = {};
  const message: Record<string, unknown> = { role: "assistant" };
  const calls: { id: string; type: "function"; function: { name: string; arguments: string } }[] = [];
  const annotations: unknown[] = [];
  let why: unknown = null;
  for (const piece of eventsOf(body)) {
    if (piece.error !== undefined && piece.error !== null) return piece;
    for (const name of ["model", "usage", "web_search"])
      if (piece[name] !== undefined && piece[name] !== null) whole[name] = piece[name];
    const [choice] = list(piece.choices);
    if (!isFields(choice)) continue;
    const delta = under(choice, "delta");
    for (const name of ["content", "refusal", "reasoning_content", "reasoning"])
      if (isText(delta[name])) message[name] = text(message[name]) + delta[name];
    if (Array.isArray(delta.reasoning_details))
      message.reasoning_details = [...list(message.reasoning_details), ...delta.reasoning_details];
    annotations.push(...list(delta.annotations));
    for (const [at, { index, id, function: called }] of fieldsIn(delta.tool_calls).entries()) {
      const place = count(index) ?? at;
      calls[place] ??= { id: "", type: "function", function: { name: "", arguments: "" } };
      const call = calls[place];
      const { name, arguments: takes }: Fields = isFields(called) ? called : {};
      if (call.id === "") call.id = text(id);
      if (call.function.name === "") call.function.name = text(name);
      call.function.arguments += text(takes);
    }
    why = choice.finish_reason ?? why;
  }
  if (why === null) return undefined;
  const said = calls.filter(isFields);
  if (said.length > 0) message.tool_calls = said;
  if (annotations.length > 0) message.annotations = annotations;
  return { ...whole, choices: [{ message, finish_reason: why }] };
}

export const openaiChat: Adapter = {
  name: "openai-chat",
  version: 1,
  by: "request",
  pictures: true,
  settings: readsSettings(TAKEN),
  search: searchOf,
  engines: [],
  write: (asking) => ({
    by: "request",
    path: "/chat/completions",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(bodyOf(asking)),
  }),
  read: (came) => {
    if (came.by !== "request") return BROKEN;
    if (came.status >= 400) return refusalOf(came);
    return guarded(came, isStream(came) ? wholeOf(came.body) : parsed(came.body), readCompletion);
  },
};

/** An answer of the platform's own: a completion, from its newer models; or the words and calls by themselves, whose
 *  calls have no ids. */
function readBuiltIn(given: Fields): Answered | null {
  const answer = isFields(given.result) ? given.result : given;
  if (Array.isArray(answer.choices)) return readCompletion(answer);
  const { response, tool_calls: called } = answer;
  if (response === undefined && called === undefined) return null;
  // An answer held to a schema comes as the value itself.
  const words = isText(response)
    ? response
    : response === undefined || response === null
      ? ""
      : JSON.stringify(response);
  const calls = fieldsIn(called).map((call, at) => {
    const by = isFields(call.function) ? call.function : call;
    return { id: text(call.id) || `call-${at}`, tool: text(by.name), takes: takesOf(by.arguments) };
  });
  const usage = under(answer, "usage");
  const message = {
    role: "assistant",
    content: words,
    ...(calls.length === 0
      ? {}
      : {
          tool_calls: calls.map(({ id, tool, takes }) => ({
            id,
            type: "function",
            function: { name: tool, arguments: JSON.stringify(takes) },
          })),
        }),
  };
  return {
    text: words,
    calls,
    searched: [],
    // It says neither why it stopped nor which model answered.
    stopped: calls.length > 0 ? "calls" : "length_unknown",
    model: modelOf(answer),
    metered: metered({
      ...sentOf(usage.prompt_tokens, under(usage, "prompt_tokens_details")),
      output: count(usage.completion_tokens),
    }),
    cost: null,
    kept: words === "" && calls.length === 0 ? [] : [json(message)],
  };
}

// canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
export const workersAi: Adapter = {
  name: "workers-ai",
  version: 1,
  by: "request",
  pictures: true,
  settings: readsSettings(BUILT_IN_TAKEN),
  search: () => "none",
  engines: [],
  write(asking) {
    const { model, settings, told, tools, answer } = asking;
    const isHeld = answer !== null && ownOf(settings).structured === true;
    const body = {
      ...addedBy(BUILT_IN_TAKEN, settings),
      messages: conversation(asking, isHeld ? told : toldWithForm(told, answer)),
      ...(tools.length === 0
        ? {}
        : {
            tools: toolsAs(tools, ({ name, purpose, takes }) => ({
              type: "function",
              function: { name, description: purpose, parameters: takes },
            })),
          }),
      ...(isHeld ? { response_format: { type: "json_schema", json_schema: answer } } : {}),
      max_tokens: mostWritten(asking),
      stream: false,
    };
    return {
      by: "request",
      path: `/ai/run/${model}`,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    };
  },
  read: (came) => {
    if (came.by !== "request") return BROKEN;
    return came.status >= 400 ? refusalOf(came) : guarded(came, parsed(came.body), readBuiltIn);
  },
};
