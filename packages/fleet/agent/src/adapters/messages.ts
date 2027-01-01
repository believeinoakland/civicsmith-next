// Anthropic's Messages form, which other providers take too. Read on 23 December 2026:
// https://platform.claude.com/docs/en/api/messages/create, .../build-with-claude/structured-outputs,
// .../build-with-claude/handling-stop-reasons, .../agents-and-tools/tool-use/server-tools and
// .../agents-and-tools/tool-use/web-search-tool; on 29 December 2026 .../api/migration-2026-10-21; and on 1 January 2027
// .../build-with-claude/preserved-thinking/prefix-checks.

import type { JsonValue, Message } from "@civicsmith/found-ai-gate";
import type { Adapter, Answered, Asking, OwnSearch, Turn } from "../../contract.ts";
import { base64, count, type Fields, fieldsIn, isFields, isText, json, list, parsed, text, under } from "../values.ts";
import { BROKEN, guarded, refusalOf } from "./refusals.ts";
import { addedBy, isFlag, isOneOf, ownOf, readsSettings, searchIn, type Taken } from "./settings.ts";
import {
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
  resultOf,
  takesOf,
  toldWithForm,
  toolsAs,
  untilSaid,
} from "./shared.ts";

/** Where the form's own provider takes it. */
export const MESSAGES_HOME = "https://api.anthropic.com/v1";
/** The version of the form that every provider of it takes. */
const VERSION = "2023-06-01";
/** The later one of the form's own provider. It refuses a request with any field of `SAMPLING`, whatever the model and
 *  the value, with status 400. */
const LATER = "2026-10-21";
const SAMPLING = ["temperature", "top_p", "top_k"] as const;
/** The one kind of search whose results come back in the answer as they were found: the later ones have the model filter
 *  them by a program first. */
const SEARCH = "web_search_20250305";

const TAKEN: Taken = {
  own: {
    stream: isFlag,
    /** Whether the form holds the AI to a tool's arguments, and to the form of its answer. */
    strict: isFlag,
    structured: isFlag,
    api_version: isOneOf(VERSION, LATER),
    /** Whether its thinking is bound to what went before it: the provider then refuses a request that sends thinking back
     *  after a changed offer of tools or a changed block. */
    binds: isFlag,
  },
  fields: ["thinking", "output_config", ...SAMPLING, "stop_sequences"],
};
const isRead = readsSettings(TAKEN);

/** Whether an AI can be asked under them. Sampling beside the later version is refused here and not left out unsaid, since
 *  the AI would then be asked otherwise than its list says. */
const settingsOf: Adapter["settings"] = (settings) =>
  isRead(settings) &&
  (ownOf(settings).api_version !== LATER || !SAMPLING.some((field) => Object.hasOwn(ownOf(settings), field)));

/** Has the provider leave out thinking that no longer fits what stands before it, where it would refuse the request. Two
 *  things change that here: the number of searches still allowed is told anew with each call of a step, and a block that
 *  the provider wrote and wouldn't take back is left out or mended. The model loses what it thought after the change.
 *  The form takes the field with adaptive thinking alone. */
const BINDING = "thinking-binding-controls-2026-08-01";
const dropsIn = (settings: JsonValue): { readonly thinking: JsonValue } | null => {
  const { binds, thinking } = ownOf(settings);
  return binds === true && isFields(thinking) && thinking.type === "adaptive"
    ? { thinking: json({ ...thinking, block_binding: { prefix_mismatch_behavior: "drop_block" } }) }
    : null;
};

const said = (messages: readonly Message[]): JsonValue => ({
  role: "user",
  // The results come first, as the form asks.
  content: [...messages]
    .sort((a, b) => Number(b.kind === "result") - Number(a.kind === "result"))
    .map((message): JsonValue => {
      if (message.kind === "words") return { type: "text", text: message.text };
      if (message.kind === "result") return { type: "tool_result", tool_use_id: message.call, content: message.text };
      return { type: "image", source: { type: "base64", media_type: message.mediaType, data: base64(message.bytes) } };
    }),
});

const isSearch = ({ type, name }: Fields): boolean => type === "server_tool_use" && name === "web_search";
const queryOf = ({ input }: Fields): string | null => (isFields(input) && isText(input.query) ? input.query : null);

/** The searches that earlier answers asked for and none has brought, by their ids, each with its words. The provider
 *  makes one that was called beside a tool of ours, or before a pause, only once that answer is sent back, and the next
 *  begins with what it brought. */
function waitingIn(turns: readonly Turn[]): ReadonlyMap<string, string | null> {
  const blocks = turns.flatMap((turn) =>
    turn.from === "us" ? [] : fieldsIn(turn.kept).flatMap(({ content }) => fieldsIn(content)),
  );
  const waiting = new Map(blocks.filter(isSearch).map((block) => [text(block.id), queryOf(block)]));
  for (const { type, tool_use_id: id } of blocks) if (type === "web_search_tool_result") waiting.delete(text(id));
  return waiting;
}

function bodyOf(asking: Asking): { readonly [field: string]: JsonValue } {
  const { model, settings, told, tools, answer, turns, endUser, mostSearches } = asking;
  const own = ownOf(settings);
  const added = addedBy(TAKEN, settings);
  const allowed = searchIn(settings) === "none" ? 0 : Math.max(0, Math.floor(mostSearches));
  // One that waits was allowed when it was called, and the provider refuses a request that no longer offers its tool.
  const searches = Math.max(allowed, waitingIn(turns).size);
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
    ...(searches > 0 ? [{ type: SEARCH, name: "web_search", max_uses: searches }] : []),
  ];
  return {
    ...added,
    ...dropsIn(settings),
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

/** That the answer never came to fit its form. It is charged for, and nothing of it may be used. */
const UNFIT = "schema_enforcement_failed";
/** What each reason to stop means. One not here, or none, leaves it unknown whether the answer is whole. `pause_turn`
 *  is an answer the AI goes on with by itself once it is sent back, so nothing is owed to it. */
const STOPPED: { readonly [reason: string]: Answered["stopped"] } = {
  end_turn: "finished",
  stop_sequence: "finished",
  [UNFIT]: "finished",
  tool_use: "calls",
  pause_turn: "calls",
  max_tokens: "length",
  model_context_window_exceeded: "length",
  server_timeout: "length",
  refusal: "refused",
};

/** The searches among an answer's blocks, each with the result that answers it, and those that `waiting` holds of
 *  earlier answers and this one brings. One that is itself still to be made (`isLeft`) is told with the answer that
 *  brings it. What a result says of itself is sealed, so its words are those the answer cites from it. */
function searchedIn(
  blocks: readonly Fields[],
  waiting: ReadonlyMap<string, string | null>,
  isLeft: boolean,
): readonly OwnSearch[] {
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
  const own = new Map(blocks.filter(isSearch).map((block) => [text(block.id), queryOf(block)]));
  const brought = [...answers.keys()].filter((id) => !own.has(id));
  const asked = [...brought, ...[...own.keys()].filter((id) => answers.has(id) || !isLeft)];
  return asked.map((id): OwnSearch => {
    const words = own.get(id) ?? waiting.get(id) ?? null;
    const came = answers.get(id);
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

function readMessage(given: Fields, turns: readonly Turn[]): Answered | null {
  if (!Array.isArray(given.content)) return null;
  const blocks = fieldsIn(given.content);
  const reason = text(given.stop_reason);
  const stopped = known(STOPPED, reason) ?? "length_unknown";
  const called = blocks.filter(({ type }) => type === "tool_use");
  const ids = idsOf(
    called.map(({ id }) => text(id)),
    turns,
  );
  const calls = called.map(
    (block, at): Call => ({ id: ids[at] ?? "", tool: text(block.name), takes: takesOf(block.input) }),
  );
  const usage = under(given, "usage");
  const written = under(usage, "cache_creation");
  const long = count(written.ephemeral_1h_input_tokens);
  const all = count(usage.cache_creation_input_tokens);
  const isUnfit = reason === UNFIT;
  // Calls are acted on only where the answer stopped for them, and one with calls nobody answers can't be sent back.
  const isUsable = reason === "tool_use";
  // The provider refuses a text of nothing, though it may answer with one, an answer that ends in its thinking, a call
  // whose arguments are no object, as where they could not be read, and one whose name is not as it takes them.
  const left = [...calls];
  const callBack = (block: Fields): Fields => {
    const call = left.shift();
    return { ...block, id: call?.id, name: nameBack(text(block.name)), input: call?.takes ?? {} };
  };
  const isNothing = (block: Fields): boolean => block.type === "text" && text(block.text).trim() === "";
  const isThought = ({ type }: Fields): boolean => type === "thinking" || type === "redacted_thinking";
  // What was thought after such a text is bound to it, and the provider refuses it where that text is missing. So none
  // of it is sent back either, now or later.
  const from = blocks.findIndex(isNothing);
  const sendable = untilSaid(
    blocks
      .filter((block, at) => !isNothing(block) && !(from >= 0 && at > from && isThought(block)))
      .map((block) => (block.type === "tool_use" ? callBack(block) : block)),
    "thinking",
    "redacted_thinking",
  );
  const isSendable = !isUnfit && sendable.length > 0 && (isUsable || calls.length === 0);
  return {
    text: isUnfit
      ? ""
      : blocks
          .filter(({ type }) => type === "text")
          .map((block) => text(block.text))
          .join(""),
    calls: isUsable ? calls : [],
    searched: searchedIn(blocks, waitingIn(turns), stopped === "calls"),
    stopped,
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
    kept: isSendable ? [{ role: "assistant", content: sendable.map(json) }] : [],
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
        // A count it leaves open is the one given at the start.
        Object.assign(message, delta, {
          usage: {
            ...under(message, "usage"),
            ...Object.fromEntries(Object.entries(under(event, "usage")).filter(([, value]) => value !== null)),
          },
        });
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
  settings: settingsOf,
  search: searchIn,
  engines: [],
  write: (asking) => ({
    by: "request",
    path: "/messages",
    headers: {
      "content-type": "application/json",
      "anthropic-version": text(ownOf(asking.settings).api_version) || VERSION,
      ...(dropsIn(asking.settings) === null ? {} : { "anthropic-beta": BINDING }),
    },
    body: bodyText(bodyOf(asking)),
  }),
  read: (came, turns = []) => {
    if (came.by !== "request") return BROKEN;
    if (came.status >= 400) return refusalOf(came);
    return guarded(came, isStream(came) ? wholeOf(came.body) : parsed(came.body), (given) => readMessage(given, turns));
  },
};
