// Values as they enter from outside: each reader checks types alone and answers the value with its own fields, or
// `null` for one that is not of its type. What a text holds is judged in `judge.ts`. Pure.
import { canonicalJson, type JsonValue, parseSha256 } from "@civicsmith/kernel-grammar";
import type {
  DocumentKind,
  GuideBody,
  GuideProposal,
  ProcedureItem,
  ProfileGuideRef,
  ReadingItem,
} from "../contract.ts";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds exactly the keys given. */
export function keysAre(value: Loose, keys: readonly string[]): boolean {
  const held = Object.keys(value);
  return held.length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

const isText = (value: unknown): value is string => typeof value === "string";
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);

/** What shows nothing: white space, controls, marks and letters drawn as nothing, and the blank Braille pattern, which
 *  Unicode counts as a symbol. */
const UNSEEN = /[\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/gu;

/** A text's characters that show, in Unicode's composed form: two texts that differ only in spacing or in marks no one
 *  sees have the same. */
export const shown = (value: string): string => value.replace(UNSEEN, "").normalize("NFC");

/** Whether a text shows anything; one that does not is blank. */
export const shows = (value: string): boolean => shown(value) !== "";

/** Whether a text holds half of a surrogate pair, which storage would keep as another character. */
export const holdsHalf = (value: string): boolean => /\p{Cs}/u.test(value);

/** Whether a text is a member's words as they are kept: not blank, whole, and at most `most` characters. */
export const saidWithin = (value: string, most: number): boolean =>
  value.length <= most && shows(value) && !holdsHalf(value);

/** Every value of a list read by the reader given, or `null` where one of them is not of its type. */
function every<T>(values: unknown, read: (value: unknown) => T | null): readonly T[] | null {
  if (!Array.isArray(values)) return null;
  const out: T[] = [];
  for (const value of values) {
    const one = read(value);
    if (one === null) return null;
    out.push(one);
  }
  return out;
}

export function documentKind(value: unknown): DocumentKind | null {
  if (!isObject(value)) return null;
  if (value.by === "recognized" && keysAre(value, ["by", "key"]) && isText(value.key))
    return { by: "recognized", key: value.key };
  if (value.by === "named" && keysAre(value, ["by", "name"]) && isText(value.name))
    return { by: "named", name: value.name };
  return null;
}

function readingItem(value: unknown): ReadingItem | null {
  if (!isObject(value) || !keysAre(value, ["label", "lookFor", "where"])) return null;
  const { label, lookFor, where } = value;
  return isText(label) && isText(lookFor) && isTextOrNull(where) ? { label, lookFor, where } : null;
}

function procedureItem(value: unknown): ProcedureItem | null {
  if (!isObject(value) || !keysAre(value, ["route", "expect", "citation", "after"])) return null;
  const { route, expect, citation } = value;
  const after = every(value.after, (one) => (isText(one) ? one : null));
  return isText(route) && isTextOrNull(expect) && isText(citation) && after !== null
    ? { route, expect, citation, after }
    : null;
}

export function guideBody(value: unknown): GuideBody | null {
  if (!isObject(value)) return null;
  if (value.purpose === "reading" && keysAre(value, ["purpose", "document", "items"])) {
    const document = documentKind(value.document);
    const items = every(value.items, readingItem);
    return document === null || items === null ? null : { purpose: "reading", document, items };
  }
  if (value.purpose === "procedure" && keysAre(value, ["purpose", "action", "items"])) {
    const items = every(value.items, procedureItem);
    return !isText(value.action) || items === null ? null : { purpose: "procedure", action: value.action, items };
  }
  return null;
}

/** What names the guide one is written from, `null` where none is named, or `undefined` for a value of no such type. */
export function basisOf(value: unknown): string | ProfileGuideRef | null | undefined {
  if (value === null || isText(value)) return value;
  if (!isObject(value) || !keysAre(value, ["profile", "action", "digest"])) return undefined;
  const digest = parseSha256(value.digest);
  return isText(value.profile) && isText(value.action) && digest.ok
    ? { profile: value.profile as ProfileGuideRef["profile"], action: value.action, digest: digest.value }
    : undefined;
}

export function guideProposal(value: unknown): GuideProposal | null {
  if (!isObject(value) || !keysAre(value, ["body", "basedOn"])) return null;
  const body = guideBody(value.body);
  const basedOn = basisOf(value.basedOn);
  return body === null || basedOn === undefined ? null : { body, basedOn };
}

/** Whether two values are the same as JSON, whatever the order of their fields. */
export const same = (a: JsonValue, b: JsonValue): boolean => canonicalJson(a) === canonicalJson(b);

/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
/** Text from a row, or `null`. */
export const textOrNull = (value: unknown): string | null => (value === null ? null : String(value));
