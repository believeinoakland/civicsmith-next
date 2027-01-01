// Makers of the shared result shapes, and the one spelling of what is kept. Pure.
import type { Accepted, JsonValue, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<K extends string>(code: K): Refused<K>;
export function refuse<K extends string, D extends object>(code: K, detail: D): Refused<K, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`filing-facts: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export const asJson = (value: unknown): JsonValue => value as JsonValue;

// ---- one spelling ----

/** Words as they are kept: composed, each line ending with `\n`. A fingerprint is of exactly these. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export const spelled = (words: string): string => words.normalize("NFC").replace(/\r\n?/g, "\n");

declare const TextEncoder: new () => { encode(text: string): Uint8Array };
const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
/** The length of a text in UTF-8. */
const bytesOf = (words: string): number => utf8(words).length;

type Bound = { readonly most: number; readonly in: "characters" | "bytes" };
/** A text as it is kept, or that it is blank, too long, or not one a document can carry, with which it was (`field`). A
 *  line is trimmed; words of more lines stay as they were written. */
export function wordsOf(
  value: string,
  field: string,
  bound: Bound,
): Outcome<string, "text_malformed", { readonly facts: readonly RefusalFact[] }> {
  const which: RefusalFact = { name: "field", code: field };
  const words = bound.in === "characters" ? spelled(value).trim() : spelled(value);
  // A tab and a new line are the only controls a text needs, and the only ones a page can show.
  const carried = !/\p{Cs}|(?![\n\t])\p{Cc}/u.test(words);
  if (!carried || !/[^\s\p{Cc}\p{Cf}]/u.test(words)) return refuse("text_malformed", { facts: [which] });
  const size = bound.in === "bytes" ? bytesOf(words) : [...words].length;
  return size <= bound.most
    ? accept(words)
    : refuse("text_malformed", {
        facts: [which, { name: "size", value: size }, { name: "bound", value: bound.most }],
      });
}
