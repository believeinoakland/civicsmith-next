// Who read what: a page's record, a reading's provenance built from its pages and the text a recognizer is given, and
// two readings compared.

import type { Rect } from "@civicsmith/found-passages";
import { flattenText, glyphs } from "@civicsmith/found-recognisers";
import type {
  Classifiable,
  LadderPage,
  PageProducer,
  PageRecord,
  PagesChanged,
  PageUnread,
  ProvenanceCompared,
  ReadingProvenance,
} from "../../contract.ts";
import { textSha256 } from "./platform.ts";
import { unreadPicturesOf } from "./tiers.ts";

/** The share of a page's words rated as read under which its text is partly legible. */
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
const LEGIBLE_SHARE = 4 / 5;

type Rated = { readonly words: number; readonly read: number } | null;

/** The share of the words an engine found that it rated as read, null where it rated none. */
const legibleShare = (rated: Rated): number | null =>
  rated !== null && rated.words > 0 && rated.read >= 0 ? Math.min(1, rated.read / rated.words) : null;

/** Whether what an engine read is partly legible: never said where it rated no word. */
export const isPartlyLegible = (rated: Rated): boolean => (legibleShare(rated) ?? 1) < LEGIBLE_SHARE;

/** What a page's record is made from: the page as merged; the producers of its text, in chain order; who was asked for it
 *  and answered; why it has none,
 *  with a worker's refusal code; its pictures' regions; and the words an engine found and rated as read. */
export interface PageRead {
  readonly page: LadderPage;
  readonly producers: readonly PageProducer[];
  readonly triedBy: readonly PageProducer[];
  readonly unread: PageUnread | null;
  readonly refusal?: string | null;
  readonly pictures: readonly Rect[] | null;
  readonly legibility?: Rated;
}

/** Who was asked and answered, as a record says it. */
export const answeredBy = (tried: readonly PageProducer[]): PageRecord["triedBy"] => (tried.length > 0 ? tried : null);

/** Makes a page's record. A page of no glyph has no producer and no digest, whoever was asked for it. */
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
// canon:qcm5gb — An empty text or page is not digested, and text read at intake is on no tier and names the main program
export async function pageRecord(read: PageRead): Promise<PageRecord> {
  const { page, text, undetermined } = read.page;
  const count = glyphs(text);
  const rated = read.legibility ?? null;
  return {
    page,
    producers: count > 0 ? read.producers : [],
    chars: text.length,
    glyphs: count,
    textSha256: count > 0 ? await textSha256(text) : null,
    triedBy: answeredBy(read.triedBy),
    marks: undetermined,
    unread: read.unread,
    refusal: read.refusal ?? null,
    pictures: read.pictures,
    unreadPictures: unreadPicturesOf(read.page),
    legible: legibleShare(rated),
    partlyLegible: isPartlyLegible(rated),
  };
}

const sameScope = (a: ReadingProvenance["scope"], b: ReadingProvenance["scope"]): boolean =>
  a === null || b === null ? a === b : a.of === b.of && a.from === b.from && a.to === b.to;

/** One key for a producer, whatever order its fields were stored in. */
const producerKey = (p: PageProducer): string => JSON.stringify([p.tier, p.program, p.build, p.engine, p.version]);

/** Takes the text a recognizer was given (`null` where no reader gave any), and the pages' records or, for a document
 *  without pages, its one producer, and returns the reading's provenance. The digest is of the flat text the
 *  recognizer reads. A producer is credited with the pages it gave text on. */
// canon:7kjcr1 — Reading provenance
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
export async function provenanceOf(
  given: Classifiable | null,
  by: { readonly pages: readonly PageRecord[] } | { readonly producer: PageProducer },
): Promise<ReadingProvenance> {
  const text = given === null ? "" : flattenText(given.text).text;
  // canon:qcm5gb — An empty text or page is not digested, and text read at intake is on no tier and names the main program
  const digested = glyphs(text) > 0;
  const credited = new Map<string, { readonly producer: PageProducer; readonly pages: number[] }>();
  if ("pages" in by)
    for (const page of by.pages) {
      if (page.glyphs === 0) continue;
      for (const producer of page.producers) {
        const key = producerKey(producer);
        const had = credited.get(key);
        if (had === undefined) credited.set(key, { producer, pages: [page.page] });
        else had.pages.push(page.page);
      }
    }
  return {
    scheme: "reading-provenance/1",
    textSha256: digested ? await textSha256(text) : null,
    noDigest: digested ? null : given === null ? "no-text-read" : "text-empty",
    chars: text.length,
    scope: given?.scope ?? null,
    producers: "pages" in by ? [...credited.values()] : digested ? [{ producer: by.producer, pages: null }] : [],
    pages:
      "pages" in by
        ? by.pages.map(({ page, producers, chars, textSha256: sha }) => ({ page, producers, chars, textSha256: sha }))
        : null,
  };
}

const producersKey = (producers: readonly PageProducer[] | null): string =>
  producers === null ? "-" : `[${producers.map(producerKey).join()}]`;

const holdsText = (p: ReadingProvenance): boolean =>
  p.textSha256 !== null || (p.pages?.some((page) => page.textSha256 !== null) ?? false);

/** Whether what the reading says of its text is of its first stretch alone: a document without pages has no other digest
 *  than the one over what a recognizer was given. */
const ofPartOnly = (p: ReadingProvenance): boolean => p.pages === null && p.scope !== null;

/** The pages whose text differs, grouped by who produced them before and now, each group's pages ascending. */
function changedPages(
  before: NonNullable<ReadingProvenance["pages"]>,
  now: NonNullable<ReadingProvenance["pages"]>,
): readonly PagesChanged[] {
  const earlier = new Map(before.map((page) => [page.page, page]));
  const later = new Map(now.map((page) => [page.page, page]));
  const groups = new Map<string, PagesChanged & { readonly pages: number[] }>();
  for (const page of [...new Set([...earlier.keys(), ...later.keys()])].sort((a, b) => a - b)) {
    const a = earlier.get(page);
    const b = later.get(page);
    if (a !== undefined && b !== undefined && a.textSha256 === b.textSha256) continue;
    const sides = { before: a?.producers ?? null, now: b?.producers ?? null };
    const key = `${producersKey(sides.before)}${producersKey(sides.now)}`;
    const group = groups.get(key);
    if (group === undefined) groups.set(key, { pages: [page], ...sides });
    else group.pages.push(page);
  }
  return [...groups.values()];
}

// canon:7kjcr1 — Reading provenance
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
export function compareProvenance(
  earlier: ReadingProvenance | null,
  now: ReadingProvenance | null,
): ProvenanceCompared {
  if (earlier === null) return { compared: "undetermined", why: "earlier-unrecorded" };
  if (now === null) return { compared: "undetermined", why: "this-unrecorded" };
  const empty = [earlier, now].map((p) => !holdsText(p) && !ofPartOnly(p));
  if (empty.every(Boolean)) return { compared: "no-text" };
  const paged = earlier.pages !== null && now.pages !== null;
  const changed = paged ? changedPages(earlier.pages, now.pages) : [];
  if (!sameScope(earlier.scope, now.scope)) {
    // Every page has a digest of its own, whatever stretch a recognizer was given.
    if (paged) return changed.length > 0 ? { compared: "differs", changed } : { compared: "agrees" };
    // Beside a document of no text at all there is no second stretch to mistake the difference for.
    const digested = earlier.textSha256 !== null && now.textSha256 !== null;
    const told = !digested && empty.some(Boolean) && (holdsText(earlier) || holdsText(now));
    return told ? { compared: "differs", changed } : { compared: "undetermined", why: "scopes-differ" };
  }
  // A digest over part of a document says nothing of the rest of it: its other pages' own digests answer for those, and
  // for a document without pages nothing does.
  if (earlier.textSha256 === now.textSha256 && (now.scope === null || changed.length === 0))
    return ofPartOnly(earlier) || ofPartOnly(now)
      ? { compared: "undetermined", why: "rest-not-compared" }
      : { compared: "agrees" };
  return { compared: "differs", changed };
}
