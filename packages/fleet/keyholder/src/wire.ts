// What the client and the keyholder's side of the binding agree on, whichever build each is.

import type { ConnectionName } from "../contract.ts";

/** The header that says who an answer over the binding is from. The keyholder sets it on every answer, so an answer
 *  without it is the platform's. */
export const ANSWERED_BY = "x-keyholder-answer";
/** The keyholder's own answer, as JSON. */
export const KEYHOLDER = "keyholder";
/** The provider's answer to a call, given on: its status, its named headers and its body. */
export const PROVIDER = "provider";

export type RequestName = "version" | "begin" | "confirm" | "state" | "call" | "disconnect";

export type Fields = Readonly<Record<string, unknown>>;

export const isFields = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Takes text and returns the JSON object it holds, or `null` for anything else. Its error is dropped: it would quote
 *  the text. */
export function fieldsOf(text: string): Fields | null {
  try {
    const value: unknown = JSON.parse(text);
    return isFields(value) ? value : null;
  } catch {
    return null;
  }
}

export const isConnectionName = (value: unknown): value is ConnectionName =>
  typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
