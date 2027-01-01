// The shapes read from outside (a passage, a document's id, a member's text, plain JSON) and the limits on what a
// member writes. Pure: nothing here reads storage, the clock or the profiles.
import { readExtent } from "@civicsmith/found-passages";
import type { Grade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { CitedPassage, Stale, Unchecked, UncheckedBound } from "@civicsmith/substrate-entities";

/** The most characters a reason, a basis, a statement or how a fact was checked holds. */
export const PROSE_MAX = 2000;
/** The most characters a name, a method or a stated place holds. */
export const NAME_MAX = 400;
/** The most items one list from outside holds: concerns, rows, stages, facts. */
export const LIST_MAX = 500;
/** The most characters an id or a key from outside holds. */
const ID_MAX = 200;
/** How deep a value from outside may nest before it is refused as malformed. */
const DEPTH_MAX = 16;

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds exactly the keys given, some of them optional. */
export function keysAre(value: Loose, required: readonly string[], optional: readonly string[] = []): boolean {
  const keys = Object.keys(value);
  return required.every((key) => key in value) && keys.every((key) => required.includes(key) || optional.includes(key));
}

/** A member's text, trimmed, or `null` where it is blank or longer than the limit. */
export function memberText(value: unknown, max = PROSE_MAX): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.length > max ? null : trimmed;
}

/** What a member gives as an act's reason, as `memberText` reads it, or `null` too where it begins with a web address:
 *  whatever keeps a reason here keeps it where nothing can cut it later. Every such reason is read by this, but that of
 *  a proposal set aside, which `parseSettingAside` of `kernel/work` judges first. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: unknown): string | null {
  const reason = memberText(value);
  return reason === null || beginsWithAddress(reason) ? null : reason;
}

/** A value from outside as plain JSON, or `undefined` where it holds anything JSON cannot or nests too deep. */
export function asJson(value: unknown, depth = 0): JsonValue | undefined {
  if (depth > DEPTH_MAX) return undefined;
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (Array.isArray(value)) {
    const items: JsonValue[] = [];
    for (const item of value) {
      const json = asJson(item, depth + 1);
      if (json === undefined) return undefined;
      items.push(json);
    }
    return items;
  }
  if (isObject(value) && Object.getPrototypeOf(value) === Object.prototype) {
    const out: { [key: string]: JsonValue } = {};
    for (const [key, item] of Object.entries(value)) {
      const json = asJson(item, depth + 1);
      if (json === undefined) return undefined;
      out[key] = json;
    }
    return out;
  }
  return undefined;
}

/** An id or a key from outside, or `null`: text with no space or control character. Whether anything holds it is
 *  for the reader to say. */
export function idText(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > ID_MAX) return null;
  return /^[^\s\p{C}]+$/u.test(value) ? value : null;
}

/** Whether a caller's mark, or `null` for none, may be kept: any text within the limit on an id, since it is opaque. */
export const markFits = (mark: string | null): boolean => mark === null || (mark.length > 0 && mark.length <= ID_MAX);

/** A passage from outside, or `null`: a document's id and an extent of the passage grammar, kept as it was read. Whether
 *  the call may see the document is asked of the record. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value) || !keysAre(value, ["document", "extent"])) return null;
  const document = idText(value.document);
  const read = readExtent(value.extent);
  if (document === null || !read.ok) return null;
  const json = asJson(read.extent);
  return json === undefined ? null : ({ document, extent: json } as unknown as CitedPassage);
}

/** The one shape a bound that went unchecked is kept and stated in. */
export const uncheckedBound = ({ within, level, why }: UncheckedBound): UncheckedBound => ({ within, level, why });

/** The mark a fact shows where the record could not check, when it was cited, that its passage lies in its document. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const uncheckedAt = (bound: UncheckedBound | null): Unchecked => (bound === null ? {} : { unchecked: bound });
/** The bound as a row holds it. */
export const boundIn = (row: { readonly unchecked?: unknown }): UncheckedBound | null =>
  row.unchecked === null || row.unchecked === undefined ? null : (JSON.parse(String(row.unchecked)) as UncheckedBound);
/** The mark as a row holds it. */
export const uncheckedOf = (row: { readonly unchecked?: unknown }): Unchecked => uncheckedAt(boundIn(row));
/** A bound as it is written in a row: its canonical JSON, or `null`. */
export const heldBound = (bound: UncheckedBound | null): string | null =>
  bound === null ? null : canonicalJson(bound);
/** Whether a dated fact's passage gives its day, from a row that carries it, or `null`. */
export const inTextOf = (row: { readonly in_text?: unknown }): boolean | null =>
  row.in_text === null || row.in_text === undefined ? null : Number(row.in_text) === 1;
/** How a date was read that a member took up from a program's proposal, as its dated fact keeps it. */
export const TAKEN_UP = "taken up from a proposal";

/** Whether who wrote a row is a member: a machine's name (`class:scheduler`, a package's) holds a character that no
 *  member's handle holds. */
const isMemberName = (author: string): boolean => !/[:@/]/u.test(author);

/** A dated fact's grade as it is read, or that of an attestation resting on one (`held`, its JSON): where no letter was
 *  ever given it, a member's own reading whose passage gives the day is C, a single reading. It goes by the fact's own row
 *  alone, never by whom it was drawn for, which is told only to who may see that. The row carries the fact's `in_text`,
 *  `fact_author` and `fact_method`, each `null` where there is no fact. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:xndp3h — Strength is derived, never stated
export function gradeRead(held: unknown, row: Readonly<Record<string, unknown>>): Grade {
  const grade = json<Grade>(held);
  if (grade.scale !== "capture" || grade.letter !== null) return grade;
  const { in_text, fact_author, fact_method } = row;
  if (in_text === undefined || fact_author === undefined || fact_method === undefined)
    throw new TypeError("time: a grade was read without how its date was read");
  return typeof fact_author === "string" &&
    isMemberName(fact_author) &&
    fact_method !== TAKEN_UP &&
    inTextOf(row) === true
    ? { scale: "capture", letter: "C" }
    : grade;
}

/** The mark of what a later reading no longer gave, from a row that carries when it was marked, or `null`. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const staleOf = (row: { readonly stale?: unknown }): Stale =>
  row.stale === null || row.stale === undefined ? {} : { stale: String(row.stale) as Instant };
/** The mark as a search shows it: the level the bound went unchecked at, and why. */
export const uncheckedParts = (bound: UncheckedBound | null) =>
  bound === null
    ? []
    : ([
        { part: "unchecked", value: bound.level },
        { part: "unchecked_why", value: bound.why },
      ] as const);

/** A list from outside of at most the limit's items. */
export const boundedList = (value: unknown, max = LIST_MAX): readonly unknown[] | null =>
  Array.isArray(value) && value.length <= max ? value : null;

/** Text from a row. */
export const text = (value: unknown): string => String(value);
/** Text from a row, or `null`. */
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
