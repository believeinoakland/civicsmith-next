// What of a text was not read, whole or at a place in it: the one function that says it (`missingOf`), from what the
// landing kept of each page and part and what was read of its pictures since. Every answer on how whole a text is, or a
// place in it, comes of what it lists.
import type { ListKind, Unread } from "@civicsmith/found-formats";
import type { DocParaExtent, Extent, Rect, SlideShapeExtent } from "@civicsmith/found-passages";
import { type PageRecord, type Tier, unreadStands } from "@civicsmith/found-reading";
import { tiersEvidenced } from "@civicsmith/found-text-chain";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  accountOf,
  holdsUnits,
  lastUnit,
  linesAt,
  type Missed,
  missedOf,
  type PageKept,
  pageAt,
  pagesIn,
  says,
  spotOf,
  type WordsRead,
  wordsRead,
} from "./held.ts";
import { containedIn, paintedBeside, spotOfPicture } from "./picture-places.ts";
import { cellsOf, comesBefore, isRunOf, meets, ordinal, overlap, pageOf, sheetOf } from "./places.ts";
import type { Body, State } from "./state.ts";
import { BESIDE, PAGE, UNIT } from "./tables.ts";
import { unpacked } from "./values.ts";

/** Where an item stands among a text's, by its numbers from the first on: they hold their order as others come and go. */
export type Key = readonly number[];
/** One thing a text lacks, or that its readers state of it. */
export type Lack = {
  readonly key: Key;
  readonly item: C.UnreadItem;
  /** Whether some of the document's own text may be missing for it. */
  readonly text: boolean;
  /** Whether it tells of a picture beside the text that nobody read, or that may be there; and whether of one read, of
   *  whose words under four-fifths were legible. */
  readonly pictures: { readonly unread: boolean; readonly inPart: boolean };
  /** Whether it is so for a limit of its reader's. */
  readonly overLimit: boolean;
  /** Where it is so: on the page it names; where a part's reader says; anywhere in the document; or in all of it that
   *  the reading never came to. */
  readonly where: "page" | Unread | "anywhere" | "rest";
};
/** Whether it says that text may be missing, a picture's among it. */
export const isMissing = ({ text, pictures }: Lack): boolean => text || pictures.unread || pictures.inPart;

const NO_PICTURE: Lack["pictures"] = { unread: false, inPart: false };
/** What the readers and the workers say of what is over a limit of theirs. */
const OVER_LIMIT: readonly string[] = [
  "over-limit",
  "over-inline-bound",
  "over-size-bound",
  "piece-unbounded",
  "tag-over-limit",
  "over-bound",
  "stream-over-bound",
  "page-over-bound",
  "over-worker-bound",
  "capture-too-large",
  "frame-too-large",
  "frame-too-long",
];
const isOverLimit = (...codes: readonly (string | null)[]): boolean =>
  codes.some((code) => code !== null && OVER_LIMIT.includes(code));

// ---- a page ----

/** The marks of a page that tell of its pictures, which are counted by `PageRecord.unreadPictures`, or by which every
 *  word is there. Any other says that characters could not be decoded. */
const NO_CHARACTER_LOST: readonly PageRecord["marks"][number]["reason"][] = [
  "image-unread",
  "image-content-unread",
  "image-content-undetermined",
  "images-undetermined",
  "no-text-layer",
  "word-gap-undetermined",
];

/** Why a page is unread, `null` where it is not: a page the PDF worker was needed for and none was there says so,
 *  whatever text it has. */
// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
export const whyUnread = (record: PageRecord): (C.UnreadItem & { readonly of: "page" })["why"] | null =>
  record.noPdfWorker ? "no-pdf-worker" : record.unread;

type PicturesRead = ReadonlyMap<string, Pick<WordsRead, "read">>;
const NONE_READ: PicturesRead = new Map();
/** How many of the pictures a page shows beside its text nobody has read. */
export const picturesLeft = (record: PageRecord, read: PicturesRead): number =>
  Math.max(0, record.unreadPictures - paintedBeside(record).filter(({ spot }) => read.has(spot)).length);

/** What one page lacks, or a rectangle of it, by its account and what was read of its pictures since. */
export function* missingOfPage(
  record: PageRecord,
  half: boolean,
  read: PicturesRead = NONE_READ,
  rect: Rect | null = null,
): Generator<Lack> {
  const { page, refusal } = record;
  const why = whyUnread(record);
  if (why !== null) {
    const owed = half || why === "no-pdf-worker" || unreadStands[why] === "owed";
    yield {
      key: [0, page, 0],
      // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
      item: { of: "page", page, why, refusal, owed } as C.UnreadItem,
      text: true,
      pictures: NO_PICTURE,
      overLimit: isOverLimit(why, refusal),
      where: "page",
    };
  }
  // A page of no text is a page unread, and no picture beside a text; one half landed shows its pictures beside some.
  if (why !== null && record.glyphs === 0) return;
  const elsewhere = rect === null ? [] : paintedBeside(record).filter((one) => !overlap(one.rect, rect));
  const unreadThere = elsewhere.filter(({ spot }) => !read.has(spot)).length;
  const unreadPictures = Math.max(0, picturesLeft(record, read) - unreadThere);
  const picturesUndetermined = record.pictures === null;
  const inPart = paintedBeside(record).some(
    ({ spot }) => read.get(spot)?.read.partlyLegible === true && !elsewhere.some((one) => one.spot === spot),
  );
  const lost = record.marks.filter(({ reason }) => !NO_CHARACTER_LOST.includes(reason));
  const undecoded = lost.length > 0;
  if (unreadPictures > 0 || picturesUndetermined || record.partlyLegible || inPart || undecoded)
    yield {
      key: [0, page, 1],
      // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
      item: {
        of: "page_in_part",
        page,
        unreadPictures,
        picturesUndetermined,
        partlyLegible: record.partlyLegible || inPart,
        undecoded,
      },
      text: record.partlyLegible || undecoded,
      pictures: { unread: unreadPictures > 0 || picturesUndetermined, inPart },
      overLimit: undecoded && isOverLimit(refusal, ...lost.map(({ reason }) => reason)),
      where: "page",
    };
}
/** How a page counts among what was skipped and what is owed (`Counters` of `found/reading`), which go by the reading
 *  and not by what was read of its pictures since. */
export function counted(page: PageKept | null): { readonly skipped: number; readonly owed: number } {
  let [skipped, owed] = [0, 0];
  if (page !== null)
    for (const { item } of missingOfPage(page.record, page.half)) {
      if (item.of === "page") item.owed ? (owed += 1) : (skipped += 1);
      else if (item.of === "page_in_part") {
        owed += item.unreadPictures;
        if (item.picturesUndetermined) skipped += 1;
      }
    }
  return { skipped, owed };
}
/** The highest tier that gave a text any words, `null` for none. */
export function tierOf(state: State, body: Body): Tier | null {
  let tier = 0;
  for (const { record } of pagesIn(state, body))
    if (record.glyphs > 0) for (const one of record.producers) tier = Math.max(tier, one.tier ?? 0);
  const { chain } = accountOf(state, body);
  if (tier === 0 && chain !== null && holdsUnits(state, body))
    for (const one of tiersEvidenced(chain)) tier = Math.max(tier, one.tier ?? 0);
  return tier === 0 ? null : (tier as Tier);
}

// ---- a text whole ----

/** Whether a text has an account of each of its document's pages. */
function cameToAll(state: State, body: Body): boolean {
  const [row] = state.rows(sql`SELECT count(*) AS come FROM ${PAGE[body.side]} WHERE body = ${body.body}`);
  return body.pages !== null && Number(row?.come) >= body.pages;
}

/** What is asked of a text: all of it, or one page, or a rectangle of one, with what may stand anywhere; from which
 *  page on; and why its rest is unread, of a text judged as if it ended so. */
type Asked = {
  readonly from?: number;
  readonly at?: { readonly page: number; readonly rect: Rect | null };
  readonly ending?: Missed | null;
};
/** Everything a text lacks and all else its readers stated of it, in the document's order. */
export function* missingOf(state: State, body: Body, { from = 0, at, ending = null }: Asked = {}): Generator<Lack> {
  const read = wordsRead(state, body);
  const missed = missedOf(state, body);
  const parts = partsOf(state, body, missed, read);
  const onPages = new Map<number, Lack[]>();
  const others: Lack[] = [];
  for (const part of parts) {
    const page = part.at === null ? null : pageOf(part.at);
    if (page === null) others.push(part.lack);
    else onPages.set(page, [...(onPages.get(page) ?? []), { ...part.lack, key: [0, page, 2, ...part.lack.key] }]);
  }

  if (at === undefined)
    for (const { record, half } of pagesIn(state, body, from)) {
      yield* missingOfPage(record, half, read);
      yield* onPages.get(record.page) ?? [];
      onPages.delete(record.page);
    }
  else {
    const page = pageAt(state, body, at.page);
    if (page !== null) yield* missingOfPage(page.record, page.half, read, at.rect);
  }
  for (const [page, lacks] of [...onPages].sort(([a], [b]) => a - b))
    if (at === undefined ? page >= from : page === at.page) yield* lacks;
  yield* others;
  yield* restOf(state, body, ending === null ? missed : [...missed, ending]);
}

/** What the readers stated of a text's parts, in the document's order as far as each tells where it is. */
function partsOf(state: State, body: Body, missed: readonly Missed[], read: PicturesRead) {
  const pictures = picturesOfContainer(state, body, missed, read);
  const parts = missed.flatMap(({ of, said }, n) => {
    if (of !== "part") return [];
    const { code, part, at, detail, count, textLost } = said;
    const isPicture = code === "picture-unread";
    if (isPicture && pictures === "read") return [];
    const lack: Lack = {
      key: [1, (at === null ? null : ordinal(at)) ?? Number.MAX_SAFE_INTEGER, n],
      // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
      item: {
        of: "part",
        code: isPicture && pictures === "in_part" ? "picture-partly-legible" : code,
        part,
        at,
        detail,
        count,
        textLost,
      } as C.UnreadItem,
      text: textLost && !isPicture,
      pictures: isPicture ? { unread: pictures === "unread", inPart: pictures === "in_part" } : NO_PICTURE,
      overLimit: textLost && isOverLimit(code, detail),
      where: said,
    };
    return [{ at, lack }];
  });
  return parts.sort((a, b) => byKey(a.lack.key, b.lack.key));
}
/** What was read of the pictures of an office file, which doesn't say which of them stands where: all of them, or all
 *  but some of their words, or not all. Of a file whose pictures may not all be listed nobody can say that all are. */
function picturesOfContainer(
  state: State,
  body: Body,
  missed: readonly Missed[],
  read: PicturesRead,
): "read" | "in_part" | "unread" {
  if (read.size === 0 || !missed.some(({ of, said }) => of === "part" && said.code === "picture-unread"))
    return "unread";
  const all = [...containedIn(state, body)].map(({ spot }) => read.get(spot)?.read);
  if (all.length === 0 || all.includes(undefined) || mayMiss(state, body, "images")) return "unread";
  return all.some((one) => one?.partlyLegible) ? "in_part" : "read";
}
/** What was lost of a text that may stand anywhere in it, and why its rest is unread. Where the reading came to every
 *  page, each says itself why it is unread. */
function* restOf(state: State, body: Body, missed: readonly Missed[]): Generator<Lack> {
  const rest = (n: number, code: string, where: "anywhere" | "rest"): Lack => ({
    key: [2, n],
    item: { of: "rest", code } as C.UnreadItem,
    text: true,
    pictures: NO_PICTURE,
    overLimit: isOverLimit(code),
    where,
  });
  // What its reader would have stated of its parts is not known where it refused to go on.
  const refused = says(state, body, "structureRefused") as { readonly code: string } | null;
  for (const [n, one] of missed.entries())
    if (one.of === "note" && one.said.textLost) yield rest(n, one.said.code, "anywhere");
  if (refused !== null) yield rest(missed.length, refused.code, "anywhere");
  if (missed.some(({ of }) => of === "rest") && !cameToAll(state, body))
    for (const [n, one] of missed.entries())
      if (one.of === "rest") yield rest(missed.length + 1 + n, one.said.code, "rest");
}
export function byKey(a: Key, b: Key): number {
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const by = (a[i] ?? -1) - (b[i] ?? -1);
    if (by !== 0) return by;
  }
  return 0;
}

/** Whether a kind of thing beside a text may stand in it and not be listed: more of it is to come or was lost, or a
 *  reader says so of a part or of the kind. */
// canon:2j973e — A container's extents have three states, and are never zero
export function mayMiss(state: State, body: Body, list: ListKind): boolean {
  if (body.side === "waiting") return true;
  const end = says(state, body, "structureEnd") as { readonly unestablished: readonly string[] } | null;
  if (says(state, body, "structureRefused") !== null) return true;
  // The pictures of a PDF stand on its pages' accounts, and never in what its reader lists.
  const byPage = list === "images" && formatOf(state, body) === "pdf";
  if (!byPage && end?.unestablished.includes(list)) return true;
  if (body.pages !== null && !cameToAll(state, body)) return true;
  return missedOf(state, body).some(({ of, said }) =>
    of === "part" ? said.misses.includes(list) : of === "note" ? said.textLost : body.pages === null,
  );
}

export const formatOf = (state: State, body: Body) => says(state, body, "profile")?.format.format ?? null;
/** The spreadsheets that may hide a sheet, rows or columns, as a delimited file can't. */
const WORKBOOKS: readonly (string | null)[] = ["xlsx", "xls", "ods"];
/** The formats without parts, whose characters may hold whole files. A web page's reader said that it didn't look. */
const CHARACTERS: readonly (string | null)[] = ["text", "json", "xml", "delimited"];
/** Why a page's own account says that nobody saw all of it. */
const NOT_SEEN: readonly (string | null)[] = ["page-unreadable", "reader-ended", "file-unavailable", "encrypted"];
const isSeen = ({ half, record }: PageKept): boolean =>
  !half && record.pictures !== null && !NOT_SEEN.includes(record.unread);
const isCameTo = ({ half, record }: PageKept): boolean => half || !NOT_SEEN.includes(record.unread);
/** Whether a reader lists a part that it did not look into for what could act. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
const leavesUnexamined = (state: State, body: Body): boolean =>
  state.rows(
    sql`SELECT 1 FROM ${BESIDE[body.side]} WHERE body = ${body.body} AND list = 'active' AND item ->> '$.kind' = 'unread' LIMIT 1`,
  ).length > 0;
/** Whether things of a kind were looked for in all of a document: of a PDF's pictures, by the accounts of its pages; of
 *  all else, as its reader says, where no page was lost. Of a workbook read before its reader told what it hides
 *  (`tellsHidden`), that was not; nor were the files in one of characters read before its reader told those
 *  (`tellsFiles`). */
// canon:2j973e — A container's extents have three states, and are never zero
export function isLookedFor(state: State, body: Body, list: ListKind): boolean {
  const format = formatOf(state, body);
  if (mayMiss(state, body, list)) return false;
  if (format === "pdf") {
    const isThere = list === "images" ? isSeen : isCameTo;
    for (const page of pagesIn(state, body)) if (!isThere(page)) return false;
    if (list === "images") return true;
  }
  if (list === "links" && format === "html") return false;
  const end = says(state, body, "structureEnd") as {
    readonly tellsHidden?: true;
    readonly tellsFiles?: true;
  } | null;
  if (list === "envelope" && WORKBOOKS.includes(format) && end?.tellsHidden !== true) return false;
  if (list === "active" && CHARACTERS.includes(format) && end?.tellsFiles !== true) return false;
  return end !== null && !(list === "active" && leavesUnexamined(state, body));
}

/** How whole a text is that was read to its end, or as far as it ever came, with what is told of one `partial`. */
export type Judged = { readonly complete: C.TextComplete } & Pick<
  C.TextHeld,
  "picturesUnread" | "onlyPictures" | "overLimit"
>;
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function judged(state: State, body: Body): Judged {
  let [missing, unread, others, overLimit] = [false, false, false, false];
  for (const lack of missingOf(state, body)) {
    if (!isMissing(lack)) continue;
    missing = true;
    unread ||= lack.pictures.unread;
    others ||= lack.text || lack.pictures.inPart;
    overLimit ||= lack.overLimit;
  }
  const complete = missing ? "partial" : holdsUnits(state, body) ? "whole" : "none";
  return { complete, picturesUnread: unread, onlyPictures: unread && !others, overLimit };
}
export function completeOf(state: State, body: Body): C.TextComplete {
  for (const lack of missingOf(state, body)) if (isMissing(lack)) return "partial";
  return holdsUnits(state, body) ? "whole" : "none";
}

// ---- a place in it ----

/** How much was read of what stands at a place of a text, `hasText` telling whether any words do. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function readAt(state: State, body: Body, place: Extent, hasText: boolean): C.PassageText["read"] {
  const spot = spotOfPicture(place);
  if (spot !== null) {
    const picture = wordsRead(state, body).get(spot);
    return picture === undefined ? "not_read" : picture.read.partlyLegible ? "in_part" : "whole";
  }
  const isWhole =
    body.side === "held" &&
    (hasText ? !leavesLines(state, body, place) : wasLookedAt(state, body, place)) &&
    !lacksAt(state, body, place, hasText);
  return isWhole ? "whole" : hasText ? "in_part" : "not_read";
}
/** Whether things were looked for where a place without words lies, if it lies outside the document's own text. */
// canon:2j973e — A container's extents have three states, and are never zero
function wasLookedAt(state: State, body: Body, place: Extent): boolean {
  if (place.kind === "doc-part") return says(state, body, "structureEnd") !== null;
  // The file's own properties are no text of it, and none here was read as such.
  return place.kind !== "envelope" || (place.item !== "core-property" && isLookedFor(state, body, "envelope"));
}
/** Whether a rectangle of a page is given by the lines inside it, and others cross its edge or may stand there. */
function leavesLines(state: State, body: Body, place: Extent): boolean {
  if (place.kind !== "pdf-page") return false;
  let [isGiven, isLeft] = [false, false];
  for (const { isInside } of linesAt(state, body, place)) isInside ? (isGiven = true) : (isLeft = true);
  return isGiven && isLeft;
}
function lacksAt(state: State, body: Body, place: Extent, hasText: boolean): boolean {
  const page = place.kind === "pdf-page" ? place.page : null;
  if (page !== null && pageAt(state, body, page) === null) return true;
  const at = page === null ? {} : { at: { page, rect: (place as { readonly rect?: Rect }).rect ?? null } };
  for (const lack of missingOf(state, body, at))
    if (isMissing(lack) && (place.kind === "document" || isAt(state, body, lack, place, hasText))) return true;
  return false;
}
/** Whether what a text lacks may stand at a place of it. What is known to stand apart from all the words read, and
 *  nobody can place, may be all there is of a place without words, and takes nothing from one that has some. */
function isAt(state: State, body: Body, { where, pictures }: Lack, place: Extent, hasText: boolean): boolean {
  if (where === "page" || where === "anywhere") return true;
  if (where === "rest") return goesOnPast(state, body, place, hasText);
  if (where.at !== null) return meets(where.at, place) || meetsInTable(state, body, where.at, place, hasText);
  const part = place.kind === "doc-part" || place.kind === "envelope" ? place.part : null;
  // What doesn't stand apart may be of any part: the relationships of the body name the notes, say.
  if (part !== null && where.part !== null) return part === where.part || (!hasText && !where.apart);
  return !hasText || (!pictures.unread && !pictures.inPart && !where.apart);
}
/** Whether a place may hold more than a text has that ends before its document does: it lies, whole or in part, past the
 *  last words of its kind, or its own are cut there. One without words, of which nothing tells how far it was read, may. */
function goesOnPast(state: State, body: Body, place: Extent, hasText: boolean): boolean {
  const run = (place as { readonly run?: number }).run;
  /** Whether a unit of an element is a run after which others of it may follow at the place. */
  const isCut = (at: Extent): boolean => {
    const its = (at as { readonly run?: number }).run;
    return its !== undefined && (run === undefined || run > its);
  };
  switch (place.kind) {
    case "doc-para": {
      const last = lastUnit(state, body, { has: "para" });
      const at = last?.place as DocParaExtent | undefined;
      return at === undefined || place.para > at.para || (place.para === at.para && isCut(at));
    }
    case "slide-shape": {
      const last = lastUnit(state, body, { has: "slide" });
      const at = last?.place as SlideShapeExtent | undefined;
      if (at === undefined || place.slide > at.slide) return true;
      if (place.slide < at.slide) return false;
      // The words of a slide's other shapes may be units of their own.
      const isOfShape =
        (place.shape !== undefined || run !== undefined) &&
        lastUnit(state, body, { by: "spot", is: spotOf(place) }) !== undefined;
      return !isOfShape || (at.shape === place.shape && isCut(at));
    }
    case "sheet-cell":
    case "sheet-range": {
      const last = lastUnit(state, body, { has: "sheet" });
      if (last === undefined) return true;
      // Of an earlier sheet with words every row was come to.
      if (sheetOf(last.place) !== place.sheet)
        return lastUnit(state, body, { by: "place", field: "sheet", is: place.sheet }) === undefined;
      const rows = last.lineRows?.at(-1);
      const read = isCut(last.place) && rows !== undefined ? rows : (cellsOf(last.place)?.[3] ?? 0);
      return (cellsOf(place)?.[3] ?? Number.POSITIVE_INFINITY) > read;
    }
    case "doc-table": {
      const last = lastUnit(state, body, { by: "cell", field: "table", is: place.table });
      if (last?.cell == null) return true;
      if (last.seq < (lastUnit(state, body, { has: "para" })?.seq ?? 0)) return false;
      return comesBefore(place, last.cell) !== true;
    }
    case "doc-part": {
      if (!hasText) return true;
      const last = lastUnit(state, body, { has: "kind" })?.place;
      return last?.kind === "doc-part" && last.part === place.part && isRunOf(place.element, last.element);
    }
    case "pdf-page":
      return false;
    default:
      return !hasText;
  }
}
/** Whether a paragraph stands in a table, or in a cell of one, which their places don't say of each other: the words of
 *  the table do. */
function meetsInTable(state: State, body: Body, at: Extent, place: Extent, hasText: boolean): boolean {
  const [table, para] = at.kind === "doc-table" ? [at, place] : [place, at];
  if (table.kind !== "doc-table" || para.kind !== "doc-para") return false;
  const paras = state
    .rows(
      sql`SELECT place, cell FROM ${UNIT[body.side]} WHERE body = ${body.body} AND cell ->> '$.table' = ${table.table} AND place ->> '$.kind' = 'doc-para'`,
    )
    .filter(({ cell }) => meets(table, unpacked(String(cell)) as Extent))
    .map((row) => (unpacked(String(row.place)) as { readonly para: number }).para);
  if (paras.length === 0) return table === place && !hasText;
  return Math.min(...paras) <= para.para && para.para <= Math.max(...paras);
}
