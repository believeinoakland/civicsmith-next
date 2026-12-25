// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Id, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { SideName, TextMalformed } from "../contract.ts";
import { lineOf } from "./values.ts";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

/** What an act judged, or its refusal with what it is about, where the caller may be told. */
export type Judged<T, C extends string> = Outcome<T, C, OffendingItems>;
export type Answer<T, C extends string> = Promise<Judged<T, C>>;

export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** A refusal that names what it is about. */
export const refuseOf = <C extends string>(code: C, items: readonly string[]): Refused<C, OffendingItems> =>
  refuse(code, { items: items as readonly Id<string>[] });

/** A refusal that tells which of the two sides it is about, in the order the caller gave them. */
export const refuseSides = <C extends string>(code: C, sides: readonly SideName[]): Refused<C, OffendingItems> =>
  refuse(code, { facts: sides.map((name) => ({ name: "side", value: name })) });

/** A text as it is kept, or its refusal, which names it, and of one too long says by how much. */
export function textRead(field: string, given: string, most: number): Judged<string, TextMalformed> {
  const text = lineOf(given, most);
  if (text !== null) return accept(text);
  const size = [...given.trim()].length;
  const over: readonly RefusalFact[] =
    size > most
      ? [
          { name: "size", value: size },
          { name: "bound", value: most },
        ]
      : [];
  return refuse("text_malformed", { facts: [{ name: "field", value: field }, ...over] });
}
/** As `textRead`, for a text that may be left out. */
export const textOrLeft = (field: string, given: string | null, most: number): Judged<string | null, TextMalformed> =>
  given === null ? accept(null) : textRead(field, given, most);

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`contradiction: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
