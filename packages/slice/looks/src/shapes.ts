// Values as they enter (text, ids, codes, plain JSON) and the text two equal subjects or authorities share. Pure: nothing
// here reads storage or the clock.
import { canonicalExtent, type Extent, readExtent } from "@civicsmith/found-passages";
import { canonicalJson, compareInstants, type Instant, type JsonValue, parseSha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import type {
  AddressSubject,
  CutAddress,
  LookAuthority,
  LookResult,
  LookSubject,
  WebSearchSubject,
} from "../contract.ts";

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

/** A passage with its place as it was read, so that no words of whoever sent it are kept beside it, or `null` for one
 *  whose place is none. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
function passageOf(value: unknown): { readonly document: string; readonly extent: Extent } | null {
  if (!isObject(value) || !said(value.document)) return null;
  const extent = asJson(value.extent);
  const read = extent === undefined ? null : readExtent(extent);
  return read?.ok === true ? { document: value.document, extent: read.extent } : null;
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
      return passage === null ? null : ({ kind: "passage", passage } as unknown as LookSubject);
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

/** The document that the addresses of a look made under an authority were taken from, or `null`: what is asked under an
 *  act is the team's own asking. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function sourceOf(authority: LookAuthority): string | null {
  switch (authority.kind) {
    case "link":
    case "extraction":
      return authority.document;
    case "derivation":
      return authority.from.length === 1 ? (authority.from[0] ?? null) : null;
    default:
      return null;
  }
}

/** An address as a look holds one, cut back or not. */
export type AddressPart = AddressSubject | CutAddress;

/** An address as it stands apart from its row, and, below, read back. The mark of one cut back stands apart with it. */
export const apartOf = (part: AddressPart): string =>
  part.kind === "address" ? part.address : canonicalJson({ address: part.address, was: part.was });
export const addressOf = (kind: AddressPart["kind"], apart: string): AddressPart =>
  kind === "address" ? { kind, address: apart } : { kind, ...json<Omit<CutAddress, "kind">>(apart) };

/** What stands apart from a row, and the document it was taken from, `null` for what is the looker's. */
export type Apart = { readonly text: string; readonly source: string | null };

/** A look as its row of the log holds it, and what stands apart from it: its subject's words or address, and the address
 *  of what it found, each `null` where the row says all. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export function partedOf({
  authority,
  subject,
  result,
}: {
  readonly authority: LookAuthority;
  readonly subject: LookSubject | WebSearchSubject;
  readonly result: LookResult | null;
}): {
  readonly subject: object;
  readonly words: Apart | null;
  readonly result: object | null;
  readonly found: Apart | null;
} {
  const source = sourceOf(authority);
  const found = source !== null && result?.kind === "address" ? { text: apartOf(result), source } : null;
  const what = { result: found === null ? result : { kind: "address" }, found };
  if (subject.kind === "described")
    return { ...what, subject: { kind: "described" }, words: { text: subject.words, source: null } };
  if (subject.kind === "reference") {
    const { document, reference } = subject;
    return { ...what, subject: { kind: "reference", document }, words: { text: reference, source: document } };
  }
  return source !== null && subject.kind === "address"
    ? { ...what, subject: { kind: "address" }, words: { text: apartOf(subject), source } }
    : { ...what, subject, words: null };
}

/** What the looks at one subject are found by: the key equal subjects share in their rows; and, where it may stand apart
 *  from them, the rest of the subject as its row then holds it, with what stands apart. */
export type Match = { readonly key: string | null; readonly rest: string | null; readonly words: string | null };

/** An address is matched both ways, since only some of the looks at it took it from a source. */
const addressMatch = (part: AddressPart): Match => ({
  key: keyOf(part),
  rest: keyOf({ kind: part.kind }),
  words: apartOf(part),
});

/** What a subject's equals are found by. A search of the open web has none, so it is found by nothing. */
// canon:arfq6z — What each level's looks record
export function matchOf(subject: LookSubject | WebSearchSubject): Match {
  switch (subject.kind) {
    case "web_search":
      return { key: null, rest: null, words: null };
    case "address":
      return addressMatch(subject);
    case "described":
      return { key: null, rest: keyOf({ kind: "described" }), words: subject.words };
    case "reference":
      return { key: null, rest: keyOf({ kind: "reference", document: subject.document }), words: subject.reference };
    case "passage": {
      // Two forms that a person reads of one place are of one subject.
      const { document, extent } = subject.passage;
      const place = canonicalExtent(extent as unknown as Extent);
      return { key: keyOf({ kind: "passage", document, place }), rest: null, words: null };
    }
    default:
      return { key: keyOf(subject), rest: null, words: null };
  }
}

/** The same, of a row read with what stands apart from its subject as `words`. One that has lost it is found by its own
 *  key alone, which no other row has. */
export function matchOfRow(row: Row): Match {
  const words = textOrNull(row.words ?? null);
  const subject = json<LookSubject | CutAddress>(row.subject);
  if (subject.kind === "address" || subject.kind === "cut_address") {
    if (words !== null) return addressMatch(addressOf(subject.kind, words));
    if ("address" in subject) return addressMatch(subject);
  }
  return words === null
    ? { key: String(row.subject_key), rest: null, words }
    : { key: null, rest: String(row.subject), words };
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
      return passage === null ? null : ({ kind: "passage", passage } as unknown as LookResult);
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
