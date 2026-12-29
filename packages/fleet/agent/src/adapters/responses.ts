// OpenAI's Responses form, which other providers take too, and that of a ChatGPT plan, which refuses some of its fields.
// Nothing is kept with the provider: the conversation is sent whole each time, the model's own items with it. Read on
// 23 December 2026: https://developers.openai.com/api/docs/guides/function-calling, .../reasoning,
// .../structured-outputs, .../streaming-responses and .../tools-web-search;
// https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations;
// https://docs.grok.com/developers/tools/web-search; https://platform.kimi.ai/docs/api/responses; and
// https://docs.perplexity.ai/docs/agent-api/tools/web-search, whose searches come as items of another name. The marks on an
// answer's messages (`phase`) stand in OpenAI's package `openai` 7.82.1 (`ResponseOutputMessage`), read on 29 December
// 2026; Mistral's own has them in this form too. No other form has any in the packages of their providers.

import type { JsonValue, Message } from "@civicsmith/found-ai-gate";
import type { Adapter, Answered, Asking, OwnSearch, Turn, Unread } from "../../contract.ts";
import { SAID } from "../instructions.ts";
import { count, type Fields, fieldsIn, isFields, isText, json, list, parsed, text, under } from "../values.ts";
import { BROKEN, guarded, refusalOf } from "./refusals.ts";
import { addedBy, isFlag, ownOf, readsSettings, searchIn, type Taken } from "./settings.ts";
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
  toolsAs,
  untilSaid,
} from "./shared.ts";

/** Where the form's own provider takes it. */
export const RESPONSES_HOME = "https://api.openai.com/v1";
/** The name of the one group the tools stand in where the form takes them only in groups. */
const GROUP = "civicsmith";

const isToolType = (value: unknown): boolean => isText(value) && /^[a-z0-9_:]{1,64}$/.test(value);

const TAKEN: Taken = {
  own: {
    stream: isFlag,
    /** The name the provider's own search goes by among its tools. */
    search_tool: isToolType,
    /** Whether the form takes a limit on the calls of the provider's own tools. */
    search_bound: isFlag,
    /** Whether the model's reasoning comes back sealed, to be sent again, only where it is asked for. */
    sealed_reasoning: isFlag,
  },
  fields: ["reasoning", "text", "temperature", "top_p", "parallel_tool_calls", "truncation", "prompt_cache_key"],
};
const PLAN_TAKEN: Taken = {
  own: { search_tool: isToolType, sealed_reasoning: isFlag },
  fields: ["reasoning", "text", "parallel_tool_calls", "prompt_cache_key"],
};

function said(messages: readonly Message[]): readonly JsonValue[] {
  const content = messages.flatMap((message): JsonValue[] => {
    if (message.kind === "words") return [{ type: "input_text", text: message.text }];
    if (message.kind === "picture")
      return [{ type: "input_image", detail: "high", image_url: pictureAddress(message) }];
    return [];
  });
  const results = messages.flatMap((message): JsonValue[] =>
    message.kind === "result" ? [{ type: "function_call_output", call_id: message.call, output: message.text }] : [],
  );
  return [...results, ...(content.length === 0 ? [] : [{ role: "user", content }])];
}

const inputOf = (turns: readonly Turn[]): readonly JsonValue[] =>
  turns.flatMap((turn) => (turn.from === "us" ? said(turn.messages) : turn.kept));

function bodyOf(asking: Asking, isPlan: boolean): { readonly [field: string]: JsonValue } {
  const { model, settings, told, tools, answer, turns, endUser, mostSearches } = asking;
  const own = ownOf(settings);
  const added = addedBy(isPlan ? PLAN_TAKEN : TAKEN, settings);
  const functions = toolsAs(tools, ({ name, purpose, takes, whole }) => ({
    type: "function",
    name,
    description: purpose,
    parameters: takes,
    strict: whole,
  }));
  const searches = mostSearches > 0 && searchIn(settings) !== "none";
  const offered: readonly JsonValue[] = [
    ...(isPlan && functions.length > 0
      ? [{ type: "namespace", name: GROUP, description: SAID.toolGroup, tools: functions }]
      : functions),
    ...(searches ? [{ type: text(own.search_tool) || "web_search" }] : []),
  ];
  const include = [
    ...(searches ? ["web_search_call.action.sources"] : []),
    ...(own.sealed_reasoning === true ? ["reasoning.encrypted_content"] : []),
  ];
  const format = {
    ...(isFields(added.text) ? added.text : {}),
    format: { type: "json_schema", name: "answer", strict: true, schema: answer },
  };
  return {
    ...added,
    model,
    ...(told === "" ? {} : { instructions: told }),
    input: inputOf(turns),
    ...(offered.length === 0 ? {} : { tools: offered }),
    ...(include.length === 0 ? {} : { include }),
    ...(answer === null ? {} : { text: json(format) }),
    ...(isPlan
      ? {}
      : {
          max_output_tokens: mostWritten(asking),
          ...(searches && own.search_bound !== false ? { max_tool_calls: Math.floor(mostSearches) } : {}),
          ...(endUser === null ? {} : { safety_identifier: endUser }),
        }),
    store: false,
    stream: isPlan || own.stream !== false,
  };
}

const isCall = ({ type }: Fields): boolean => type === "function_call";

/** An answer's items with its calls so that no server refuses the next request for how the AI wrote them. */
function withCallsBack(items: readonly Fields[], ids: readonly string[]): readonly Fields[] {
  const left = [...ids];
  return items.map((item) =>
    isCall(item)
      ? {
          ...item,
          call_id: left.shift(),
          name: nameBack(text(item.name)),
          arguments: argumentsBack(item.arguments),
        }
      : item,
  );
}

/** Reasoning not kept with the provider can be sent back only where it came sealed. */
const isSendable = (item: Fields): boolean => item.type !== "reasoning" || isText(item.encrypted_content);

const partsOf = (items: readonly Fields[]): readonly Fields[] =>
  items.filter(({ type }) => type === "message").flatMap(({ content }) => fieldsIn(content));

/** The searches among an answer's items. A page opened or looked through is no search. */
function searchedIn(items: readonly Fields[]): readonly OwnSearch[] {
  const titles = new Map(
    partsOf(items)
      .flatMap(({ annotations }) => fieldsIn(annotations))
      .map(({ url, title }) => [text(url), text(title)]),
  );
  const asked = (given: Fields): string | null => {
    const queries = list(given.queries).filter(isText);
    if (queries.length > 0) return queries.join("\n");
    return isText(given.query) ? given.query : null;
  };
  const from = (given: unknown): OwnSearch["results"] =>
    Array.isArray(given)
      ? fieldsIn(given)
          .map((one) => resultOf(one, { address: "url", title: "title", says: "snippet" }))
          .filter(isThere)
          .map((one) => ({ ...one, title: one.title || (titles.get(one.address) ?? "") }))
      : null;
  return items.flatMap((item): OwnSearch[] => {
    if (item.type === "search_results")
      return [{ words: asked(item), engine: null, came: "answered", results: from(item.results) }];
    const action = under(item, "action");
    if (item.type !== "web_search_call" || (action.type !== undefined && action.type !== "search")) return [];
    const came = item.status === "failed" ? "failed" : "answered";
    return [{ words: asked(action), engine: null, came, results: from(action.sources) }];
  });
}

/** What each status of an answer means. One not here, or none, leaves it unknown whether the answer is whole. */
const STATUS: { readonly [status: string]: "finished" | "length" | "broke_off" } = {
  completed: "finished",
  incomplete: "length",
  failed: "broke_off",
  cancelled: "broke_off",
  in_progress: "broke_off",
  queued: "broke_off",
};

function readResponse(given: Fields, turns: readonly Turn[]): Answered | Unread | null {
  if (!Array.isArray(given.output)) return null;
  const status = known(STATUS, text(given.status));
  if (status === "broke_off") return BROKEN;
  const items = fieldsIn(given.output);
  const parts = partsOf(items);
  const called = items.filter(isCall);
  const ids = idsOf(
    called.map((item) => text(item.call_id)),
    turns,
  );
  const calls = called.map(
    (item, at): Call => ({ id: ids[at] ?? "", tool: text(item.name), takes: takesOf(item.arguments) }),
  );
  const why = under(given, "incomplete_details").reason;
  const isRefused = why === "content_filter" || parts.some(({ type }) => type === "refusal");
  // Calls are acted on only in an answer known to be whole.
  const isUsable = status === "finished" && !isRefused;
  const usage = under(given, "usage");
  const searched = searchedIn(items);
  // Where the provider marks the final answer, only that is the answer. A remark so marked is never part of one, so that
  // an answer of remarks alone has no words, and isn't known to be whole.
  const final = partsOf(items.filter(({ phase }) => phase === "final_answer"));
  const answer = final.length > 0 ? final : partsOf(items.filter(({ phase }) => phase !== "commentary"));
  const isRemark = parts.length > 0 && answer.length === 0;
  const ended = status === "finished" && isRemark ? undefined : status;
  return {
    text: answer.map((part) => (part.type === "refusal" ? text(part.refusal) : text(part.text))).join(""),
    calls: isUsable ? calls : [],
    searched,
    stopped: isRefused ? "refused" : isUsable && calls.length > 0 ? "calls" : (ended ?? "length_unknown"),
    model: modelOf(given),
    metered: metered({
      ...sentOf(usage.input_tokens, under(usage, "input_tokens_details")),
      output: count(usage.output_tokens),
      search: searched.length,
    }),
    cost: costIn(usage),
    // Calls that nobody answers can't be sent back.
    kept:
      !isUsable && calls.length > 0
        ? []
        : withCallsBack(untilSaid(items.filter(isSendable), "reasoning"), ids).map(json),
  };
}

/** The one response a stream ends in. One that has no items of its own had them told one by one before. */
function lastOf(body: string): unknown {
  const events = eventsOf(body);
  const end = events.findLast(({ type }) =>
    ["response.completed", "response.incomplete", "response.failed", "error"].includes(text(type)),
  );
  if (end === undefined) return undefined;
  if (end.type === "error") return isFields(end.error) ? end : { error: end };
  const response: Fields = { status: text(end.type).slice("response.".length), ...under(end, "response") };
  if (list(response.output).length > 0) return response;
  const items = events.filter(({ type }) => type === "response.output_item.done").map(({ item }) => item);
  return { ...response, output: items };
}

const read: Adapter["read"] = (came, turns = []) => {
  if (came.by !== "request") return BROKEN;
  if (came.status >= 400) return refusalOf(came);
  return guarded(came, isStream(came) ? lastOf(came.body) : parsed(came.body), (given) => readResponse(given, turns));
};

const form = (name: string, isPlan: boolean): Adapter => ({
  name,
  version: 1,
  by: "request",
  pictures: true,
  settings: readsSettings(isPlan ? PLAN_TAKEN : TAKEN),
  search: searchIn,
  engines: [],
  write: (asking) => ({
    by: "request",
    path: "/responses",
    headers: { "content-type": "application/json" },
    body: bodyText(bodyOf(asking, isPlan)),
  }),
  read,
});

export const openaiResponses = form("openai-responses", false);
/** A plan's form takes no limit on what is written, nor a name for the member. */
export const openaiChatgpt = form("openai-chatgpt", true);
