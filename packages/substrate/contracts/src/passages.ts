// What contracts takes from the shape `found/passages` declares, made here while that foundation has no code: a
// passage read from outside, whether a passage lies within held text, a portion path, and the instrument's key
// composed from the jurisdiction's profiles. Each follows that contract's promise, narrowed where noted, and each is
// replaced by the foundation's own item once it is built. Pure: nothing here reads storage or the clock.
import type { InstrumentKey, InstrumentKeyUndetermined, PortionPath } from "@civicsmith/found-passages";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CitedPassage, DocumentId, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { ClauseRequirement } from "../contract.ts";

type Jurisdiction = ReturnType<JurisdictionReader>;

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The most characters a document's id holds. */
const DOCUMENT_ID_MAX = 200;
/** How deep a value from outside may nest before it is refused as malformed. */
const DEPTH_MAX = 16;
/** The most characters a portion path holds, as `found/passages`' `portionPathMax`. */
export const PORTION_PATH_MAX = 200;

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

/** A document's id from outside, or `null`: text with no space or control character. Whether the record holds it is
 *  the record's to say. */
export function documentId(value: unknown): DocumentId | null {
  if (typeof value !== "string" || value.length === 0 || value.length > DOCUMENT_ID_MAX) return null;
  return /^[^\s\p{C}]+$/u.test(value) ? (value as DocumentId) : null;
}

/** The kinds of extent the passage grammar names. */
const EXTENT_KINDS: ReadonlySet<string> = new Set([
  "document",
  "pdf-page",
  "sheet-cell",
  "sheet-range",
  "slide-shape",
  "doc-para",
  "doc-table",
  "image",
  "doc-part",
  "envelope",
]);

/** A passage from outside, or `null`: a document's id and an extent naming one of the grammar's kinds with a form a
 *  person reads, kept as given. Its other fields are checked only as JSON until `found/passages`' `readExtent` reads
 *  them. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value)) return null;
  if (Object.keys(value).some((key) => key !== "document" && key !== "extent")) return null;
  const document = documentId(value.document);
  const extent = value.extent;
  if (document === null || !isObject(extent)) return null;
  if (typeof extent.kind !== "string" || !EXTENT_KINDS.has(extent.kind)) return null;
  if (typeof extent.ref !== "string" || extent.ref.trim().length === 0) return null;
  const json = asJson(extent);
  return json === undefined ? null : ({ document, extent: json } as unknown as CitedPassage);
}

/** A list of passages from outside, or `null` where any is not a passage. */
export function passages(values: readonly unknown[]): readonly CitedPassage[] | null {
  const out: CitedPassage[] = [];
  for (const value of values) {
    const read = passage(value);
    if (read === null) return null;
    out.push(read);
  }
  return out;
}

/** A clause's requirements from outside, each `{ quoted }` with a passage, as `found/passages`' `Requirement`; or
 *  `null` where any is not. */
export function requirements(values: readonly unknown[]): readonly ClauseRequirement[] | null {
  const out: ClauseRequirement[] = [];
  for (const value of values) {
    if (!isObject(value) || Object.keys(value).some((key) => key !== "quoted")) return null;
    const quoted = passage(value.quoted);
    if (quoted === null) return null;
    out.push({ quoted });
  }
  return out;
}

/** An extent's fields other than its human form, in canonical JSON: two extents differing only in the form a person
 *  reads are one part. */
function partOf(extent: Loose): string {
  const { ref: _ref, ...rest } = extent;
  return canonicalJson(rest as JsonValue);
}

const has = (extent: Loose, field: string): boolean => extent[field] !== undefined && extent[field] !== null;

/** Whether the outer extent covers the inner: the same part, or a whole the grammar places the inner within (the
 *  whole document holds everything; a page its regions, runs and painted images; a paragraph its runs; a slide its
 *  shapes; a shape its runs; a table its cells). Narrower than `found/passages`' `extentCovers`: what it cannot place
 *  is never covered, so a clause is refused rather than wrongly admitted. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
function covers(outer: Loose, inner: Loose): boolean {
  if (outer.kind === "document") return true;
  if (partOf(outer) === partOf(inner)) return true;
  if (outer.kind === "pdf-page" && !has(outer, "rect") && !has(outer, "run"))
    return (inner.kind === "pdf-page" || inner.kind === "image") && has(inner, "page") && inner.page === outer.page;
  if (outer.kind === "doc-para" && !has(outer, "run")) return inner.kind === "doc-para" && inner.para === outer.para;
  if (outer.kind === "slide-shape" && !has(outer, "run"))
    return (
      inner.kind === "slide-shape" &&
      inner.slide === outer.slide &&
      (!has(outer, "shape") || inner.shape === outer.shape)
    );
  if (outer.kind === "doc-table" && !has(outer, "cell"))
    return inner.kind === "doc-table" && inner.table === outer.table;
  return false;
}

/** Whether the passage lies within one of the held passages: the same document, and an extent one of them covers, as
 *  `found/passages`' `passageWithin` answers. */
// canon:fgppdq — A portion's passage must be part of the norm's held text
export function passageWithin(inner: CitedPassage, held: readonly CitedPassage[]): boolean {
  const extent = inner.extent as unknown as Loose;
  return held.some((outer) => outer.document === inner.document && covers(outer.extent as unknown as Loose, extent));
}

/** A portion path from outside, held trimmed, or `null`: text, not blank once trimmed, of at most 200 characters, as
 *  `found/passages`' `parsePortionPath` reads one. */
export function portionPath(value: unknown): PortionPath | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length === 0 || [...trimmed].length > PORTION_PATH_MAX ? null : (trimmed as PortionPath);
}

// ---- the instrument's key ----

/** One key segment: lower-case letters, digits and hyphens, beginning with a letter or a digit. */
const SEGMENT = /^[a-z0-9][a-z0-9-]*$/;
/** The number at the end of what a citation pattern matched, any parenthesised subsection markers after it dropped
 *  (they name a portion). */
const TRAILING_NUMBER = /(\d[\w.-]*)\s*(?:\([^()]{1,12}\)\s*)*$/u;

/** A source of the profiles' `standard_sources`, as this package reads it. */
type Source = Loose;

/** What composing a key answers: the key and the source matched; or why it cannot be composed, with the source matched
 *  where one was. */
export type Composed =
  | { readonly ok: true; readonly key: InstrumentKey; readonly source: Source }
  | { readonly ok: false; readonly code: InstrumentKeyUndetermined; readonly source: Source | null };

function sourcesOf(jurisdiction: Jurisdiction): readonly Source[] {
  const listed = jurisdiction.view.standard_sources;
  return Array.isArray(listed) ? listed.filter(isObject) : [];
}

function patternOf(value: unknown, dropGlobal = false): RegExp | null {
  if (!isObject(value) || typeof value.re !== "string") return null;
  const flags = typeof value.flags === "string" ? value.flags : "";
  try {
    return new RegExp(value.re, dropGlobal ? flags.replace(/g/g, "") : flags);
  } catch {
    return null;
  }
}

/** The instrument's own number as the citation states it: a series' `number` group; else a code's section-number
 *  pattern where the source names a code that states one; else the number ending what the source's pattern matched.
 *  Lower-cased, white space removed, a path separator written as a hyphen; `null` when the citation states none. */
function numberIn(jurisdiction: Jurisdiction, source: Source, citation: string, found: RegExpExecArray): string | null {
  const group = found.groups?.number;
  if (isObject(source.series) && typeof group === "string" && group.trim().length > 0)
    return group.replace(/\s+/g, "").replace(/\//g, "-").toLowerCase();
  const vocabulary = jurisdiction.view.vocabulary;
  const codes = isObject(vocabulary) && Array.isArray(vocabulary.codes) ? vocabulary.codes.filter(isObject) : [];
  const code = typeof source.code === "string" ? codes.find((one) => one.key === source.code) : undefined;
  const sections = code !== undefined && isObject(code.sections) ? code.sections.number : undefined;
  const section = patternOf(sections, true)?.exec(citation);
  if (section) return section[0].replace(/\s+/g, "").toLowerCase();
  const trailing = TRAILING_NUMBER.exec(found[0].trim());
  const number = trailing?.[1]?.replace(/[.-]+$/, "").toLowerCase() ?? "";
  return number.length > 0 ? number : null;
}

/** Takes the jurisdiction and a citation as written, and composes the instrument's key `/eli/<jurisdiction>/<issuer>/
 *  <number>` from the profiles' `instrument_key`, the first `standard_sources` entry whose citation pattern matches,
 *  and the number the citation states; or answers why it cannot, as `found/passages`' `instrumentKey` does, with the
 *  source matched. No place is named in code. Never throws. */
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
// canon:sqnf2v — No jurisdiction in the product's code
export function instrumentKey(jurisdiction: Jurisdiction, citation: string): Composed {
  let matched: { readonly source: Source; readonly found: RegExpExecArray } | null = null;
  for (const source of sourcesOf(jurisdiction)) {
    const found = patternOf(source.cite)?.exec(citation) ?? null;
    if (found !== null) {
      matched = { source, found };
      break;
    }
  }
  if (matched === null) return { ok: false, code: "citation_unmatched", source: null };
  const { source, found } = matched;
  const withheld = jurisdiction.conflicts.some((one) => one.at.startsWith("instrument_key"));
  const segments = jurisdiction.view.instrument_key;
  const place = isObject(segments) ? segments.jurisdiction : undefined;
  if (typeof place !== "string" || !SEGMENT.test(place))
    return { ok: false, code: withheld ? "jurisdiction_withheld" : "jurisdiction_unstated", source };
  if (typeof source.key !== "string" || !SEGMENT.test(source.key)) return { ok: false, code: "source_keyless", source };
  const number = numberIn(jurisdiction, source, citation, found);
  if (number === null) return { ok: false, code: "number_unstated", source };
  return { ok: true, key: `/eli/${place}/${source.key}/${number}` as InstrumentKey, source };
}

/** Whether a key not composed is so because the citation states no number and the source it names is one the profiles
 *  mark as a body's contracts source that publishes no contract or purchase order numbers. Any other reason stays the
 *  reason it is. */
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
export function unpublishedAtSource(composed: Composed & { readonly ok: false }): boolean {
  const source = composed.source;
  return (
    composed.code === "number_unstated" &&
    source !== null &&
    source.kind === "contract" &&
    isObject(source.publication) &&
    source.publication.published === false
  );
}
