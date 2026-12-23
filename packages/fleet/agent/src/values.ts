// Reading values that came from outside, and the few forms in which this package writes them.

import type { JsonValue } from "@civicsmith/found-ai-gate";

export type Fields = Readonly<Record<string, unknown>>;

export const isFields = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
export const isText = (value: unknown): value is string => typeof value === "string";
export const text = (value: unknown): string => (isText(value) ? value : "");
export const list = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : []);
export const fieldsIn = (value: unknown): readonly Fields[] => list(value).filter(isFields);
export const under = (value: unknown, name: string): Fields => {
  const within = isFields(value) ? value[name] : undefined;
  return isFields(within) ? within : {};
};
/** A count as a provider states it, or `null` for what is none. */
export const count = (value: unknown): number | null =>
  Number.isSafeInteger(value) && (value as number) >= 0 ? (value as number) : null;

/** The value a text of JSON holds, `undefined` where it holds none. The parser's own error is dropped, since it quotes
 *  the text. */
export function parsed(given: string): unknown {
  try {
    return JSON.parse(given) as unknown;
  } catch {
    return undefined;
  }
}

/** As deep as anything of an answer is taken. What is deeper could not be written out again. */
const DEEPEST = 200;

export function isShallow(value: unknown, most: number = DEEPEST): boolean {
  if (typeof value !== "object" || value === null) return true;
  return most > 0 && Object.values(value).every((within) => isShallow(within, most - 1));
}

/** The bytes as base64, a run at a time, since a call takes only so many arguments. */
export function base64(bytes: Uint8Array): string {
  const runs: string[] = [];
  for (let at = 0; at < bytes.length; at += 0x8000) runs.push(String.fromCharCode(...bytes.subarray(at, at + 0x8000)));
  return btoa(runs.join(""));
}

export function bytesOf(given: string): Uint8Array | null {
  try {
    return Uint8Array.from(atob(given), (character) => character.charCodeAt(0));
  } catch {
    return null;
  }
}

/** An object and all in it, frozen. */
export function deepFreeze<T>(value: T): T {
  if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const within of Object.values(value)) deepFreeze(within);
  }
  return value;
}

export const json = (value: unknown): JsonValue => value as JsonValue;
