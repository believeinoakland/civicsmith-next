// Sends one AI its requests: within the ceiling, and tried again while it is busy. Where the AI asks for a key, each
// goes by the keyholder, which adds the key and keeps it out of everything that comes back.

import type { Adapter, Answered, Turn, Unread } from "@civicsmith/fleet-agent";
import type { Item, JsonValue, Message, Reply } from "@civicsmith/found-ai-gate";
import type { AiTested, EndedEarly } from "../contract.ts";
import type { AdapterName } from "../src/adapters.ts";
import { addressOf, callsTo } from "../src/asked.ts";
import { type Fields, isFields, KEY_SAYS, type KeySays } from "../src/wire.ts";
import { type Purse, sentOf, type Usage } from "./money.ts";
import { errorIn, isMiswritten, isUnexplained, meaningOf, type Refusal, statusOf } from "./refusal.ts";

export type Sender = (
  url: string,
  init: {
    readonly method: "POST";
    readonly headers: { readonly [name: string]: string };
    readonly body: string;
    readonly redirect: "manual";
    readonly signal: AbortSignal;
  },
) => Promise<Response>;

/** The most tokens an AI may write in one answer, from what a model that reasons first may need down to what the
 *  longest answer asked for takes. An AI that writes less at most is let less. */
const WRITES = [16_384, 8_192, 4_096, 2_048] as const;
export const WRITES_LEAST = Math.min(...WRITES);
/** The tokens a page's picture is weighed at: more than any provider is known to count for one of its size, some models
 *  counting many times what others do. */
const PICTURE = 30_000;
const TRIES = 8;
/** How often a call is made that is refused with nothing said of why, where the AI answered before. */
const TRIES_UNEXPLAINED = 4;
const CALL_MS = 10 * 60_000;
const WAIT_MOST_MS = 5 * 60_000;
const ANSWER_MOST_BYTES = 8 * 1024 * 1024;
/** Longer than any answer the gate asks for. What is past it is not taken, so that results stay of a size to send. */
const TEXT_MOST = 20_000;
/** How often it is asked whether the key has been given. */
const KEY_ASKED_MS = 5_000;
/** As deep as the gate reads a call's arguments. */
const DEEPEST = 32;
/** As deep as anything of an answer is taken. What is deeper is dropped, since it could not be written out again. */
const ANSWER_DEEPEST = 200;
/** Statuses that don't say whether an answer was written, whatever error is stated with them: a time that ran out, a
 *  conflict, a part that failed, a request sent too early, a caller that left, and a gateway that gave up waiting. */
const UNSURE = new Set([408, 409, 424, 425, 499, 502, 504, 520, 524]);

/** What the keyholder says of a call it did not send. */
const KEPT_BACK: ReadonlySet<KeySays> = new Set(["awaited", "absent", "too_long"]);

/** Failures that come before a request was sent, so that nothing was charged. */
const UNSENT = new Set([
  "ECONNREFUSED",
  "ENOTFOUND",
  "EAI_AGAIN",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "UND_ERR_CONNECT_TIMEOUT",
]);

export type Conversation = { readonly told: string; readonly tools: Item["tools"]; readonly history: Turn[] };
export type Called =
  /** `isFiltered`: the provider's own filter answered in the AI's place, so that nothing says the AI had it.
   *  `heldBackAt`: the bound lowered for the account's sake at which the answer was cut, or may have been, so that it is no
   *  failure of the AI's and none of its answers; `null` for any other. */
  | { readonly ok: true; readonly reply: Reply; readonly isFiltered: boolean; readonly heldBackAt: number | null }
  /** `over_rate`: more than the account may send in a minute, whatever is let be written. The provider answers, so it is
   *  not one that is silent (`unreached`). */
  | { readonly ok: false; readonly why: EndedEarly | "too_long" | "unreached" | "over_rate" | "form_refused" };

type Tried =
  | "ceiling"
  | "closed"
  | { readonly answered: Answered; readonly ms: number }
  | { readonly miswritten: true; readonly ms: number }
  | { readonly refused: Refusal; readonly wait: number | null; readonly isUnexplained?: boolean }
  | { readonly key: KeySays };
/** What a request asks of the AI beside the conversation, which its refusals may change. */
type Manner = { readonly writes: number; readonly limit: number; readonly isStoreNamed: boolean };

/** The names the field goes by that says the most the AI may write, in the order they are tried, in the one form where
 *  servers differ on it: the models that reason refuse the older, and older servers the newer. */
const BOUNDS = ["max_tokens", "max_completion_tokens"] as const;

/** A tool of the gate's as the assistant's adapters take one. Every argument is a text that must be given. */
const toolOf = ({ name, does, takes }: Item["tools"][number]) => ({
  name,
  purpose: does,
  takes: {
    type: "object",
    properties: Object.fromEntries(takes.map((one) => [one, { type: "string" }])),
    required: takes,
    additionalProperties: false,
  },
  whole: true,
});

/** What an answer took. One that says something took something, and so did one cut at its length, if only to think; so a
 *  zero stated for it is taken for not stated. */
function usageOf({ metered, text, calls, stopped, kept }: Answered): Usage {
  const { input, output, cache_read, cache_write, cache_write_long } = metered;
  const cacheRead = cache_read ?? 0;
  const cacheWrite = cache_write ?? 0;
  const cacheWriteLong = cache_write_long ?? 0;
  // A remark is written too: it is in what goes back, and not in the answer's words.
  const isWritten = text !== "" || calls.length > 0 || kept.length > 0 || stopped === "length";
  return {
    input: isWritten && input === 0 && cacheRead + cacheWrite + cacheWriteLong === 0 ? null : input,
    cacheRead,
    cacheWrite,
    cacheWriteLong,
    output: isWritten && output === 0 ? null : output,
  };
}

/** What the adapter's word for a refusal is here. */
const MEANS: { readonly [W in Unread["what"]]: Refusal } = {
  credential_refused: "key_refused",
  no_credit: "credit_spent",
  model_gone: "model_unknown",
  too_long: "too_long",
  form_refused: "form_refused",
  down: "busy",
  limit: "busy",
};

/** Whether an answer is the word of a provider's filter alone, which the adapter gives as a refusal with nothing in it. */
const isFilter = ({ stopped, text, model, metered }: Answered): boolean =>
  stopped === "refused" && text === "" && model === null && metered.input === null;

const isDeeper = (value: JsonValue, most: number): boolean =>
  typeof value === "object" &&
  value !== null &&
  (most === 0 || Object.values(value).some((within: JsonValue) => isDeeper(within, most - 1)));

const isKeySays = (given: string | null): given is KeySays =>
  given === "awaited" ||
  given === "absent" ||
  given === "too_long" ||
  given === "unreachable" ||
  given === "unanswered";

/** How long the provider asks to be left alone, or `null` where it does not say. */
function waitOf(headers: Headers, now: number): number | null {
  const given = headers.get("retry-after");
  if (given === null) return null;
  const ms = /^\d+(\.\d+)?$/.test(given) ? Number(given) * 1000 : Date.parse(given) - now;
  return Number.isFinite(ms) ? Math.min(Math.max(ms, 0), WAIT_MOST_MS) : null;
}

/** A value as deep as it is taken. */
function shortened(value: unknown, most: number): unknown {
  if (typeof value !== "object" || value === null) return value;
  if (most === 0) return null;
  if (Array.isArray(value)) return value.map((within) => shortened(within, most - 1));
  return Object.fromEntries(Object.entries(value).map(([name, within]) => [name, shortened(within, most - 1)]));
}

/** An answer's text, or `null` for one longer than is taken. */
async function textOf(response: Response): Promise<string | null> {
  const pieces: Uint8Array[] = [];
  let size = 0;
  for await (const piece of response.body ?? []) {
    size += piece.length;
    if (size > ANSWER_MOST_BYTES) return null;
    pieces.push(piece);
  }
  return new TextDecoder().decode(Buffer.concat(pieces));
}

function jsonOf(text: string | null): unknown {
  try {
    return text === null ? null : JSON.parse(text);
  } catch {
    return null;
  }
}

/** What holds the error that ended a stream, wherever its form puts it: in the event, in the response the event tells of,
 *  or in the choice that broke off. `null` for a stream that tells of none. */
function streamedError(text: string | null): unknown {
  const events = [...(text ?? "").matchAll(/^data:(.*"(?:error|failed_generation)".*)$/gm)].map(([, data = ""]) =>
    shortened(jsonOf(data), ANSWER_DEEPEST),
  );
  for (const event of events.reverse()) {
    if (!isFields(event)) continue;
    const [choice]: readonly unknown[] = Array.isArray(event.choices) ? event.choices : [];
    const holder = [event, event.response, choice].find((one) => isFields(one) && isFields(one.error));
    if (holder !== undefined) return holder;
    if (event.type === "error" || typeof event.failed_generation === "string") return event;
  }
  return null;
}

export type CallerDeps = {
  readonly send: Sender;
  readonly now: () => number;
  readonly pause: (ms: number, signal: AbortSignal) => Promise<void>;
  /** A signal that comes once that many milliseconds have passed. */
  readonly limit: (ms: number) => AbortSignal;
  /** After it no call is sent. */
  readonly closing: AbortSignal;
  /** Ends every call under way, and comes after `closing` or with it. */
  readonly ending: AbortSignal;
};

export class Caller {
  readonly #adapter: Adapter;
  readonly #ai: AiTested;
  readonly #withKey: boolean;
  readonly #settings: { readonly [field: string]: JsonValue };
  readonly #purse: Purse;
  readonly #deps: CallerDeps;
  readonly #url: string;
  /** What this AI was found to take, for the rest of the test. */
  #writes: number = WRITES[0];
  #limit = 0;
  #isStoreNamed = true;
  #answered = false;
  readonly answeredAs = new Set<string>();

  constructor(
    ai: AiTested,
    adapter: Adapter,
    withKey: boolean,
    settings: { readonly [field: string]: JsonValue } | null,
    purse: Purse,
    deps: CallerDeps,
  ) {
    this.#ai = ai;
    this.#adapter = adapter;
    this.#withKey = withKey;
    this.#settings = settings ?? {};
    this.#purse = purse;
    this.#deps = deps;
    const url = addressOf(ai.address);
    if (url === null) throw new TypeError("ai-tester: an address was taken that none may be sent to");
    this.#url = callsTo(url, ai.adapter as AdapterName);
  }

  /** Says the next thing in a conversation, which grows by it and by what is answered. */
  async say(talk: Conversation, messages: readonly Message[]): Promise<Called> {
    // The provider kept the call it could not take, so what is said to that one goes as words.
    const said = messages.map((one) =>
      one.kind === "result" && one.call === MISWRITTEN.id ? ({ kind: "words", text: one.text } as const) : one,
    );
    talk.history.push({ from: "us", messages: said });
    let manner: Manner = { writes: this.#writes, limit: this.#limit, isStoreNamed: this.#isStoreNamed };
    /** The account's limit, and not the AI, lowered what may be written. */
    let isHeldBack = false;
    let unexplained = 0;
    for (let tries = 0; ; ) {
      const { writes, limit, isStoreNamed } = manner;
      const got = await this.#try(talk, manner);
      if (got === "ceiling") return { ok: false, why: "ceiling" };
      if (got === "closed") return { ok: false, why: "unreached" };
      if ("answered" in got) {
        this.#answered = true;
        const { kept, stopped } = got.answered;
        if (kept.length > 0) talk.history.push({ from: "ai", kept });
        const reply = this.#replyOf(got.answered, got.ms);
        return { ok: true, reply, isFiltered: false, heldBackAt: isHeldBack && stopped === "length" ? writes : null };
      }
      if ("miswritten" in got) {
        this.#answered = true;
        // A call cut at its length comes so too.
        const reply: Reply = { ...SILENT, calls: [MISWRITTEN], stopped: "calls", ms: got.ms };
        return { ok: true, reply, isFiltered: false, heldBackAt: isHeldBack ? writes : null };
      }
      if ("key" in got) {
        if (got.key === "absent") return { ok: false, why: "key_absent" };
        if (got.key === "too_long") return { ok: false, why: "too_long" };
        if (got.key === "awaited") {
          await this.#deps.pause(KEY_ASKED_MS, this.#deps.closing);
          continue;
        }
        tries += 1;
        if (tries === TRIES)
          return { ok: false, why: got.key === "unreachable" ? "keyholder_unreachable" : "unreached" };
        await this.#deps.pause(Math.min(60_000, 1000 * 2 ** tries), this.#deps.closing);
        continue;
      }
      const { refused } = got;
      if (got.isUnexplained && ++unexplained < TRIES_UNEXPLAINED) {
        await this.#deps.pause(got.wait || 1000 * 2 ** unexplained, this.#deps.closing);
        continue;
      }
      const lower = WRITES.find((most) => most < writes);
      switch (refused) {
        case "filtered":
          return { ok: true, reply: { ...SILENT, stopped: "refused" }, isFiltered: true, heldBackAt: null };
        case "too_long":
          // Some count what may be written with what was sent.
          if (lower === undefined) return { ok: false, why: "too_long" };
          manner = { ...manner, writes: lower };
          break;
        case "over_rate":
          // What may be written counts in it, so a lower bound may fit.
          if (lower === undefined) return { ok: false, why: "over_rate" };
          isHeldBack = true;
          manner = { ...manner, writes: lower };
          break;
        case "limit_renamed":
          if (this.#adapter.name !== "openai-chat" || limit + 1 === BOUNDS.length)
            return { ok: false, why: "form_refused" };
          this.#limit = Math.max(this.#limit, limit + 1);
          break;
        case "store_unknown":
          if (this.#adapter.name !== "openai-chat" || !isStoreNamed) return { ok: false, why: "form_refused" };
          this.#isStoreNamed = false;
          break;
        case "writes_less":
          if (lower === undefined) return { ok: false, why: "form_refused" };
          // One text's own bound, lowered before for its length or the account's sake, says nothing of the others'.
          if (writes < this.#writes) manner = { ...manner, writes: lower };
          else this.#writes = lower;
          break;
        case "busy":
          tries += 1;
          if (tries === TRIES) return { ok: false, why: "unreached" };
          await this.#deps.pause(got.wait || Math.min(60_000, 1000 * 2 ** tries), this.#deps.closing);
          break;
        default:
          return { ok: false, why: refused };
      }
      manner = {
        writes: Math.min(manner.writes, this.#writes),
        limit: this.#limit,
        isStoreNamed: this.#isStoreNamed,
      };
    }
  }

  async #try({ told, tools, history }: Conversation, { writes, limit, isStoreNamed }: Manner): Promise<Tried> {
    const { model } = this.#ai;
    const { now, closing, ending } = this.#deps;
    const bound = limit === 0 ? {} : { bound: BOUNDS[limit] ?? null };
    const outgoing = this.#adapter.write({
      model,
      settings: { ...this.#settings, ...bound, ...(isStoreNamed ? {} : { store: null }) },
      told,
      tools: tools.map(toolOf),
      answer: null,
      turns: history,
      endUser: null,
      mostWritten: writes,
      mostSearches: 0,
    });
    if (outgoing.by !== "request") throw new TypeError("ai-tester: a program was asked where an address is");
    const { body } = outgoing;
    const { tokens, pictures } = weightOf(body);
    if (closing.aborted) return "closed";
    const held = await this.#purse.hold(tokens, writes);
    if (held === null) return "ceiling";
    if (closing.aborted) {
      this.#purse.settle(held, "not_charged");
      return "closed";
    }
    const began = now();
    try {
      const response = await this.#deps.send(this.#url, {
        method: "POST",
        headers: outgoing.headers,
        body,
        // What is sent goes to the address given and nowhere that address points.
        redirect: "manual",
        signal: AbortSignal.any([ending, this.#deps.limit(CALL_MS)]),
      });
      const { status, headers } = response;
      const says = headers.get(KEY_SAYS);
      if (this.#withKey && isKeySays(says)) {
        // Only of a call whose key was held can the AI have been reached.
        this.#purse.settle(held, KEPT_BACK.has(says) ? "not_charged" : "unknown");
        return { key: says };
      }
      const text = await textOf(response);
      const given = shortened(jsonOf(text), ANSWER_DEEPEST);
      // Google gives its error in a list. An error in any other shape than a provider's own, as a text alone, is not
      // stated here on purpose: whoever wrote it, the call then counts at the most it could cost.
      const holder: unknown = Array.isArray(given) ? given[0] : given;
      const isStated = isFields(holder) && isFields(holder.error);
      const came = { date: new Date(now()).toUTCString() };
      for (const [name, value] of headers) Object.assign(came, { [name]: value });
      const read =
        (status === 200 || status >= 400) && text !== null
          ? this.#adapter.read(
              { by: "request", status, headers: came, body: isFields(given) ? JSON.stringify(given) : text },
              history,
            )
          : null;
      // An answer cut before it said a word may come as an error.
      const isAnswer =
        (status === 200 && !isStated) || (read !== null && !("what" in read) && read.stopped === "length");
      if (isAnswer && read !== null && !("what" in read) && !isFilter(read)) {
        this.#purse.settle(held, usageOf(read));
        if (read.model !== null) this.answeredAs.add(read.model);
        return { answered: read, ms: Math.max(0, Math.round(now() - began)) };
      }
      const error = errorIn(given ?? streamedError(text));
      if (isMiswritten(status, error)) {
        // The AI wrote, and what that took nobody says.
        this.#purse.settle(held, "unknown");
        return { miswritten: true, ms: Math.max(0, Math.round(now() - began)) };
      }
      // Cloudflare's gateway says by a code of its own, whatever the status, that it lost the provider.
      const isLost =
        isFields(given) && given.success === false && read !== null && "what" in read && read.what === "down";
      // An answer that failed or could not be read may have been charged, and so may one that a gateway lost. A server
      // that states an error of its own did not answer.
      const isCharged = status === 200 || UNSURE.has(status) || (status >= 500 && !isStated) || isLost;
      this.#purse.settle(held, isCharged ? "unknown" : "not_charged");
      const isMore = this.#answered && (tools.length > 0 || pictures > 0);
      // A redirect says that the address is not the form's.
      const refused =
        status >= 300 && status < 400
          ? "model_unknown"
          : isLost
            ? "busy"
            : this.#meant(status, meaningOf(status, error, isMore), read);
      const isEnding = refused === "model_unknown" || refused === "key_refused" || refused === "form_refused";
      return {
        refused,
        wait: waitOf(headers, now()),
        isUnexplained: this.#answered && isEnding && isUnexplained(statusOf(status, error), error),
      };
    } catch (failure) {
      const cause = failure instanceof Error ? (failure.cause as Fields | undefined) : undefined;
      this.#purse.settle(held, UNSENT.has(String(cause?.code)) ? "not_charged" : "unknown");
      return { refused: "busy", wait: null };
    }
  }

  /** What a refusal means: by `refusal.ts`; and where that finds nothing in it, by the adapter, which knows the
   *  providers' codes. */
  #meant(status: number, meant: Refusal, read: Answered | Unread | null): Refusal {
    // One that answered before is there, whatever an error within an answer says of the model.
    if (status === 200 && meant === "model_unknown" && this.#answered) return "busy";
    if (read === null || (meant !== "busy" && meant !== "form_refused")) return meant;
    const known = "what" in read ? MEANS[read.what] : "filtered";
    if (status === 200) return known;
    // Some call every error their server's. A model that answered before is there, whatever is refused now, and a server
    // that is down may not know its models.
    const isUnsure =
      known === "form_refused" ||
      (known === "busy" && !("what" in read && read.what === "limit")) ||
      (known === "model_unknown" && (this.#answered || status >= 500));
    return isUnsure ? meant : known;
  }

  #replyOf(answered: Answered, ms: number): Reply {
    const { text, calls, stopped, model } = answered;
    const used = usageOf(answered);
    const isLong = text.length > TEXT_MOST;
    return {
      text: text.slice(0, TEXT_MOST),
      calls: calls.map(({ id, tool, takes }) => ({
        id: id.slice(0, TEXT_MOST),
        tool: tool.slice(0, TEXT_MOST),
        takes: isDeeper(takes, DEEPEST) || JSON.stringify(takes).length > TEXT_MOST ? null : takes,
      })),
      stopped: (isLong && stopped === "finished") || stopped === "length_unknown" ? "length" : stopped,
      model,
      input: used.input === null ? null : sentOf(used),
      output: used.output,
      ms,
    };
  }
}

/** A call that the AI wrote so that its provider could not take it: as one whose arguments cannot be read, which is what
 *  other providers hand over in its place, so that it counts alike. */
const MISWRITTEN: Reply["calls"][number] = { id: "miswritten", tool: "", takes: null };
const SILENT: Reply = { text: "", calls: [], stopped: "finished", model: null, input: null, output: null, ms: null };

/** How many pictures a request holds, and the most tokens it can be counted at: a token is a byte at least, but for a
 *  picture, whose bytes are not read as text. */
function weightOf(body: string): { readonly tokens: number; readonly pictures: number } {
  let pictures = 0;
  const words = body.replace(/"(data:image\/png;base64,)?iVBORw0KGgo[A-Za-z0-9+/=]*"/g, () => {
    pictures += 1;
    return "";
  });
  return { tokens: Buffer.byteLength(words) + pictures * PICTURE, pictures };
}
