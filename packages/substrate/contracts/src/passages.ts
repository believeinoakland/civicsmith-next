// What contracts reads from outside in `found/passages`' shape: a passage (a document's id and an extent of the
// grammar), the passages of a text, a clause's requirements, and whether a key not composed is so because its source
// publishes no numbers. The extent grammar, the test of coverage, the portion path and the instrument's key are the
// foundation's own items. Pure: nothing here reads storage or the clock.
import type { InstrumentKeyNotComposed, Jurisdiction, Passage } from "@civicsmith/found-passages";
import { passageWithin, readExtent } from "@civicsmith/found-passages";
import type { CitedPassage, DocumentId } from "@civicsmith/substrate-entities";
import type { ClauseRequirement } from "../contract.ts";

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The most characters a document's id holds. */
const DOCUMENT_ID_MAX = 200;

/** A document's id from outside, or `null`: text with no space or control character. Whether the record holds it is
 *  the record's to say. */
export function documentId(value: unknown): DocumentId | null {
  if (typeof value !== "string" || value.length === 0 || value.length > DOCUMENT_ID_MAX) return null;
  return /^[^\s\p{C}]+$/u.test(value) ? (value as DocumentId) : null;
}

/** A passage from outside, or `null`: a document's id and an extent `found/passages`' `readExtent` reads, held as it
 *  reads it. The mark a held passage carries (`within`, with its level and why) may stand beside them and is set aside:
 *  the act that cites it asks the record again. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value)) return null;
  if (Object.keys(value).some((key) => !["document", "extent", "within", "level", "why"].includes(key))) return null;
  const document = documentId(value.document);
  const read = readExtent(value.extent);
  if (document === null || !read.ok) return null;
  return { document, extent: read.extent } as unknown as CitedPassage;
}

/** Whether a held passage lies within the held text, by `found/passages`' `passageWithin`. A held passage is its JSON
 *  form, whose rectangle the JSON type widens from four numbers to a list; every one was read by `readExtent`, so it
 *  is the passage it was. */
export function heldWithin(one: CitedPassage, text: readonly CitedPassage[]): boolean {
  return passageWithin(one as unknown as Passage<DocumentId>, text as unknown as readonly Passage<DocumentId>[]);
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

/** Whether a key not composed is so because the citation states no number and the source it matched is one the
 *  profiles mark as a body's contracts source that publishes no contract or purchase order numbers. The source is
 *  found by the name `instrumentKey` gives it; any other reason stays the reason it is. */
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
export function unpublishedAtSource(jurisdiction: Jurisdiction, composed: InstrumentKeyNotComposed): boolean {
  if (composed.code !== "number_unstated" || composed.source === null) return false;
  const listed = jurisdiction.view.standard_sources;
  const source = (Array.isArray(listed) ? listed : []).find(
    (one): one is Loose => isObject(one) && one.source === composed.source,
  );
  return (
    source !== undefined &&
    source.kind === "contract" &&
    isObject(source.publication) &&
    source.publication.published === false
  );
}
