// The two ends of every answer: a piece made of what was read, and the reading finished when nothing is left to ask.

import type { Unit, Unread } from "@civicsmith/found-formats";
import type { Note } from "@civicsmith/found-formats-pdf";
import type {
  Classifiable,
  FinishedReading,
  OcrLine,
  PageRecord,
  PageStood,
  PageUnread,
  ReadingProvenance,
  StatedWhy,
  StepFailed,
} from "../../contract.ts";
import { completenessOf, unreadStands } from "../rules/completeness.ts";
import { provenanceOf } from "../rules/provenance.ts";
import { givesOwnText } from "../rules/tiers.ts";
import { chainOf, countersOf, mainProducer, pagesProgress, recordOf, tierOf, wordsOf } from "./account.ts";
import { nextBeside, restDue } from "./beside.ts";
import { classifiableOf, type Digested, type Reading, type StoredFacts, type StoredPiece } from "./state.ts";

// ---- a piece ----

/** What was read, to be landed as one piece. */
interface Read {
  readonly units: readonly Unit[];
  readonly pages?: readonly PageRecord[];
  readonly kept?: readonly number[];
  readonly stood?: readonly PageStood[];
  readonly lines?: readonly OcrLine[];
  readonly places?: StoredPiece["places"];
  readonly unread?: readonly Unread[];
  readonly notes?: readonly Note[];
  readonly structure?: StoredPiece["structure"];
  readonly progress?: StoredPiece["progress"];
  /** What of a document without pages the text is. */
  readonly scope?: Classifiable["scope"];
}

/** Whether a piece holds text that can say what the document is: a page number beside a picture cannot. */
const holdsText = ({ units, pages = [] }: Read): boolean => {
  if (pages.length === 0) return units.length > 0;
  const text = new Set(units.map((unit) => unit.seq));
  return pages.some((page) => givesOwnText(page) && text.has(page.page));
};

/** The held pages a reading of some pages alone does not read. */
function leftOut({ pages, pictures }: Reading, { pages: read = [], kept = [] }: Read): readonly number[] {
  const asked = new Set([...pictures, ...read].map(({ page }) => page).concat(kept));
  return pages.flatMap(({ page }) => (asked.has(page) ? [] : [page]));
}

/** What of the document the text of these pages is: all of it only where every page of it was read here. */
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
function pagesScope(reading: Reading, pages: readonly PageRecord[]): Classifiable["scope"] {
  const read = pages.filter(givesOwnText).map(({ page }) => page);
  const total = reading.pageCount ?? reading.pages.length;
  if (read.length >= total && reading.tally.skipped === 0) return null;
  return { of: "pages", from: Math.min(...read), to: Math.max(...read) + 1 };
}

export const digestIn = ({ textSha256, noDigest, chars, scope }: ReadingProvenance): Digested => ({
  textSha256,
  noDigest,
  chars,
  scope,
});

const digestOf = async (given: Classifiable | null): Promise<Digested> =>
  digestIn(await provenanceOf(given, { pages: [] }));

/** The reading with this piece waiting to be stored. The state is given as it stands with the piece read. */
export async function landed(reading: Reading, read: Read): Promise<Reading> {
  const { units, pages = [], stood = [], lines = [], places = [], unread = [], notes = [] } = read;
  const { structure, beside } =
    read.structure === undefined ? nextBeside(reading) : { structure: read.structure, beside: reading.beside };
  const classify =
    reading.digested === null && holdsText(read)
      ? { scope: pages.length > 0 ? pagesScope(reading, pages) : (read.scope ?? null) }
      : null;
  const kept = [
    ...(read.kept ?? []),
    ...(reading.n === 0 && reading.purpose !== "whole" ? leftOut(reading, read) : []),
  ];
  return {
    ...reading,
    landing: {
      n: reading.n,
      units,
      pages,
      kept,
      stood,
      lines,
      places,
      chain: chainOf(reading),
      unread,
      notes,
      structure,
      counters: countersOf(reading),
      progress: read.progress ?? pagesProgress(reading),
      first: reading.first,
      classify,
    },
    n: reading.n + 1,
    first: null,
    beside,
    digested: classify === null ? reading.digested : await digestOf(classifiableOf(units, pages, classify.scope)),
  };
}

// ---- the end ----

/** The facts of a document of which nothing but its kind was established. */
export const noFacts = (container: StoredFacts["container"]): StoredFacts => ({
  container,
  pages: null,
  pageBoxes: null,
  paragraphs: null,
  slides: null,
  shapes: null,
  tables: null,
  sheets: null,
  parts: null,
  pageImages: null,
});

/** Why a step's reader or worker, which will not succeed, gave nothing. */
export const failedWhy = ({ ended, code }: StepFailed): NonNullable<FinishedReading["cut"]> =>
  ended ? { why: "reader-ended" } : { why: "reader-failed", code };

/** Why a page is unread whose step will not succeed: `failed`, where neither the file was withheld nor the platform ended
 *  the program. */
export const unreadBy = <F extends PageUnread>(
  { ended, unavailable }: StepFailed,
  failed: F,
): F | "file-unavailable" | "reader-ended" => {
  if (unavailable) return "file-unavailable";
  return ended ? "reader-ended" : failed;
};

/** The reading refused whole, with why: nothing of it stands. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export async function refusedWhole(reading: Reading, stated: StatedWhy): Promise<Reading> {
  const counters = { written: 0, skipped: 0, owed: 0, failed: 0 };
  return {
    ...reading,
    landing: null,
    at: {
      at: "finished",
      finished: {
        completeness: completenessOf(counters, { more: false, refused: true }),
        stated,
        chain: null,
        tier: null,
        provenance: await provenanceOf(null, { producer: mainProducer(reading, null) }),
        facts: reading.facts,
        counters,
        words: { read: 0, total: null },
        totals: null,
        owed: [],
        cut: null,
      },
    },
  };
}

/** The digest of a reading that gave a recognizer nothing: the earlier reading's where text of that stands. */
function digestLeft(reading: Reading): Digested | Promise<Digested> {
  const { document, pages, ways, heldDigest } = reading;
  const stands = pages.some((page) => page.ways.some((at) => ways[at]?.by === "held"));
  if (stands) return heldDigest ?? { textSha256: null, noDigest: "text-kept", chars: 0, scope: null };
  // A document read to its end and found empty had a text, which was empty; a document of pages nobody read had none.
  return digestOf(document === null ? null : { text: {}, scope: null });
}

/** The reading at its end, `cut` saying why the rest of a document is unread. */
export async function finished(reading: Reading, cut: FinishedReading["cut"] = null): Promise<Reading> {
  const { document, pages, facts, totals, tally } = reading;
  const counters = countersOf(reading);
  const producer = document && mainProducer(reading, document.tier);
  const provenance =
    producer === null
      ? await provenanceOf(null, { pages: pages.map((line) => recordOf(reading, line)) })
      : await provenanceOf(null, { producer });
  const digested = reading.digested ?? (await digestLeft(reading));
  return {
    ...reading,
    at: {
      at: "finished",
      finished: {
        completeness: completenessOf(counters, { more: false, refused: false }),
        stated: null,
        chain: chainOf(reading),
        tier: tierOf(reading),
        provenance: {
          ...provenance,
          ...digested,
          producers: producer === null ? provenance.producers : tally.written > 0 ? [{ producer, pages: null }] : [],
        },
        // canon:xcb82e — A count the record does not hold is undetermined, never zero and never an error
        facts: facts && { ...facts, paragraphs: facts.paragraphs ?? totals?.paragraphs ?? null },
        counters,
        words: wordsOf(reading),
        totals,
        // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
        owed: pages.flatMap(({ page, unread, noPdfWorker }): FinishedReading["owed"] => {
          if (noPdfWorker) return [{ page, why: "no-pdf-worker" }];
          return unread !== null && unreadStands[unread] === "owed" ? [{ page, why: unread }] : [];
        }),
        cut,
      },
    },
  };
}

/** The reading at the next step there is to ask: a piece waiting, what is left to read, or the end. */
export function settled(reading: Reading): Reading | Promise<Reading> {
  if (reading.landing !== null || restDue(reading) !== null) return reading;
  const { at } = reading;
  const textRead = at.at === "piece" && at.started && at.cursor === null;
  if (textRead && at.beside !== null)
    return { ...reading, at: { at: "structure", cursor: at.beside, total: at.through } };
  const done =
    textRead ||
    (at.at === "structure" && at.cursor === null) ||
    ((at.at === "pictures" || at.at === "transcriber") && reading.pictures.length === 0);
  return done ? finished(reading) : reading;
}
