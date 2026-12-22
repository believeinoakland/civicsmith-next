// The shapes read from outside: objects, texts, ids, passages, dates, marks. Pure: nothing here reads storage, the clock
// or the profiles.
import { readExtent } from "@civicsmith/found-passages";
import { type Id, type JsonValue, parseId, parseInstant, parseSha256 } from "@civicsmith/kernel-grammar";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { BiasSetId, PolicySource, StatementId, StatementRef } from "../contract.ts";
import { BIAS_SET_ID, SOURCE_MAX } from "./limits.ts";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds exactly the keys given, some of them optional. */
export function keysAre(value: Loose, required: readonly string[], optional: readonly string[] = []): boolean {
  const keys = Object.keys(value);
  return required.every((key) => key in value) && keys.every((key) => required.includes(key) || optional.includes(key));
}

/** Whether a value is text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);

/** Whether a text shows anything: more than white space, controls and invisible marks. */
export const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);

/** How many characters a text holds, as a person counts them. */
export const characters = (value: string): number => [...value].length;

/** An id from outside, or `null`: text with no space or control character. Whether anything holds it is asked apart. */
export const idText = (value: unknown): string | null =>
  typeof value === "string" && value.length <= 200 && /^[^\s\p{C}]+$/u.test(value) ? value : null;

export function setId(value: unknown): BiasSetId | null {
  const read = parseId(BIAS_SET_ID, value);
  return read.ok ? read.value : null;
}

/** A statement's id: `s` and its number within its set, in four digits so that ids sort as they were given. */
// canon:1rexzr — Every statement carries an id, its kind, its subject and a justification
export const statementId = (n: number): StatementId => `s${String(n).padStart(4, "0")}` as StatementId;

/** The number a statement's id carries, or `null` for text that is no such id. */
export function statementNumber(value: unknown): number | null {
  if (typeof value !== "string" || !/^s\d{4,9}$/.test(value)) return null;
  const n = Number(value.slice(1));
  return n >= 1 && statementId(n) === value ? n : null;
}

export function statementRef(value: unknown): StatementRef | null {
  if (!isObject(value) || !keysAre(value, ["set", "statement"])) return null;
  const set = setId(value.set);
  return set === null || statementNumber(value.statement) === null
    ? null
    : { set, statement: value.statement as StatementId };
}

/** One text for one statement named, by which two are compared. */
export const refKey = (ref: StatementRef): string => `${ref.set}:${ref.statement}`;

/** A passage from outside: a document's id and an extent `found/passages` reads, or `null`. `unchecked`, which a read
 *  of a set answers beside a passage, may come back with it and is passed over: the record says it, never a caller. */
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value) || !keysAre(value, ["document", "extent"], ["unchecked"])) return null;
  const document = idText(value.document);
  if (document === null) return null;
  const read = readExtent(value.extent);
  return read.ok ? ({ document, extent: read.extent } as unknown as CitedPassage) : null;
}

/** Whether a text is a day (`YYYY-MM-DD`) that exists, or an instant. */
export function isDate(value: string): boolean {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return parseInstant(`${value}T00:00:00Z`).ok;
  return parseInstant(value).ok;
}

/** An outside policy's source from outside: read, `"over"` where a text of it is too long, or `null`. */
export function policySource(value: unknown): PolicySource | "over" | null {
  if (!isObject(value) || !keysAre(value, ["name", "address", "retrieved", "sha256"])) return null;
  const { name, address, retrieved, sha256 } = value;
  if (!isText(name) || !shows(name)) return null;
  if (address !== null && (!isText(address) || !shows(address))) return null;
  if (retrieved !== null && (typeof retrieved !== "string" || !isDate(retrieved))) return null;
  const digest = sha256 === null ? null : parseSha256(sha256);
  if (digest !== null && !digest.ok) return null;
  if (characters(name.trim()) > SOURCE_MAX || (address !== null && characters(address.trim()) > SOURCE_MAX))
    return "over";
  return {
    name: name.trim(),
    address: address === null ? null : address.trim(),
    retrieved,
    sha256: digest === null ? null : digest.value,
  };
}

/** A whole number from 1 to the most one page answers. */
export const isLimit = (value: unknown, most: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= most;

/** Text from a row. */
export const text = (value: unknown): string => String(value);
/** Text from a row, or `null`. */
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
/** A project from a row: `null` for the team's, which a level holds as empty text. */
export const projectOf = (value: unknown): Id<string> | null =>
  value === null || value === undefined || value === "" ? null : (String(value) as Id<string>);
/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
/** JSON from a row, or `null`. */
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
/** A value of a contract's shape as the plain JSON it is. */
export const plain = (value: unknown): JsonValue => value as JsonValue;
