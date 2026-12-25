// Small means that every module here uses.
import type { Outcome } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): { readonly ok: true; readonly value: T } => ({ ok: true, value });
export const refuse = <C extends string, D extends object = Record<never, never>>(code: C, detail?: D) =>
  ({ ok: false, code, ...(detail ?? {}) }) as { readonly ok: false; readonly code: C } & D;
/** The value of what can be refused only by a defect here. */
export function must<T>(outcome: Outcome<T, string, object>, what: string): T {
  if (outcome.ok) return outcome.value;
  throw new Error(`question-keeping: ${what} was refused: ${JSON.stringify(outcome)}`);
}
export const orNull = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
/** What a column of JSON holds, or `null`. */
export const parsed = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : (JSON.parse(String(value)) as T);
export const written = (value: unknown): string | null =>
  value === null || value === undefined ? null : JSON.stringify(value);

/** The platform's own encoder, of which nothing else here is used. */
declare const TextEncoder: new () => { encode(text: string): Uint8Array };
/** How many bytes a text takes in UTF-8. */
export const bytesIn = (text: string): number => new TextEncoder().encode(text).length;
