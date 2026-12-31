// What the client and the keyholder's side of the binding agree on, whichever build each is.

import type { ConnectionName, OwnAiName, ProgramSignInName, StorePlace, TestName } from "../contract.ts";

/** Where a provider sends the browser back to, before the provider's id. It is here, and not read of the
 *  configuration, so that a release holds nothing of what its installer reads. */
export const RETURN_PATH = "/return/";

/** The header that says who an answer over the binding is from. The keyholder sets it on every answer, so an answer
 *  without it is the platform's. */
export const ANSWERED_BY = "x-keyholder-answer";
/** The keyholder's own answer, as JSON. */
export const KEYHOLDER = "keyholder";
/** The provider's answer to a call, given on: its status, its named headers and its body. */
export const PROVIDER = "provider";

export type RequestName =
  | "version"
  | "begin"
  | "confirm"
  | "state"
  | "call"
  | "disconnect"
  | "begin-key"
  | "key-held"
  | "drop-key"
  | "tell-gateway"
  | "forget-at-gateway"
  | "lasting-key"
  | "begin-lasting-key"
  | "drop-lasting-key"
  | "begin-test"
  | "end-test";

/** The tester's own requests name their test and what they ask in headers, since a call keeps its address and its body. */
export const TEST = "x-keyholder-test";
export const ASKS = "x-keyholder-asks";
export type TesterAsks = "call" | "goes-on" | "end";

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

export const isStorePlace = (value: unknown): value is StorePlace =>
  typeof value === "string" && /^[a-z]{1,20}-[0-9a-f]{32}$/.test(value);
export const isOwnAiName = (value: unknown): value is OwnAiName =>
  typeof value === "string" && /^civicsmith-own-[0-9a-f]{32}$/.test(value);
export const isTestName = (value: unknown): value is TestName =>
  typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
export const isConnectionName = (value: unknown): value is ConnectionName =>
  typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
export const isProgramSignInName = (value: unknown): value is ProgramSignInName =>
  typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
