// Values as they enter (text, ids, codes, plain JSON) and the text two equal subjects or authorities share. Pure: nothing
// here reads storage or the clock.
import { canonicalJson, compareInstants, type Instant, type JsonValue, parseSha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { LookAuthority, LookResult, LookSubject, WebSearchSubject } from "../contract.ts";

/** The longest words of a described subject, in characters, and the most bytes of one part of a look as JSON. */
export const LOOK_WORDS_MAX = 2000;
export const LOOK_PART_MAX = 300_000;

/** How deep a value from outside may nest before it is refused as malformed. */
export const LOOK_DEPTH_MAX = 32;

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

/** Whether a value has the shape of an engine's code: words of `[a-z0-9]` joined by underscores. */
const isEngine = (value: unknown): value is ForeignCode => isCode(value) && /^[a-z0-9]+(_[a-z0-9]+)*$/.test(value);

/** A value from outside as plain JSON, or `undefined` where it holds anything JSON cannot or nests too deep. */
export function asJson(value: unknown, depth = 0): JsonValue | undefined {
  if (depth > LOOK_DEPTH_MAX) return undefined;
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

/** Whether a value written as JSON is within the most bytes one part of a look may take, so that a row holding every
 *  part of a look, some of them twice, stays within the store's limit. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export function partFits(value: unknown): boolean {
  const text = JSON.stringify(value);
  // JSON escapes a lone surrogate, so each one here is half of a character that takes four bytes.
  let bytes = text.length;
  for (let at = 0; at < text.length && bytes <= LOOK_PART_MAX; at += 1) {
    const unit = text.charCodeAt(at);
    if (unit >= 0x80) bytes += unit < 0x800 || (unit >= 0xd800 && unit <= 0xdfff) ? 1 : 2;
  }
  return bytes <= LOOK_PART_MAX;
}

/** An instant as milliseconds since the epoch. */
export const msOf = (at: Instant): number => compareInstants(at, "1970-01-01T00:00:00Z" as Instant);

/** The text two equal values share, whatever the order of their fields. */
export const keyOf = (value: LookAuthority | object): string => canonicalJson(value as unknown as JsonValue);

/** The key every look on a lead has as its subject's. */
export const leadKey = (lead: string): string => keyOf({ kind: "lead", lead });

function passageOf(value: unknown): { readonly document: string; readonly extent: JsonValue } | null {
  if (!isObject(value) || !said(value.document)) return null;
  const extent = asJson(value.extent);
  return extent === undefined ? null : { document: value.document, extent };
}

/** A subject with its own fields alone, or `null` for a value that is none or is past the limit of a part. */
export function subjectOf(value: unknown): LookSubject | null {
  const subject = subjectRead(value);
  return subject !== null && partFits(subject) ? subject : null;
}

function subjectRead(value: unknown): LookSubject | null {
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
      return saidWithin(value.words, LOOK_WORDS_MAX) ? { kind: "described", words: value.words } : null;
    default:
      return null;
  }
}

/** A run's search of the open web with its own fields alone, so that words given beside them go no further, or `null`
 *  for a value that is none. */
// canon:arfq6z — What each level's looks record
export function webSearchOf(value: unknown): WebSearchSubject | null {
  if (!isObject(value) || value.kind !== "web_search") return null;
  const { engine } = value;
  return engine === null || isEngine(engine) ? { kind: "web_search", engine } : null;
}

/** A subject as a row of the log holds it, and the words kept apart from it, `null` for a subject that has none. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export function partedOf(subject: LookSubject | WebSearchSubject): {
  readonly held: object;
  readonly words: string | null;
} {
  if (subject.kind === "described") return { held: { kind: "described" }, words: subject.words };
  if (subject.kind === "reference")
    return { held: { kind: "reference", document: subject.document }, words: subject.reference };
  return { held: subject, words: null };
}

/** A result with its own fields alone, or `null` for a value that is none or is past the limit of a part. */
export function resultOf(value: unknown): LookResult | null {
  const result = resultRead(value);
  return result !== null && partFits(result) ? result : null;
}

function resultRead(value: unknown): LookResult | null {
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
