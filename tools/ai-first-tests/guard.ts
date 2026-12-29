// The money guard: the last thing before a call goes out, and it trusts nothing that comes before it. The most a call can
// cost is written in the ledger before the call is sent, and what it did cost after. Nothing is sent where the ledger can't
// be read or written, once the stop is pressed, past a ceiling, or in a form whose cost it can't reckon.
import { closeSync, existsSync, fsyncSync, openSync, readFileSync, rmSync, writeSync } from "node:fs";
import { CEILINGS, MODEL, MOST_BYTES, MOST_WRITTEN, modelOf, PICTURE, type Prices, type Provider } from "./settings.ts";

/** How long is waited for a ledger that another program has. One thing done with it takes some thousandths of a second. */
const LOCK_MS = 3_000;
/** Takes the lock, or fails where it stands there for longer than that. Nothing else goes on meanwhile. */
function lockAt(lock: string): void {
  for (const until = performance.now() + LOCK_MS; ; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5))
    try {
      return closeSync(openSync(lock, "wx"));
    } catch (failure) {
      if ((failure as { readonly code?: unknown }).code !== "EEXIST" || performance.now() > until) throw failure;
    }
}

/** A price for a million tokens, as billionths of a dollar for one. */
const each = (price: string): number => Math.ceil(Number(price) * 1000);
/** The prices that hold for a call that sends so many tokens. */
function pricesFor(id: string, sent: number): Prices {
  const { prices, long } = modelOf(id);
  return long !== null && sent > long.above ? long.prices : prices;
}
/** What so many tokens sent and written cost at the most: each sent at the dearest price there is for one. */
function dearest(id: string, sent: number, wrote: number): number {
  const { input, cache_read, cache_write, cache_write_long, output } = pricesFor(id, sent);
  return sent * Math.max(...[input, cache_read, cache_write, cache_write_long].map(each)) + wrote * each(output);
}

type Fields = { readonly [field: string]: unknown };
const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;

type Line =
  | { readonly at: string; readonly call: string; readonly step: string; readonly holds: number }
  | { readonly at: string; readonly call: string; readonly took: number };
const isLine = (value: unknown): value is Line =>
  isFields(value) &&
  typeof value.call === "string" &&
  ((typeof value.step === "string" && isCount(value.holds)) || isCount(value.took));

/** What an answer says that a call used, each token sent counted once. */
type Use = { readonly [M in keyof Prices]: number };
/** What a request holds: whether all of it is known here, and its pictures, each as the text it is sent as. */
type Holds = { readonly isKnown: boolean; readonly pictures: readonly string[] };
type Form = {
  /** Every field a request may have. One not named here may cost what this file doesn't know of. */
  readonly fields: ReadonlySet<string>;
  /** The field that bounds the answer. */
  readonly bound: string;
  /** The most tokens the provider adds of its own to what is sent. */
  readonly adds: number;
  readonly isOurTool: (tool: Fields) => boolean;
  readonly holds: (given: Fields) => Holds;
  readonly use: (usage: Fields) => Use | null;
  /** Whether what came with status 429 says that the call was turned away before the AI was given it. */
  readonly isTooFast: (answer: unknown) => boolean;
};
const errorIn = (answer: unknown): Fields => (isFields(answer) && isFields(answer.error) ? answer.error : {});
const words = (list: string): ReadonlySet<string> => new Set(list.split(" "));
const BASE64 = /^[A-Za-z0-9+/]+=*$/;
/** A count that may be left out, which is then nothing. One that is there and is no count leaves the use unknown. */
const orNone = (value: unknown): unknown => value ?? 0;
const useOf = (use: { readonly [M in keyof Prices]: unknown }): Use | null =>
  Object.values(use).every(isCount) ? (use as Use) : null;

/** What a request in OpenAI's form may hold: words, and calls of our own tools. A picture, a file or an earlier answer named
 *  by its id costs more than its bytes tell. */
const KINDS = words("message reasoning function_call function_call_output input_text output_text");
const PICTURE_URL = "data:image/png;base64,";
const isPictureUrl = (url: string): boolean => url.startsWith(PICTURE_URL) && BASE64.test(url.slice(PICTURE_URL.length));

/** The blocks of an answer of Anthropic's that may be sent back to it, as they came. */
const SENT_BACK = words("text tool_use thinking redacted_thinking");
/** The blocks of our own in Anthropic's form, but for pictures, each with every field it may have. */
const OURS: { readonly [kind: string]: ReadonlySet<string> } = {
  text: words("type text"),
  tool_result: words("type tool_use_id content"),
};
const isOurs = (block: Fields): boolean => {
  const fields = Object.hasOwn(OURS, String(block.type)) ? OURS[String(block.type)] : undefined;
  if (fields === undefined || !Object.keys(block).every((field) => fields.has(field))) return false;
  return typeof (block.type === "text" ? block.text : block.content) === "string";
};
/** The bytes of a picture that is sent whole, or `null`. */
function pictureIn({ type, source, ...more }: Fields): string | null {
  if (type !== "image" || Object.keys(more).length > 0 || !isFields(source)) return null;
  const { type: kind, media_type, data, ...other } = source;
  const isWhole = kind === "base64" && media_type === "image/png" && Object.keys(other).length === 0;
  return isWhole && typeof data === "string" && BASE64.test(data) ? data : null;
}

const hasOnly = (one: Fields, fields: ReadonlySet<string> | undefined): boolean =>
  fields !== undefined && Object.keys(one).every((field) => fields.has(field));
/** What a message of ours, a tool's answer and a tool may have in the chat form. */
const [SAID, TOLD, FUNCTION] = [words("role content"), words("role tool_call_id content"), words("type function")];
/** The signature of what Google's AI thought, which it asks to have back. */
const isExtra = (extra: unknown): boolean =>
  isFields(extra) &&
  hasOnly(extra, words("google")) &&
  isFields(extra.google) &&
  hasOnly(extra.google, words("thought_signature thought")) &&
  Object.values(extra.google).every((value) => typeof value === "string" || typeof value === "boolean");
/** An answer in the chat form that is sent back as it came: words, and calls of our own tools. What else it has is empty. */
function isChatAnswer(message: Fields): boolean {
  const { role: _, content, refusal, tool_calls: calls, extra_content: extra, ...more } = message;
  const isCall = (call: unknown): boolean =>
    isFields(call) &&
    hasOnly(call, words("id type function index extra_content")) &&
    call.type === "function" &&
    isFields(call.function) &&
    hasOnly(call.function, words("name arguments")) &&
    (call.extra_content === undefined || isExtra(call.extra_content));
  return (
    [content ?? "", refusal ?? ""].every((text) => typeof text === "string") &&
    (calls === undefined || calls === null || (Array.isArray(calls) && calls.every(isCall))) &&
    (extra === undefined || extra === null || isExtra(extra)) &&
    Object.values(more).every((value) => value === null)
  );
}

const FORMS: { readonly [P in Provider]: Form } = {
  openai: {
    fields: words("model instructions input tools text max_output_tokens safety_identifier store stream reasoning include"),
    bound: "max_output_tokens",
    adds: 0,
    isOurTool: ({ type }) => type === "function",
    holds({ input }) {
      const items = [input].flat();
      const parts = items.flatMap((item) => (isFields(item) && Array.isArray(item.content) ? item.content : []));
      const isKnown = (one: unknown) =>
        typeof one === "string" ||
        (isFields(one) && KINDS.has(String(one.type ?? "message")) && typeof (one.output ?? "") === "string");
      const pictures = parts.flatMap((one) => {
        const url = isFields(one) && one.type === "input_image" ? one.image_url : null;
        return typeof url === "string" && isPictureUrl(url) ? [url] : [];
      });
      return { isKnown: items.every(isKnown) && parts.filter((one) => !isKnown(one)).length === pictures.length, pictures };
    },
    use({ input_tokens: sent, input_tokens_details: given, output_tokens: output }) {
      const details = isFields(given) ? given : {};
      const [cache_read, cache_write] = [orNone(details.cached_tokens), orNone(details.cache_write_tokens)];
      if (!isCount(sent) || !isCount(cache_read) || !isCount(cache_write)) return null;
      // Those of the cache are counted among what was sent.
      const input = sent - cache_read - cache_write;
      return useOf({ input, cache_read, cache_write, cache_write_long: 0, output });
    },
    isTooFast: (answer) => errorIn(answer).code === "rate_limit_exceeded",
  },
  anthropic: {
    fields: words("model system messages tools max_tokens stream metadata"),
    bound: "max_tokens",
    // Where tools are offered it tells the AI of them, in up to 406 tokens by its page of prices.
    adds: 500,
    isOurTool: ({ type }) => type === undefined || type === "custom",
    holds({ system, messages }) {
      const pictures: string[] = [];
      const isKnown = (message: unknown): boolean => {
        if (!isFields(message) || Object.keys(message).some((field) => field !== "role" && field !== "content")) return false;
        const { role, content } = message;
        if (typeof content === "string") return role === "user" || role === "assistant";
        if (!Array.isArray(content) || !content.every(isFields)) return false;
        if (role === "assistant") return content.every(({ type }) => SENT_BACK.has(String(type)));
        return (
          role === "user" &&
          content.every((block) => {
            const picture = pictureIn(block);
            if (picture !== null) pictures.push(picture);
            return picture !== null || isOurs(block);
          })
        );
      };
      const isAll = typeof (system ?? "") === "string" && Array.isArray(messages) && messages.every(isKnown);
      return { isKnown: isAll, pictures };
    },
    use(usage) {
      const { input_tokens: input, output_tokens: output } = usage;
      const made = isFields(usage.cache_creation) ? usage.cache_creation : {};
      const [cache_read, all] = [orNone(usage.cache_read_input_tokens), orNone(usage.cache_creation_input_tokens)];
      const [short, long] = [orNone(made.ephemeral_5m_input_tokens), orNone(made.ephemeral_1h_input_tokens)];
      if (!isCount(all) || !isCount(short) || !isCount(long)) return null;
      // Those written to the cache are stated in all and by how long they are kept: the greater of the two counts.
      const cache_write = Math.max(all - long, short);
      return useOf({ input, cache_read, cache_write, cache_write_long: long, output });
    },
    isTooFast: (answer) => errorIn(answer).type === "rate_limit_error",
  },
  "google-ai-studio": {
    // Without `store`, `reasoning_effort` and `extra_body`, by which a cache that is paid by the hour could be named.
    fields: words("model messages tools max_tokens stream"),
    bound: "max_tokens",
    // Its page of prices says that its own words on tools are charged, and not how many they are.
    adds: 2_000,
    isOurTool: (tool) => tool.type === "function" && hasOnly(tool, FUNCTION) && isFields(tool.function),
    holds({ messages }) {
      const pictures: string[] = [];
      const isPart = (part: unknown): boolean => {
        if (!isFields(part)) return false;
        if (part.type === "text") return hasOnly(part, OURS.text) && typeof part.text === "string";
        const { type, image_url: image, ...more } = part;
        if (type !== "image_url" || !isFields(image) || Object.keys(more).length > 0) return false;
        const { url, ...other } = image;
        if (typeof url !== "string" || Object.keys(other).length > 0 || !isPictureUrl(url)) return false;
        pictures.push(url);
        return true;
      };
      const isKnown = (message: unknown): boolean => {
        if (!isFields(message)) return false;
        const { role, content } = message;
        if (role === "assistant") return isChatAnswer(message);
        if (role === "tool") return hasOnly(message, TOLD) && typeof content === "string";
        if (!hasOnly(message, SAID) || (role !== "system" && role !== "user")) return false;
        return typeof content === "string" || (role === "user" && Array.isArray(content) && content.every(isPart));
      };
      return { isKnown: Array.isArray(messages) && messages.every(isKnown), pictures };
    },
    use({ prompt_tokens: sent, prompt_tokens_details: given, completion_tokens: said, completion_tokens_details: made, total_tokens: all }) {
      const cache_read = orNone(isFields(given) ? given.cached_tokens : 0);
      const thought = orNone(isFields(made) ? made.reasoning_tokens : 0);
      if (!isCount(sent) || !isCount(cache_read) || !isCount(said) || !isCount(thought) || !isCount(all)) return null;
      // What the AI thought is charged and may be left out of what it said, so all that wasn't sent counts as written.
      const output = all - sent;
      if (output < said || output < thought) return null;
      // What was written to the cache isn't stated; the guard counts all that was sent at the dearest price anyway.
      return useOf({ input: sent - cache_read, cache_read, cache_write: 0, cache_write_long: 0, output });
    },
    // Its page on billing says that a call refused with a status of 400 to 599 isn't charged. Only its own word for one over
    // a limit is let off, whose answer may stand in a list by itself.
    isTooFast: (answer) =>
      errorIn(Array.isArray(answer) && answer.length === 1 ? answer[0] : answer).status === "RESOURCE_EXHAUSTED",
  },
};

/** What an answer says that its call used, or `null` where it doesn't, or not in a form known here. */
function useIn(id: string, answer: unknown): Use | null {
  return isFields(answer) && isFields(answer.usage) ? FORMS[modelOf(id).provider].use(answer.usage) : null;
}
const sentIn = ({ output: _, ...sent }: Use): number => Object.values(sent).reduce((sum, count) => sum + count, 0);
/** What a call cost by the use its answer states, each token at its own price, or `null`. The guard itself counts more. */
export function statedCost(id: string, answer: unknown): number | null {
  const use = useIn(id, answer);
  if (use === null) return null;
  const prices = pricesFor(id, sentIn(use));
  return (Object.keys(use) as (keyof Prices)[]).reduce((sum, metered) => sum + use[metered] * each(prices[metered]), 0);
}

/** The most a request can cost, or why that can't be reckoned: a token for each byte, and for a picture what no provider is
 *  known to pass. A picture is taken only where `pictures` says so, and whole. */
function mostOf(id: string, body: string, mostWritten: number, mostBytes: number, pictures: boolean): number | string {
  const form = FORMS[modelOf(id).provider];
  if (Buffer.byteLength(body) > mostBytes) return "it sends too much";
  let given: unknown;
  try {
    given = JSON.parse(body);
  } catch {
    return "it is no JSON";
  }
  if (!isFields(given)) return "it is no request";
  const other = Object.keys(given).find((field) => !form.fields.has(field));
  if (other !== undefined) return `it has the field ${other}`;
  if (given.model !== id) return "it asks another model";
  const writes = given[form.bound];
  if (!isCount(writes) || writes < 1) return "it states no bound for the answer";
  if (writes > mostWritten) return "it lets the answer be too long";
  if ((given.stream ?? false) !== false) return "it asks for a stream, in which no cost can be read";
  if (![given.tools ?? []].flat().every((tool) => isFields(tool) && form.isOurTool(tool)))
    return "it offers a tool of the provider's";
  const holds = form.holds(given);
  if (!holds.isKnown || (holds.pictures.length > 0 && !pictures)) return "it holds more than words";
  const drawn = holds.pictures.reduce((sum, picture) => sum + picture.length, 0);
  const sent = Buffer.byteLength(body) - drawn + holds.pictures.length * PICTURE + form.adds;
  return dearest(id, sent, writes);
}

export type Held = { readonly ok: true; readonly call: string } | { readonly ok: false; readonly why: string };
export type Guard = ReturnType<typeof guard>;

/** `ledger` must be there already (`newLedger`): one that is gone is no reason to begin at nothing. While `stop` is there,
 *  nothing goes out. One guard lets one model be asked, of those in `settings.ts`. */
export function guard({ ledger, stop, model = MODEL, ceilings = CEILINGS, mostWritten = MOST_WRITTEN, mostBytes = MOST_BYTES, pictures = false }: {
  readonly ledger: string;
  readonly stop: string;
  readonly model?: string;
  readonly ceilings?: typeof CEILINGS;
  readonly mostWritten?: number;
  readonly mostBytes?: number;
  readonly pictures?: boolean;
}) {
  const form = FORMS[modelOf(model).provider];
  const lock = `${ledger}.lock`;
  let made = 0;
  /** Does one thing with the ledger while no other program does, and waits a little where one does. A lock left by one that
   *  was stopped is a person's to take away, once they have looked. */
  function alone<T>(work: (lines: readonly Line[], add: (line: Line) => void) => T): T {
    lockAt(lock);
    try {
      const text = readFileSync(ledger, "utf8");
      const lines = text.split("\n").filter((line) => line !== "").map((line): unknown => JSON.parse(line));
      if (text !== "" && !text.endsWith("\n")) throw new Error("its last line is not whole");
      if (!lines.every(isLine)) throw new Error("a line of it is in no form known here");
      return work(lines, (line) => {
        const file = openSync(ledger, "r+");
        try {
          const written = Buffer.from(`${JSON.stringify(line)}\n`);
          if (writeSync(file, written, 0, written.length, Buffer.byteLength(text)) !== written.length)
            throw new Error("it could not be written whole");
          fsyncSync(file);
        } finally {
          closeSync(file);
        }
      });
    } finally {
      rmSync(lock);
    }
  }
  /** What each call counts as: what it took, or all it may take while that isn't known. */
  function counted(lines: readonly Line[]) {
    const calls = new Map<string, { step: string; holds: number; took: number | null }>();
    for (const line of lines)
      if ("holds" in line) calls.set(line.call, { step: line.step, holds: line.holds, took: null });
      else {
        const call = calls.get(line.call);
        if (call === undefined) throw new Error("it tells of a call it holds nothing for");
        call.took = line.took;
      }
    const sum = (step: string | null) =>
      [...calls.values()].reduce((all, one) => all + (step === null || one.step === step ? (one.took ?? one.holds) : 0), 0);
    return { calls, sum, dearer: [...calls.values()].some(({ holds, took }) => took !== null && took > holds) };
  }
  const now = () => new Date().toISOString();
  return {
    /** Holds the most a call can cost, before it is sent: a token is never less than one byte. */
    hold(step: string, body: string): Held {
      const no = (why: string): Held => ({ ok: false, why });
      const holds = mostOf(model, body, mostWritten, mostBytes, pictures);
      if (typeof holds === "string") return no(holds);
      try {
        return alone((lines, add) => {
          const { calls, sum, dearer } = counted(lines);
          if (dearer) return no("a call before it cost more than it could: the prices or the bound are wrong");
          if (sum(null) + holds > ceilings.all) return no("it could pass the ceiling for all calls");
          if (sum(step) + holds > ceilings.step) return no("it could pass the ceiling for a step");
          if (existsSync(stop)) return no("the stop is pressed");
          made += 1;
          const call = `${calls.size + 1}-${process.pid}-${made}`;
          add({ at: now(), call, step, holds });
          // Looked for again, so that it holds from the moment it is pressed.
          return existsSync(stop) ? no("the stop is pressed") : { ok: true, call };
        });
      } catch (failure) {
        return no(`the ledger can't be used (${failure instanceof Error ? failure.message : "unknown"})`);
      }
    },
    /** Writes what a call cost by the use it stated. One that stated none, or was refused, goes on counting as all it
     *  could. Fails where that can't be written: what was held then stands. */
    settle(call: string, answer: unknown, status = 200): number | null {
      // A call turned away for coming too fast was never given to the AI, and so cost nothing. Nothing else is let off.
      if (status === 429 && form.isTooFast(answer)) {
        alone((_, add) => add({ at: now(), call, took: 0 }));
        return 0;
      }
      const use = useIn(model, answer);
      if (use === null) return null;
      const took = dearest(model, sentIn(use), use.output);
      alone((_, add) => add({ at: now(), call, took }));
      return took;
    },
    /** What was spent so far, at the most. */
    spent: (step: string | null = null): number => alone((lines) => counted(lines).sum(step)),
  };
}

/** Begins a ledger where there is none. */
export function newLedger(path: string): void {
  closeSync(openSync(path, "wx"));
}
