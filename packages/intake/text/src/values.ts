// Makers of the shared result shapes, readers of what a foundation or the kernel makes, and the one form in which what
// is no plain value is kept. Pure.
import type { Accepted, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`text: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** Holds what a caller gave to what this package was promised of it. */
export function promised(holds: boolean, what: string): asserts holds {
  if (!holds) throw new TypeError(`text: ${what}`);
}

/** The name a kept map goes under: no fact kept here has a field of that name. */
const MAP = "$map";
/** A value as JSON, a map among it kept as its entries. */
export const packed = (value: unknown): string =>
  JSON.stringify(value, (_, part: unknown) => (part instanceof Map ? { [MAP]: [...part] } : part));
export const unpacked = (json: string): unknown =>
  JSON.parse(json, (_, part: unknown) =>
    typeof part === "object" && part !== null && MAP in part ? new Map(part[MAP] as [unknown, unknown][]) : part,
  );
