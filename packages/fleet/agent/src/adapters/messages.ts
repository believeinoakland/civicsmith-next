// Anthropic's Messages form, which other providers take too. Read on 23 December 2026:
// https://platform.claude.com/docs/en/api/messages/create, .../build-with-claude/structured-outputs and
// .../agents-and-tools/tool-use/web-search-tool.

import type { JsonValue, Message } from "@civicsmith/found-ai-gate";
import type { Adapter, Answered, Asking, OwnSearch } from "../../contract.ts";
import { base64, count, type Fields, fieldsIn, isFields, isText, json, list, parsed, text, under } from "../values.ts";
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
  resultOf,
  takesOf,
  toldWithForm,
  toolsAs,
} from "./shared.ts";

/** The version of the form that every provider of it takes. */
const VERSION = "2023-06-01";
/** The one kind of search whose results come back in the answer as they were found: the later ones have the model filter
 *  them by a program first. */
const SEARCH = "web_search_20250305";

const TAKEN: Taken = {
  own: {
    stream: isFlag,
    /** Whether the form holds the AI to a tool's arguments, and to the form of its answer. */
    strict: isFlag,
    structured: isFlag,
    api_version: isOneOf(VERSION, "2026-10-21"),
  },
  fields: ["thinking", "output_config", "temperature", "top_p", "top_k", "stop_sequences"],
};

const said = (messages: readonly Message[]): JsonValue => ({
  role: "user",
  // The results come first, as the form asks.
  content: [...messages]
    .sort((a, b) => Number(b.kind === "result") - Number(a.kind === "result"))
    .map((message): JsonValue => {
      if (message.kind === "words") return { type: "text", text: message.text };
      if (message.kind === "result") return { type: "tool_result", tool_use_id: message.call, content: message.text };
      return { type: "image", source: { type: "base64", media_type: "image/png", data: base64(message.png) } };
    }),
});

function bodyOf(asking: Asking): { readonly [field: string]: JsonValue } {
  const { model, settings, told, tools, answer, turns, endUser, mostSearches } = asking;
  const own = ownOf(settings);
  const added = addedBy(TAKEN, settings);
  const searches = mostSearches > 0 && searchIn(settings) !== "none";
  const isHeld = answer !== null && own.structured === true;
  const config = {
    ...(isFields(added.output_config) ? added.output_config : {}),
    ...(isHeld ? { format: { type: "json_schema", schema: answer } } : {}),
  };
  const system = isHeld ? told : toldWithForm(told, answer);
  const offered: readonly JsonValue[] = [
    ...toolsAs(tools, ({ name, purpose, takes, whole }) => ({
      name,
      description: purpose,
      input_schema: takes,
      ...(whole && own.strict === true ? { strict: true } : {}),
    })),
    ...(searches ? [{ type: SEARCH, name: "web_search", max_uses: Math.floor(mostSearches) }] : []),
  ];
  return {
    ...added,
    model,
    ...(system === "" ? {} : { system }),
    messages: turns.flatMap((turn) => (turn.from === "us" ? [said(turn.messages)] : turn.kept)),
    ...(offered.length === 0 ? {} : { tools: offered }),
    ...(Object.keys(config).length === 0 ? {} : { output_config: json(config) }),
    ...(endUser === null ? {} : { metadata: { user_id: endUser } }),
    max_tokens: mostWritten(asking),
    stream: own.stream !== false,
  };
}

/** What each reason to stop means; any other is an end. `pause_turn` is an answer the AI goes on with by itself once it
 *  is sent back, so nothing is owed to it. */
const STOPPED: { readonly [reason: string]: Answered["stopped"] } = {
  tool_use: "calls",
  pause_turn: "calls",
  max_tokens: "length",
  model_context_window_exceeded: "length",
  refusal: "refused",
};
/** That the answer never came to fit its form. It is charged for, and nothing of it may be used. */
const UNFIT = "schema_enforcement_failed";

/** The searches among an answer's blocks, each with the result that answers it. What a result says of itself is sealed,
 *  so its words are those the answer cites from it. */
function searchedIn(blocks: readonly Fields[]): readonly OwnSearch[] {
  const cited = new Map<string, string>();
  for (const one of blocks.flatMap(({ citations }) => fieldsIn(citations))) {
    const [address, words] = [text(one.url), text(one.cited_text)];
    const before = cited.get(address);
    cited.set(address, before === undefined ? words : `${before}\n${words}`);
  }
  const answers = new Map(
    blocks
      .filter(({ type }) => type === "web_search_tool_result")
      .map(({ tool_use_id: id, content }) => [text(id), content]),
  );
  const asks = blocks.filter(({ type, name }) => type === "server_tool_use" && name === "web_search");
  return asks.map(({ id, input }): OwnSearch => {
    const query = isFields(input) ? input.query : null;
    const words = isText(query) ? query : null;
    const came = answers.get(text(id));
    if (Array.isArray(came)) {
      const results = fieldsIn(came)
        .map((one) => resultOf(one, { address: "url", title: "title", says: "says" }))
        .filter(isThere)
        .map((one) => ({ ...one, says: cited.get(one.address) ?? "" }));
      return { words, engine: null, came: "answered", results };
    }
    const code = isFields(came) ? came.error_code : null;
    return { words, engine: null, came: code === "too_many_requests" ? "refused" : "failed", results: null };
  });
}

function readMessage(given: Fields): Answered | null {
  if (!Array.isArray(given.content)) return null;
  const blocks = fieldsIn(given.content);
  const reason = text(given.stop_reason);
  const isUsable = reason === "tool_use" || reason === "";
  const calls = blocks
    .filter(({ type }) => type === "tool_use")
    .map((block) => ({ id: text(block.id), tool: text(block.name), takes: takesOf(block.input) }));
  const usage = under(given, "usage");
  const written = under(usage, "cache_creation");
  const long = count(written.ephemeral_1h_input_tokens);
  const all = count(usage.cache_creation_input_tokens);
  const isUnfit = reason === UNFIT;
  return {
    text: isUnfit
      ? ""
      : blocks
          .filter(({ type }) => type === "text")
          .map((block) => text(block.text))
          .join(""),
    calls: isUsable ? calls : [],
    searched: searchedIn(blocks),
    stopped: STOPPED[reason] ?? (isUsable && calls.length > 0 ? "calls" : "finished"),
    model: modelOf(given),
    metered: metered({
      input: count(usage.input_tokens),
      output: count(usage.output_tokens),
      cache_read: count(usage.cache_read_input_tokens),
      cache_write: all === null ? null : Math.max(0, all - (long ?? 0)),
      cache_write_long: long,
      search: count(under(usage, "server_tool_use").web_search_requests),
    }),
    cost: costIn(usage),
    kept: isUnfit || blocks.length === 0 ? [] : [{ role: "assistant", content: blocks.map(json) }],
  };
}

/** The message a stream makes, or the error that ended it; nothing where it broke off. */
function wholeOf(body: string): unknown {
  const message: Record<string, unknown> = {};
  let isEnded = false;
  const blocks: Record<string, unknown>[] = [];
  const inputs = new Map<Record<string, unknown>, string>();
  for (const event of eventsOf(body)) {
    const block = blocks[Number(event.index)];
    const delta = under(event, "delta");
    switch (event.type) {
      case "error":
        return event;
      case "message_start":
        Object.assign(message, under(event, "message"));
        break;
      case "content_block_start":
        blocks[Number(event.index)] = { ...under(event, "content_block") };
        break;
      case "content_block_delta":
        if (block === undefined) break;
        if (delta.type === "text_delta") block.text = text(block.text) + text(delta.text);
        if (delta.type === "thinking_delta") block.thinking = text(block.thinking) + text(delta.thinking);
        if (delta.type === "signature_delta") block.signature = delta.signature;
        if (delta.type === "citations_delta") block.citations = [...list(block.citations), delta.citation];
        if (delta.type === "input_json_delta") inputs.set(block, (inputs.get(block) ?? "") + text(delta.partial_json));
        break;
      case "message_delta":
        Object.assign(message, delta, { usage: { ...under(message, "usage"), ...under(event, "usage") } });
        break;
      case "message_stop":
        isEnded = true;
    }
  }
  if (!isEnded) return undefined;
  for (const [block, given] of inputs) if (given !== "") block.input = parsed(given) ?? null;
  return { ...message, content: blocks.filter(isFields) };
}

export const anthropicMessages: Adapter = {
  name: "anthropic-messages",
  version: 1,
  by: "request",
  pictures: true,
  settings: readsSettings(TAKEN),
  search: searchIn,
  engines: [],
  write: (asking) => ({
    by: "request",
    path: "/messages",
    headers: {
      "content-type": "application/json",
      "anthropic-version": text(ownOf(asking.settings).api_version) || VERSION,
    },
    body: JSON.stringify(bodyOf(asking)),
  }),
  read: (came) => {
    if (came.by !== "request") return BROKEN;
    if (came.status >= 400) return refusalOf(came);
    return guarded(came, isStream(came) ? wholeOf(came.body) : parsed(came.body), readMessage);
  },
};
