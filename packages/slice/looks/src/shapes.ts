// Values as they enter (text, ids, codes, plain JSON) and the text two equal subjects or authorities share. Pure: nothing
// here reads storage or the clock.
import { canonicalJson, compareInstants, type Instant, type JsonValue, parseSha256 } from "@civicsmith/kernel-grammar";
import type { DescribedSubject, LookAuthority, LookResult, LookSubject } from "../contract.ts";

/** How deep a value from outside may nest before it is refused as malformed. */
const DEPTH_MAX = 32;

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds exactly the keys given. */
export function keysAre(value: Loose, keys: readonly string[]): boolean {
  const held = Object.keys(value);
  return held.length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

/** Whether a value is text that is not blank and is well formed: a lone surrogate is stored as another character, so
 *  the text read back would not be the text given. */
export const said = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "" && !/\p{Surrogate}/u.test(value);

/** Whether a value is text a member wrote that is not blank and holds at most `most` characters. */
export const saidWithin = (value: unknown, most: number): value is string =>
  said(value) && (value.length <= most || (value.length <= 2 * most && [...value].length <= most));

/** Whether a value has the shape of a code: a sentence, a title and an address have not. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const isCode = (value: unknown): value is string =>
  typeof value === "string" && /^[a-z0-9_.:-]{1,100}$/.test(value);

/** A value from outside as plain JSON, or `undefined` where it holds anything JSON cannot or nests too deep. */
export function asJson(value: unknown, depth = 0): JsonValue | undefined {
  if (depth > DEPTH_MAX) return undefined;
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (Array.isArray(value)) {
    const items = value.map((item) => asJson(item, depth + 1));
    return items.includes(undefined) ? undefined : (items as JsonValue[]);
  }
  if (!isObject(value)) return undefined;
  const entries = Object.entries(value).map(([key, item]) => [key, asJson(item, depth + 1)] as const);
  return entries.some(([, item]) => item === undefined)
    ? undefined
    : (Object.fromEntries(entries) as { [key: string]: JsonValue });
}

/** An instant as milliseconds since the epoch. */
export const msOf = (at: Instant): number => compareInstants(at, "1970-01-01T00:00:00Z" as Instant);

/** The text two equal values share, whatever the order of their fields. */
export const keyOf = (value: LookAuthority | Exclude<LookSubject, DescribedSubject> | { readonly kind: string }) =>
  canonicalJson(value as unknown as JsonValue);

function passageOf(value: unknown): { readonly document: string; readonly extent: JsonValue } | null {
  if (!isObject(value) || !said(value.document)) return null;
  const extent = asJson(value.extent);
  return extent === undefined ? null : { document: value.document, extent };
}

/** A subject with its own fields alone, or `null` for a value that is none. */
export function subjectOf(value: unknown, wordsMax: number): LookSubject | null {
  if (!isObject(value)) return null;
  switch (value.kind) {
    case "address":
      return said(value.address) ? { kind: "address", address: value.address } : null;
    case "capture": {
      const capture = parseSha256(value.capture);
      return capture.ok ? { kind: "capture", capture: capture.value } : null;
    }
    case "passage": {
      const passage = passageOf(value.passage);
      return passage === null ? null : ({ kind: "passage", passage } as LookSubject);
    }
    case "reference":
      return said(value.reference) && said(value.document)
        ? ({ kind: "reference", reference: value.reference, document: value.document } as LookSubject)
        : null;
    case "entity":
      return said(value.entity) ? ({ kind: "entity", entity: value.entity } as LookSubject) : null;
    case "described":
      return saidWithin(value.words, wordsMax) ? { kind: "described", words: value.words } : null;
    default:
      return null;
  }
}

/** A result with its own fields alone, or `null` for a value that is none. */
export function resultOf(value: unknown): LookResult | null {
  if (!isObject(value)) return null;
  switch (value.kind) {
    case "capture": {
      const capture = parseSha256(value.capture);
      return capture.ok ? { kind: "capture", capture: capture.value } : null;
    }
    case "passage": {
      const passage = passageOf(value.passage);
      return passage === null ? null : ({ kind: "passage", passage } as LookResult);
    }
    case "record":
      return said(value.id) ? ({ kind: "record", id: value.id } as LookResult) : null;
    case "address":
      return said(value.address) ? { kind: "address", address: value.address } : null;
    default:
      return null;
  }
}

/** A limit as every read takes one: at most `most`, and one item where it is not a positive whole number. */
export const pageLimit = (limit: number, most: number): number =>
  limit > most ? most : Number.isInteger(limit) && limit >= 1 ? limit : 1;

/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
/** Text from a row, or `null`. */
export const textOrNull = (value: unknown): string | null => (value === null ? null : String(value));
