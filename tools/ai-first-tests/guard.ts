// The money guard: the last thing before a call goes out, and it trusts nothing that comes before it. The most a call can
// cost is written in the ledger before the call is sent, and what it did cost after. Nothing is sent where the ledger can't
// be read or written, once the stop is pressed, past a ceiling, or in a form whose cost it can't reckon.
import { closeSync, existsSync, fsyncSync, openSync, readFileSync, rmSync, writeSync } from "node:fs";
import { CEILINGS, MODEL, MOST_BYTES, MOST_WRITTEN, PICTURE, PRICES } from "./settings.ts";

/** A price for a million tokens, as billionths of a dollar for one. */
const each = (price: string): number => Math.ceil(Number(price) * 1000);
const DEAREST_READ = Math.max(...[PRICES.input, PRICES.cache_read, PRICES.cache_write, PRICES.cache_write_long].map(each));
const WRITTEN = each(PRICES.output);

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

/** Every field a request may have. One not named here may cost what this file doesn't know of. */
const FIELDS = new Set(
  "model instructions input tools text max_output_tokens safety_identifier store stream reasoning include".split(" "),
);
/** What a request may hold: words, and calls of our own tools. A picture, a file or an earlier answer named by its id costs
 *  more than its bytes tell. */
const KINDS = new Set(["message", "reasoning", "function_call", "function_call_output", "input_text", "output_text"]);

/** A picture sent whole within a request, whose bytes are not read as text. */
const PICTURES = /"data:image\/png;base64,[A-Za-z0-9+/=]*"/g;
/** The most tokens a request can be counted at: one for each byte, and for a picture what no provider is known to pass. */
const mostRead = (body: string): number =>
  Buffer.byteLength(body.replace(PICTURES, '""')) + (body.match(PICTURES)?.length ?? 0) * PICTURE;

/** Why the cost of a request can't be reckoned, or `null`. A picture is taken only where `pictures` says so, and whole. */
function unknownIn(body: string, mostWritten: number, mostBytes: number, pictures: boolean): string | null {
  if (Buffer.byteLength(body) > mostBytes) return "it sends too much";
  let given: unknown;
  try {
    given = JSON.parse(body);
  } catch {
    return "it is no JSON";
  }
  if (!isFields(given)) return "it is no request";
  const other = Object.keys(given).find((field) => !FIELDS.has(field));
  if (other !== undefined) return `it has the field ${other}`;
  if (given.model !== MODEL) return "it asks another model";
  if (!isCount(given.max_output_tokens) || given.max_output_tokens < 1) return "it states no bound for the answer";
  if (given.max_output_tokens > mostWritten) return "it lets the answer be too long";
  if (![given.tools ?? []].flat().every((tool) => isFields(tool) && tool.type === "function"))
    return "it offers a tool of the provider's";
  const items = [given.input].flat();
  const parts = items.flatMap((item) => (isFields(item) && Array.isArray(item.content) ? item.content : []));
  const isKnown = (one: unknown) => typeof one === "string" || (isFields(one) && KINDS.has(String(one.type ?? "message")));
  const isPicture = (one: unknown) =>
    pictures && isFields(one) && one.type === "input_image" && new RegExp(`^${PICTURES.source}$`).test(JSON.stringify(one.image_url));
  return items.every(isKnown) && parts.every((one) => isKnown(one) || isPicture(one)) ? null : "it holds more than words";
}

export type Held = { readonly ok: true; readonly call: string } | { readonly ok: false; readonly why: string };
export type Guard = ReturnType<typeof guard>;

/** `ledger` must be there already (`newLedger`): one that is gone is no reason to begin at nothing. While `stop` is there,
 *  nothing goes out. */
export function guard({ ledger, stop, ceilings = CEILINGS, mostWritten = MOST_WRITTEN, mostBytes = MOST_BYTES, pictures = false }: {
  readonly ledger: string;
  readonly stop: string;
  readonly ceilings?: typeof CEILINGS;
  readonly mostWritten?: number;
  readonly mostBytes?: number;
  readonly pictures?: boolean;
}) {
  const lock = `${ledger}.lock`;
  let made = 0;
  /** Does one thing with the ledger while no other program does. A lock left by one that was stopped is a person's to take
   *  away, once they have looked. */
  function alone<T>(work: (lines: readonly Line[], add: (line: Line) => void) => T): T {
    closeSync(openSync(lock, "wx"));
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
      const unknown = unknownIn(body, mostWritten, mostBytes, pictures);
      if (unknown !== null) return no(unknown);
      const { max_output_tokens } = JSON.parse(body) as { readonly max_output_tokens: number };
      const holds = mostRead(body) * DEAREST_READ + max_output_tokens * WRITTEN;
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
      if (status === 429 && isFields(answer) && isFields(answer.error) && answer.error.code === "rate_limit_exceeded") {
        alone((_, add) => add({ at: now(), call, took: 0 }));
        return 0;
      }
      const usage = isFields(answer) && isFields(answer.usage) ? answer.usage : {};
      const { input_tokens: read, output_tokens: wrote } = usage;
      if (!isCount(read) || !isCount(wrote)) return null;
      const took = read * DEAREST_READ + wrote * WRITTEN;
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
