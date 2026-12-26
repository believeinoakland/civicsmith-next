// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { CONTRADICTION_PACKAGE, type Respect, type SideName } from "@civicsmith/slice-contradiction";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

/** What an act judged, or its refusal with what it is about, where the caller may be told. */
export type Judged<T, C extends string> = Outcome<T, C, OffendingItems>;
export type Answer<T, C extends string> = Promise<Judged<T, C>>;

export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** The facts by which a refusal names sides or respects: codes of `slice/contradiction`'s, which has their words. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const factsOf = (
  ...[name, codes]: readonly ["side", readonly SideName[]] | readonly ["respect", readonly Respect[]]
): readonly RefusalFact[] => codes.map((code) => ({ name, code, owner: CONTRADICTION_PACKAGE.name }));
export const refuseSides = <C extends string>(code: C, sides: readonly SideName[]): Refused<C, OffendingItems> =>
  refuse(code, { facts: factsOf("side", sides) });
export const refuseRespects = <C extends string>(code: C, respects: readonly Respect[]): Refused<C, OffendingItems> =>
  refuse(code, { facts: factsOf("respect", respects) });
/** Another package's refusal under a code of this one's or its own, with all that it told. */
export function passOn<C extends string>(code: C, refused: object): Refused<C, OffendingItems> {
  const { ok: _, code: __, ...why } = refused as { ok: false; code: string };
  return refuse(code, why);
}

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`contradiction-acts: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
