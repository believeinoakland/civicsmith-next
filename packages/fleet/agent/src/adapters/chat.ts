// The chat completions form, as most hosts and self-hosted servers take it, and the like of it by which the hosting
// platform's own AI is asked. Where servers differ it keeps to what the oldest of them take, and the list's settings
// say where more is taken. Read on 23 December 2026: https://docs.z.ai/api-reference/llm/chat-completion and
// https://docs.z.ai/guides/tools/web-search; https://openrouter.ai/docs/guides/features/server-tools/web-search and
// https://openrouter.ai/docs/api/reference/errors-and-debugging; https://docs.mistral.ai/openapi.yaml;
// https://developers.openai.com/api/docs/guides/your-data, on `store`;
// https://developers.cloudflare.com/workers-ai/features/function-calling/traditional/ and .../features/json-mode/.

import type { JsonValue, Message } from "@civicsmith/found-ai-gate";
import type { Adapter, Answered, Asking, OwnSearch, Turn, Unread } from "../../contract.ts";
import { count, type Fields, fieldsIn, isFields, isText, json, list, parsed, text, under } from "../values.ts";
import { BROKEN, guarded, refusalOf } from "./refusals.ts";
import { addedBy, isFlag, isOneOf, ownOf, readsSettings, searchIn, type Taken } from "./settings.ts";
import {
  argumentsBack,
  bodyText,
  type Call,
  costIn,
  eventsOf,
  idsOf,
  isStream,
  isThere,
  known,
  metered,
  modelOf,
  mostWritten,
  nameBack,
  pictureAddress,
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
    /** `null` where the provider refuses a request with `store` in it, as Mistral does, whose form is closed. Everywhere
     *  else it is asked to keep nothing, since what is refused is seen, and what is kept is not. */
    store: isOneOf(null),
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
    if (message.kind === "picture") return [{ type: "image_url", image_url: { url: pictureAddress(message) } }];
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

/** The turns, with those of ours that follow one another as one: an answer with nothing to send back leaves two, and the
 *  templates of many models refuse two of a user's in a row. */
const joined = (turns: readonly Turn[]): readonly Turn[] =>
  turns.reduce<readonly Turn[]>((before, turn) => {
    const last = before.at(-1);
    return turn.from === "us" && last?.from === "us"
      ? [...before.slice(0, -1), { from: "us", messages: [...last.messages, ...turn.messages] }]
      : [...before, turn];
  }, []);

const conversation = ({ turns }: Asking, told: string): readonly JsonValue[] => [
  ...(told === "" ? [] : [{ role: "system", content: told }]),
  ...joined(turns).flatMap((turn) => (turn.from === "us" ? said(turn.messages) : turn.kept)),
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
    ...(own.store === null ? {} : { store: false }),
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

/** More searches than any leave allows, so that no figure a provider states can make a list without end. */
const SEARCHES_MOST = 100;

/** The searches made, as far as the form tells, and never their words: as many as the provider counts, `stated`, or one
 *  where only results show it. Which search brought which result it does not say, so the first is given them all. */
function searchedIn(given: Fields, message: Fields, stated: number | null): readonly OwnSearch[] {
  const cited = fieldsIn(message.annotations)
    .filter(({ type }) => type === "url_citation")
    .map((one) => under(one, "url_citation"));
  const all = [
    ...fieldsIn(given.web_search).map((one) => resultOf(one, { address: "link", title: "title", says: "content" })),
    ...cited.map((one) => resultOf(one, { address: "url", title: "title", says: "content" })),
  ].filter(isThere);
  const results = [...new Map(all.map((one) => [one.address, one])).values()];
  const made = Math.min(SEARCHES_MOST, Math.max(stated ?? 0, results.length === 0 ? 0 : 1));
  return Array.from({ length: made }, (_, at) => ({
    words: null,
    engine: null,
    came: "answered",
    results: at === 0 && results.length > 0 ? results : null,
  }));
}

/** What each reason to stop means. One not here, or none, leaves it unknown whether the answer is whole. */
const STOPPED: { readonly [reason: string]: "finished" | "length" | "refused" | "broke_off" } = {
  stop: "finished",
  // Together's, beside `stop`, in `chat_completion.py` of its own SDK (`together` 3.7.0).
  eos: "finished",
  tool_calls: "finished",
  function_call: "finished",
  length: "length",
  model_length: "length",
  model_context_window_exceeded: "length",
  content_filter: "refused",
  sensitive: "refused",
  error: "broke_off",
  network_error: "broke_off",
  insufficient_system_resource: "broke_off",
};

/** Google says more behind the word of its filter, as in `content_filter: RECITATION`. No other word is taken by its
 *  beginning, so that no answer is held for whole by one not known here. */
const whyOf = (reason: string): (typeof STOPPED)[string] | undefined =>
  known(STOPPED, reason.startsWith("content_filter:") ? "content_filter" : reason);

/** What was written, the AI's thinking with it: some servers count that in their total alone, so all of the total that was
 *  not sent counts as written where that is more. */
function writtenOf({ prompt_tokens, completion_tokens, total_tokens }: Fields): number | null {
  const [sent, written, all] = [count(prompt_tokens), count(completion_tokens), count(total_tokens)];
  return sent === null || written === null || all === null ? written : Math.max(written, all - sent);
}

/** A message as it is sent back, its calls so that no server refuses the next request for how the AI wrote them. An empty
 *  list of calls is left out, which some refuse too. */
function sendable({ tool_calls: called, ...message }: Fields, calls: readonly Call[]): Fields {
  if (calls.length === 0) return message;
  const tool_calls = fieldsIn(called).map((call, at) => {
    const own = under(call, "function");
    const written = { ...own, name: nameBack(text(own.name)), arguments: argumentsBack(own.arguments) };
    return { ...call, id: calls[at]?.id, function: written };
  });
  if (!Array.isArray(message.reasoning_details)) return { ...message, tool_calls };
  // OpenRouter puts Google's signature of a call here, under the call's id, so it takes the id that the call goes back
  // by. Of several calls that came with one id, each has the entry of its place among them, and the last any more.
  const came = fieldsIn(called).map(({ id }) => text(id));
  const taken = new Map<string, number>();
  const reasoning_details = message.reasoning_details.map((entry: unknown) => {
    const id = isFields(entry) ? text(entry.id) : "";
    const own = calls.filter((_, at) => id !== "" && came[at] === id);
    const nth = taken.get(id) ?? 0;
    taken.set(id, nth + 1);
    const call = own[Math.min(nth, own.length - 1)];
    return isFields(entry) && call !== undefined ? { ...entry, id: call.id } : entry;
  });
  return { ...message, tool_calls, reasoning_details };
}

function readCompletion(given: Fields, turns: readonly Turn[]): Answered | Unread | null {
  const [choice] = list(given.choices);
  if (!isFields(choice)) return null;
  const reason = text(choice.finish_reason);
  const why = whyOf(reason);
  // One cut in its thinking, or stopped by a filter, may have nothing to say, and some then leave the message out. So may
  // one whose call Google could not read, as in `function_call_filter: MALFORMED_FUNCTION_CALL`.
  const isSilent = why === "length" || why === "refused" || reason.startsWith("function_call_filter:");
  if (!isFields(choice.message) && !isSilent) return null;
  const message = under(choice, "message");
  const called = fieldsIn(message.tool_calls);
  const ids = idsOf(
    called.map(({ id }) => text(id)),
    turns,
  );
  const calls = called.map((call, at): Call => {
    const { name, arguments: takes } = under(call, "function");
    return { id: ids[at] ?? "", tool: text(name), takes: takesOf(takes) };
  });
  const refusal = text(message.refusal);
  if (why === "broke_off") return BROKEN;
  const isRefused = why === "refused" || refusal !== "";
  // Calls are acted on only in an answer known to be whole.
  const isUsable = why === "finished" && !isRefused;
  const words = wordsOf(message.content);
  const usage = under(given, "usage");
  const searches = count(under(usage, "server_tool_use_details").web_search_requests);
  return {
    text: words === "" ? refusal : words,
    calls: isUsable ? calls : [],
    searched: searchedIn(given, message, searches),
    stopped: isRefused ? "refused" : isUsable && calls.length > 0 ? "calls" : (why ?? "length_unknown"),
    model: modelOf(given),
    metered: metered({
      ...sentOf(usage.prompt_tokens, under(usage, "prompt_tokens_details")),
      output: writtenOf(usage),
      search: searches,
    }),
    cost: costIn(usage),
    // A server refuses a message of its own back where it says nothing, or holds calls that nobody answers.
    kept:
      (words.trim() === "" && calls.length === 0) || (!isUsable && calls.length > 0)
        ? []
        : [json(sendable(message, calls))],
  };
}

/** A completion whose one choice broke off holds the error in that choice. */
function liftedError(given: unknown): unknown {
  const [choice] = isFields(given) ? list(given.choices) : [];
  return isFields(choice) && isFields(choice.error) ? { error: choice.error } : given;
}

/** The completion that a stream's pieces make; nothing where it broke off. */
function wholeOf(body: string): unknown {
  const whole: Record<string, unknown> = {};
  const message: Record<string, unknown> = { role: "assistant" };
  const calls: {
    id: string;
    type: "function";
    function: { name: string; arguments: string };
    extra_content?: unknown;
  }[] = [];
  /** The call last begun under each number. */
  const numbered = new Map<number, (typeof calls)[number]>();
  const annotations: unknown[] = [];
  let why: unknown = null;
  for (const piece of eventsOf(body)) {
    if (piece.error !== undefined && piece.error !== null) return piece;
    for (const name of ["model", "usage", "web_search"])
      if (piece[name] !== undefined && piece[name] !== null) whole[name] = piece[name];
    const [choice] = list(piece.choices);
    if (!isFields(choice)) continue;
    const delta = under(choice, "delta");
    // Mistral streams a model's thinking as a list of parts: https://docs.mistral.ai/studio-api/conversations/reasoning
    if (Array.isArray(delta.content)) message.content = text(message.content) + wordsOf(delta.content);
    for (const name of ["content", "refusal", "reasoning_content", "reasoning"])
      if (isText(delta[name])) message[name] = text(message[name]) + delta[name];
    // Google signs an answer or a call here, and refuses a call sent back without it:
    // https://aistudio.google.com/docs/thought-signatures.md?generate-content=true
    if (isFields(delta.extra_content)) message.extra_content = delta.extra_content;
    if (Array.isArray(delta.reasoning_details))
      message.reasoning_details = [...list(message.reasoning_details), ...delta.reasoning_details];
    annotations.push(...list(delta.annotations));
    for (const [at, { index, id, function: called, extra_content: extra }] of fieldsIn(delta.tool_calls).entries()) {
      const { name, arguments: takes }: Fields = isFields(called) ? called : {};
      const place = count(index) ?? at;
      let call = numbered.get(place);
      // Some servers number no call, or all alike, so one with another id and a name is another call.
      if (call === undefined || (call.id !== "" && text(id) !== "" && id !== call.id && text(name) !== "")) {
        call = { id: "", type: "function", function: { name: "", arguments: "" } };
        numbered.set(place, call);
        calls.push(call);
      }
      if (call.id === "") call.id = text(id);
      if (call.function.name === "") call.function.name = text(name);
      call.function.arguments += text(takes);
      if (isFields(extra)) call.extra_content = extra;
    }
    why = choice.finish_reason ?? why;
  }
  if (why === null) return undefined;
  if (calls.length > 0) message.tool_calls = calls;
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
    body: bodyText(bodyOf(asking)),
  }),
  read: (came, turns = []) => {
    if (came.by !== "request") return BROKEN;
    if (came.status >= 400) return refusalOf(came);
    const given = liftedError(isStream(came) ? wholeOf(came.body) : parsed(came.body));
    return guarded(came, given, (whole) => readCompletion(whole, turns));
  },
};

/** An answer of the platform's own: a completion, from its newer models; or the words and calls by themselves, whose
 *  calls have no ids. */
function readBuiltIn(given: Fields, turns: readonly Turn[]): Answered | Unread | null {
  const answer = isFields(given.result) ? given.result : given;
  if (Array.isArray(answer.choices)) return readCompletion(answer, turns);
  const { response, tool_calls: called } = answer;
  if (response === undefined && called === undefined) return null;
  // An answer held to a schema comes as the value itself.
  const words = isText(response)
    ? response
    : response === undefined || response === null
      ? ""
      : JSON.stringify(response);
  const written = fieldsIn(called);
  const ids = idsOf(
    written.map(({ id }) => text(id)),
    turns,
  );
  const calls = written.map((call, at): Call => {
    const by = isFields(call.function) ? call.function : call;
    return { id: ids[at] ?? "", tool: text(by.name), takes: takesOf(by.arguments) };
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
            function: { name: nameBack(tool), arguments: argumentsBack(takes) },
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
      output: writtenOf(usage),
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
      body: bodyText(body),
    };
  },
  read: (came, turns = []) => {
    if (came.by !== "request") return BROKEN;
    if (came.status >= 400) return refusalOf(came);
    return guarded(came, parsed(came.body), (given) => readBuiltIn(given, turns));
  },
};
