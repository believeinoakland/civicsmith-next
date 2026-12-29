// What the adapters share: the parts of an answer that all forms state alike, and a stream of events read whole.

import type { JsonValue, Message } from "@civicsmith/found-ai-gate";
import type { Answered, Asking, Incoming, Metered, OwnSearch, Tool, Turn } from "../../contract.ts";
import { SAID } from "../instructions.ts";
import { base64, count, type Fields, isFields, isShallow, isText, json, parsed, text } from "../values.ts";

export type FromProvider = Extract<Incoming, { readonly by: "request" }>;
export type Call = Answered["calls"][number];

const NOT_STATED: Answered["metered"] = {
  input: null,
  output: null,
  cache_read: null,
  cache_write: null,
  cache_write_long: null,
  search: null,
};
export const metered = (stated: { readonly [M in Metered]?: number | null }): Answered["metered"] => ({
  ...NOT_STATED,
  ...stated,
});

/** An answer of which nothing is known but how it stopped. */
export const silent = (stopped: Answered["stopped"], model: string | null = null): Answered => ({
  text: "",
  calls: [],
  searched: [],
  stopped,
  model,
  metered: NOT_STATED,
  cost: null,
  kept: [],
});

/** What was sent, apart from what was read from a cache and what was written to one, where a provider counts all three
 *  together. */
export function sentOf(
  sent: unknown,
  details: Fields,
): Pick<Answered["metered"], "input" | "cache_read" | "cache_write"> {
  const all = count(sent);
  const cache_read = count(details.cached_tokens);
  const cache_write = count(details.cache_write_tokens);
  const input = all === null ? null : Math.max(0, all - (cache_read ?? 0) - (cache_write ?? 0));
  return { input, cache_read, cache_write };
}

/** A call's arguments: an object, or a text of JSON; `null` where they cannot be read. */
export function takesOf(given: unknown): JsonValue {
  const value = isText(given) ? parsed(given.trim() === "" ? "{}" : given) : given;
  return isFields(value) && isShallow(value) ? json(value) : null;
}

/** What every provider takes as a tool's name: letters, digits, `_` and `-`, 64 at most, no digit or `-` first. */
const NAME = /^[a-zA-Z_][a-zA-Z0-9_-]{0,63}$/;
/** The name of a call as it is sent back. An AI may write one that its provider refuses in the next request, as OpenAI's
 *  known slip `multi_tool_use.parallel`. Such a one goes as `unknown_` and what can stand of it, since only cleaned it
 *  could come out as the name of a tool there is (`Tool.name`). */
export const nameBack = (name: string): string =>
  NAME.test(name) ? name : `unknown_${name.replace(/[^a-zA-Z0-9_-]/gu, "_") || "tool"}`.slice(0, 64);

/** The ids of an answer's calls, by which each result finds its call: as they came, but one of our own for a call that has
 *  none, or that has the id of one before it, in this answer or in the turns it was asked with. */
export function idsOf(given: readonly string[], turns: readonly Turn[]): readonly string[] {
  const results = turns.flatMap((turn) => (turn.from === "us" ? turn.messages : []));
  const before = new Set(results.flatMap((message) => (message.kind === "result" ? [message.call] : [])));
  const taken = new Set([...before, ...given]);
  return given.map((id, at) => {
    if (id !== "" && !before.has(id) && given.indexOf(id) === at) return id;
    let own = `call-${before.size + at}`;
    while (taken.has(own)) own += "x";
    taken.add(own);
    return own;
  });
}

/** A call's arguments as the text they are sent back in: as they came, but an object of none where they were none or can't
 *  be read, and written anew where they hold half of a pair of surrogates (`bodyText`), since some servers read them
 *  again and refuse the whole request. */
export function argumentsBack(given: unknown): string {
  const takes = takesOf(given);
  const anew = bodyText(takes ?? {});
  return isText(given) && given.trim() !== "" && takes !== null && anew === JSON.stringify(takes) ? given : anew;
}

/** A request's body. Half of a pair of surrogates, as an AI may leave of a sign it cut, is no text, and a server that
 *  reads strictly refuses a body that holds one, in a field's name too. `JSON.stringify` writes such a half, and no
 *  other sign, as an escape that begins with `\ud`. */
export const bodyText = (body: JsonValue): string =>
  JSON.stringify(body).replace(/(?<!\\)((?:\\\\)*)\\ud[89a-f][0-9a-f]{2}/g, "$1\ufffd");

export const modelOf = (given: Fields): string | null =>
  isText(given.model) && given.model !== "" ? given.model : null;

export const pictureAddress = ({ bytes, mediaType }: Extract<Message, { readonly kind: "picture" }>): string =>
  `data:${mediaType};base64,${base64(bytes)}`;

/** What the AI is told, with the form of its answer in words, for a form that has no field for it. */
export const toldWithForm = (told: string, answer: JsonValue | null): string =>
  answer === null ? told : [told, `${SAID.form}\n${JSON.stringify(answer)}`].filter((part) => part !== "").join("\n\n");

/** A result as it was handed over, or `null` for what has no address. */
export function resultOf(
  given: Fields,
  names: { readonly address: string; readonly title: string; readonly says: string },
): NonNullable<OwnSearch["results"]>[number] | null {
  const address = text(given[names.address]);
  return address === "" ? null : { address, title: text(given[names.title]), says: text(given[names.says]) };
}

/** An answer's parts up to the last that is no thinking. Thinking that nothing follows, as where the answer ran out of
 *  room in it, is refused when it is sent back. */
export const untilSaid = (parts: readonly Fields[], ...thinking: readonly string[]): readonly Fields[] =>
  parts.slice(0, parts.findLastIndex(({ type }) => !thinking.includes(text(type))) + 1);

/** What a table says of a provider's word, or `undefined` for one that is not in it. */
export const known = <T>(table: { readonly [word: string]: T }, word: string): T | undefined =>
  Object.hasOwn(table, word) ? table[word] : undefined;
export const isThere = <T>(value: T | null): value is T => value !== null;

/** An amount in plain decimals, which a small number is not written in by itself. */
export function plainAmount(amount: unknown): string | null {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) return null;
  const written = String(amount);
  if (!written.includes("e")) return written;
  return amount < 1 ? amount.toFixed(20).replace(/0+$/, "").replace(/\.$/, "") : null;
}

/** The cost of a call as OpenRouter states it, in its credits, each of which is a dollar; or as Perplexity does, with its
 *  currency. A bare figure is taken only beside the `cost_details` that tell it for OpenRouter's. */
export function costIn(usage: Fields): Answered["cost"] {
  const { cost, cost_details: details } = usage;
  if (isFields(cost)) {
    const amount = plainAmount(cost.total_cost);
    return amount !== null && isText(cost.currency) && /^[A-Z]{3}$/.test(cost.currency)
      ? { amount, currency: cost.currency }
      : null;
  }
  const amount = isFields(details) ? plainAmount(cost) : null;
  return amount === null ? null : { amount, currency: "USD" };
}

export const toolsAs = (
  tools: readonly Tool[],
  form: (tool: Tool) => { readonly [field: string]: JsonValue },
): readonly JsonValue[] => tools.map((tool) => form(tool));

/** Whether an answer came as a stream of events. */
export const isStream = ({ headers, body }: FromProvider): boolean =>
  (headers["content-type"] ?? "").includes("text/event-stream") || /^\s*(event|data|id|:)/.test(body.slice(0, 200));

/** The events of a stream, in order, each the JSON of its `data` lines. What cannot be read is passed over, since
 *  streams carry keep-alives and closing words. */
export function eventsOf(body: string): readonly Fields[] {
  const events: Fields[] = [];
  for (const block of body.split(/\r?\n\r?\n/)) {
    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice("data:".length).trimStart())
      .join("\n");
    const event = data === "" ? undefined : parsed(data);
    if (isFields(event)) events.push(event);
  }
  return events;
}

/** A call must not be left with no bound on what it writes by a caller that asks for none. */
export const mostWritten = ({ mostWritten: most }: Asking): number => Math.max(1, Math.floor(most));
