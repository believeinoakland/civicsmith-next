// Sends one AI its requests: within the ceiling, tried again while it is busy, and with the key kept out of everything
// that comes back.

import type { JsonValue, Message, Reply } from "@civicsmith/found-ai-gate";
import type { AiTested, EndedEarly } from "../contract.ts";
import { addressOf } from "../src/asked.ts";
import { type Fields, isFields } from "../src/wire.ts";
import type { Adapter, Answered, Asking } from "./adapters/adapter.ts";
import type { Purse } from "./money.ts";
import { errorIn, meaningOf, type Refusal } from "./refusal.ts";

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
/** The tokens a page's picture is weighed at: more than any provider is known to count for one of its size, some models
 *  counting many times what others do. */
const PICTURE = 30_000;
const TRIES = 8;
const CALL_MS = 10 * 60_000;
const WAIT_MOST_MS = 5 * 60_000;
const ANSWER_MOST_BYTES = 8 * 1024 * 1024;
/** Longer than any answer the gate asks for. What is past it is not taken, so that results stay of a size to send. */
const TEXT_MOST = 20_000;
/** Shorter than any provider's key. A server that asks for none is often given a common word, which its answers may hold. */
const SECRET_LEAST = 12;
/** As deep as the gate reads a call's arguments. */
const DEEPEST = 32;
/** As deep as anything of an answer is taken. What is deeper is dropped, since it could not be written out again. */
const ANSWER_DEEPEST = 200;
/** What a gateway says when it gave up on an answer that may have been written. */
const GATEWAY = new Set([502, 504, 520, 524]);

/** Failures that come before a request was sent, so that nothing was charged. */
const UNSENT = new Set([
  "ECONNREFUSED",
  "ENOTFOUND",
  "EAI_AGAIN",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "UND_ERR_CONNECT_TIMEOUT",
]);

export type Conversation = { readonly told: string; readonly tools: Asking["tools"]; readonly history: JsonValue[] };
export type Called =
  | { readonly ok: true; readonly reply: Reply }
  | { readonly ok: false; readonly why: EndedEarly | "too_long" | "unreached" | "form_refused" };

type Tried =
  | "ceiling"
  | "closed"
  | { readonly answered: Answered; readonly ms: number }
  | { readonly refused: Refusal; readonly wait: number | null };
/** What a request asks of the AI beside the conversation, which its refusals may change. */
type Manner = { readonly writes: number; readonly extras: boolean; readonly limit: number };

const isDeeper = (value: JsonValue, most: number): boolean =>
  typeof value === "object" &&
  value !== null &&
  (most === 0 || Object.values(value).some((within: JsonValue) => isDeeper(within, most - 1)));

/** How long the provider asks to be left alone, or `null` where it does not say. */
function waitOf(headers: Headers, now: number): number | null {
  const given = headers.get("retry-after");
  if (given === null) return null;
  const ms = /^\d+(\.\d+)?$/.test(given) ? Number(given) * 1000 : Date.parse(given) - now;
  return Number.isFinite(ms) ? Math.min(Math.max(ms, 0), WAIT_MOST_MS) : null;
}

async function jsonOf(response: Response): Promise<unknown> {
  const pieces: Uint8Array[] = [];
  let size = 0;
  for await (const piece of response.body ?? []) {
    size += piece.length;
    if (size > ANSWER_MOST_BYTES) return null;
    pieces.push(piece);
  }
  try {
    return JSON.parse(new TextDecoder().decode(Buffer.concat(pieces)));
  } catch {
    return null;
  }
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
  readonly #key: string | null;
  readonly #settings: { readonly [field: string]: JsonValue };
  readonly #purse: Purse;
  readonly #deps: CallerDeps;
  readonly #url: string;
  /** What this AI was found to take, for the rest of the test. */
  #writes: number = WRITES[0];
  #extras = true;
  #limit = 0;
  #answered = false;
  readonly answeredAs = new Set<string>();

  constructor(
    ai: AiTested,
    adapter: Adapter,
    key: string | null,
    settings: { readonly [field: string]: JsonValue } | null,
    purse: Purse,
    deps: CallerDeps,
  ) {
    this.#ai = ai;
    this.#adapter = adapter;
    this.#key = key;
    this.#settings = settings ?? {};
    this.#purse = purse;
    this.#deps = deps;
    const url = addressOf(ai.address);
    if (url === null) throw new TypeError("ai-tester: an address was taken that none may be sent to");
    const path = url.pathname.replace(/\/+$/, "");
    url.pathname = path.endsWith(adapter.path) ? path : `${path}${adapter.path}`;
    this.#url = url.href;
  }

  /** Says the next thing in a conversation, which grows by it and by what is answered. */
  async say(talk: Conversation, messages: readonly Message[]): Promise<Called> {
    talk.history.push(...this.#adapter.said(messages));
    let manner: Manner = { writes: this.#writes, extras: this.#extras, limit: this.#limit };
    for (let tries = 0; ; ) {
      const { writes, extras, limit } = manner;
      const got = await this.#try(talk, manner);
      if (got === "ceiling") return { ok: false, why: "ceiling" };
      if (got === "closed") return { ok: false, why: "unreached" };
      if ("answered" in got) {
        this.#answered = true;
        // Only now is it known that they were what was refused.
        if (!extras) this.#extras = false;
        talk.history.push(...got.answered.kept);
        return { ok: true, reply: this.#replyOf(got.answered, got.ms) };
      }
      const { refused } = got;
      const lower = WRITES.find((most) => most < writes);
      switch (refused) {
        case "filtered":
          return { ok: true, reply: { ...SILENT, stopped: "refused" } };
        case "too_long":
          // Some count what may be written with what was sent.
          if (lower === undefined) return { ok: false, why: "too_long" };
          manner = { ...manner, writes: lower };
          break;
        case "limit_renamed":
          if (limit + 1 === this.#adapter.limits.length) return { ok: false, why: "form_refused" };
          this.#limit = Math.max(this.#limit, limit + 1);
          break;
        case "writes_less":
          if (lower === undefined) return { ok: false, why: "form_refused" };
          this.#writes = Math.min(this.#writes, lower);
          break;
        case "form_refused":
          if (!extras || Object.keys(this.#adapter.extras).length === 0) return { ok: false, why: "form_refused" };
          manner = { ...manner, extras: false };
          break;
        case "busy":
          tries += 1;
          if (tries === TRIES) return { ok: false, why: "unreached" };
          await this.#deps.pause(got.wait ?? Math.min(60_000, 1000 * 2 ** tries), this.#deps.closing);
          break;
        default:
          return { ok: false, why: refused };
      }
      manner = {
        writes: Math.min(manner.writes, this.#writes),
        extras: manner.extras && this.#extras,
        limit: this.#limit,
      };
    }
  }

  async #try({ told, tools, history }: Conversation, { writes, extras, limit }: Manner): Promise<Tried> {
    const { model } = this.#ai;
    const { now, closing, ending } = this.#deps;
    const { body: bodyOf, extras: more, limits } = this.#adapter;
    const body = JSON.stringify({
      ...this.#settings,
      ...(extras ? more : {}),
      ...bodyOf({ model, told, tools, history }),
      [limits[limit] ?? limits[0]]: writes,
    });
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
        headers: { "content-type": "application/json", ...this.#adapter.headers(this.#key) },
        body,
        // The key goes to the address given and nowhere that address points.
        redirect: "manual",
        signal: AbortSignal.any([ending, this.#deps.limit(CALL_MS)]),
      });
      const { status, headers } = response;
      const given = this.#cleaned(await jsonOf(response));
      const read = status === 200 && isFields(given) ? this.#adapter.read(given as Fields) : null;
      if (read !== null && !("error" in read)) {
        this.#purse.settle(held, read.usage);
        if (read.model !== null) this.answeredAs.add(read.model);
        return { answered: read, ms: Math.max(0, Math.round(now() - began)) };
      }
      // An answer that failed or could not be read may have been charged, and so may one that a gateway lost. A server
      // that states an error of its own did not answer.
      const isStated = isFields(given) && isFields(given.error);
      const isCharged = status === 200 || GATEWAY.has(status) || (status >= 500 && !isStated);
      this.#purse.settle(held, isCharged ? "unknown" : "not_charged");
      const isMore = this.#answered && (tools.length > 0 || pictures > 0);
      // A redirect says that the address is not the form's.
      const refused =
        status >= 300 && status < 400 ? "model_unknown" : meaningOf(status, read?.error ?? errorIn(given), isMore);
      return { refused, wait: waitOf(headers, now()) };
    } catch (failure) {
      const cause = failure instanceof Error ? (failure.cause as Fields | undefined) : undefined;
      this.#purse.settle(held, UNSENT.has(String(cause?.code)) ? "not_charged" : "unknown");
      return { refused: "busy", wait: null };
    }
  }

  /** What came back as deep as it is taken, with the key taken out wherever it stands, since an address may answer with
   *  what it was sent. */
  #cleaned(given: unknown): unknown {
    const key = this.#key;
    const isSecret = key !== null && key.length >= SECRET_LEAST;
    const words = (text: string): string => (isSecret ? text.replaceAll(key, "[key]") : text);
    const clean = (value: unknown, most: number): unknown => {
      if (typeof value === "string") return words(value);
      if (typeof value !== "object" || value === null) return value;
      if (most === 0) return null;
      if (Array.isArray(value)) return value.map((within) => clean(within, most - 1));
      return Object.fromEntries(Object.entries(value).map(([name, within]) => [words(name), clean(within, most - 1)]));
    };
    return clean(given, ANSWER_DEEPEST);
  }

  #replyOf({ text, calls, stopped, model, usage }: Answered, ms: number): Reply {
    const { input, cacheRead, cacheWrite, output } = usage;
    const isLong = text.length > TEXT_MOST;
    return {
      text: text.slice(0, TEXT_MOST),
      calls: calls.map(({ id, tool, takes }) => ({
        id: id.slice(0, TEXT_MOST),
        tool: tool.slice(0, TEXT_MOST),
        takes: isDeeper(takes, DEEPEST) || JSON.stringify(takes).length > TEXT_MOST ? null : takes,
      })),
      stopped: isLong && stopped === "finished" ? "length" : stopped,
      model,
      input: input === null ? null : input + cacheRead + cacheWrite,
      output,
      ms,
    };
  }
}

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
