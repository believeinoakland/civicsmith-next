// Landing a piece: its units, its pages and what was not read of them, in transactions each small enough, with the state
// that comes after it in the last.

import type { Unit } from "@civicsmith/found-formats";
import {
  answerStep,
  compareProvenance,
  type PageProducer,
  type PageRecord,
  type ReadingPiece,
  type ReadingProvenance,
  type Tier,
} from "@civicsmith/found-reading";
import { glyphs } from "@civicsmith/found-recognisers";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import {
  BESIDE_KINDS,
  clearPages,
  linesOfPage,
  type PageRow,
  pageHas,
  pageRow,
  putAbout,
  putBeside,
  putLines,
  putPage,
  putPageUnread,
  putUnread,
} from "../body.ts";
import { judgeComplete } from "../coverage.ts";
import {
  chainOf,
  changeReading,
  documentRow,
  putChain,
  putReadingLong,
  readingLong,
  readingRow,
  standingText,
} from "../documents.ts";
import { judgeProfile } from "../kinds/index.ts";
import { putContent, putReadSince } from "../names.ts";
import { isLost, landedInPart } from "../page-states.ts";
import { type PictureRow, pictureNamed, putPicture } from "../pictures.ts";
import { owe } from "../queue.ts";
import { itemDone, requestItems } from "../requests.ts";
import { asJson, type State } from "../state.ts";
import {
  type BodyOf,
  landUnits,
  machineStepAt,
  type NewUnit,
  readByMachine,
  seqOf,
  standsNow,
  unitsInRegion,
} from "../units.ts";
import { BATCH_BYTES, BATCH_UNITS, bytesIn } from "../values.ts";
import { isWorkbook } from "./hidden.ts";
import { besideOf, itemsOf, LISTED, losesText, lostUnread, partUnread, picturesBeside } from "./pages.ts";
import { landing, type Run } from "./run.ts";
import { readied, saveLadder } from "./saved.ts";
import { keepState, moveTo, returnable, settleStep } from "./steps.ts";

/** One thing a piece lands. `rows` and `bytes` are about what it takes; `page` the page it replaces; `of` the page it is
 *  part of; `leads`, that it lands with the next or not at all, as a page's row with the first of its text. */
type Lands = {
  readonly rows: number;
  readonly bytes: number;
  readonly leads?: boolean;
  readonly page?: LandsPage;
  readonly of?: PageWhole;
} & ({ readonly unit: NewUnit } | { readonly put: (tx: Transaction) => void });
type LandsPage = { readonly page: number; readonly hasNewText: boolean; readonly producers: PageRecord["producers"] };

/** A page as it stands once all of it has landed, with the pictures shown beside its text. */
type PageWhole = { readonly row: PageRow; readonly pictures: readonly PictureRow[]; readonly hasNewText: boolean };

/** Lands the piece the reading is at, and answers whether the turn may go on; or, landing nothing of it, the code by
 *  which the reading is to be given up. What of it landed before a stop is not landed again: the same build lays it out the
 *  same way each time, and the row says how many batches have. */
export async function land(run: Run, piece: ReadingPiece): Promise<boolean | { readonly givenUp: string }> {
  const { state, ctx, held, row } = run;
  const lost = wordsLost(run, piece);
  if (lost !== null) return { givenUp: lost };
  const after = await answerStep(run.ladder.machine, { to: "land", n: piece.n });
  if (!after.ok) throw new TypeError("acquisition: a piece was to land that the reading is not at");
  const isBegun = run.ladder.batch > 0;
  const { first } = piece;
  const profile =
    first === null || isBegun ? null : await judgeProfile(state, ctx, row.document, first, piece.classify);
  const batches = batchesOf(laidOut(run, piece));
  // Before more than one batch the piece itself is stored, so that it is the same one after a stop.
  if (batches.length > 1 && !run.ladder.isSaved && !keepState(run)) return false;
  const ready = readied(state, held, after.state);
  if (ready === null) return false;
  for (let batch = run.ladder.batch; batch < batches.length; batch += 1) {
    const isLast = batch === batches.length - 1;
    const kept = landing(run, returnable(run), (tx) => {
      const { ladder } = run;
      putBatch(run, tx, piece, batches, batch);
      if (batch === 0 && first !== null) {
        const of = { document: row.document, body: ladder.body };
        const { head, title, pageCount, notes } = first;
        const encrypted = notes.some(({ code }) => code === "encrypted");
        putAbout(state, tx, of, {
          title: title === null || title.trim() === "" ? null : title,
          pages: pageCount,
          encoding: head?.encoding ?? null,
          dialect: head?.dialect ?? null,
          encrypted,
        });
        if (profile !== null) putContent(tx, of, { profile, content: null, run: 0, madeBy: null });
      }
      if (!isLast) {
        const carried = { ...ladder.carried, laidBy: state.given.build };
        return saveLadder(state, tx, held.document, ladder, { batch: batch + 1, carried }, null);
      }
      settleStep(run, tx);
      const { progress } = piece;
      const carried = {
        ...ladder.carried,
        digestChecked: [],
        links: [],
        painted: [],
        inline: [],
        images: imagesWith(run, piece),
        isLinked: ladder.carried.isLinked || linksPicture(piece),
        noted: [...new Set([...ladder.carried.noted, ...notedIn(piece)])],
      };
      return saveLadder(state, tx, held.document, ladder, { landed: piece.n, batch: 0, progress, carried }, ready);
    });
    if (kept === null) return false;
    if (isLast) moveTo(run, kept);
    else run.ladder = kept;
  }
  return true;
}

/** Why a page of a piece may not land: the body whose place this reading's is to take has words of it that would be lost
 *  for no fault of the page's; `null` where none would. Every page is read before any picture is asked for, so nothing
 *  that an engine gave is given up with it. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
function wordsLost({ state, ladder, row }: Run, { pages, kept }: ReadingPiece): string | null {
  const { lands, held } = ladder.input;
  if (lands === "pages" || held === null) return null;
  const of: BodyOf = { document: row.document, body: held.body };
  const lost = pages.find((now) => !kept.includes(now.page) && isLost(pageRow(state, of, now.page), now));
  return lost === undefined ? null : (lost.refusal ?? "page-unreadable");
}

// ---- how a piece is laid out ----

/** The most a transaction lands besides the state, which goes with the last. */
function batchesOf(all: readonly Lands[]): readonly (readonly Lands[])[] {
  const batches: Lands[][] = [[]];
  let rows = 0;
  let bytes = 0;
  for (const [i, one] of all.entries()) {
    const next = one.leads === true ? all[i + 1] : undefined;
    const isOver = rows + one.rows + (next?.rows ?? 0) > BATCH_UNITS;
    if (rows > 0 && !isLed(all[i - 1]) && (isOver || bytes + one.bytes + (next?.bytes ?? 0) > BATCH_BYTES)) {
      batches.push([]);
      rows = 0;
      bytes = 0;
    }
    batches.at(-1)?.push(one);
    rows += one.rows;
    bytes += one.bytes;
  }
  return batches;
}
const isLed = (before: Lands | undefined): boolean => before?.leads === true;
const sizeOf = (value: unknown): number => bytesIn(asJson(value));
const AT_ONCE = 64;
/** Things of one kind, some at a time. */
function some<T>(all: readonly T[], put: (tx: Transaction, some: readonly T[]) => void): readonly Lands[] {
  const lands: Lands[] = [];
  let from = 0;
  while (from < all.length) {
    let bytes = 0;
    let to = from;
    while (to < all.length && to - from < AT_ONCE && (to === from || bytes < BATCH_BYTES / 4)) {
      bytes += sizeOf(all[to]);
      to += 1;
    }
    const these = all.slice(from, to);
    lands.push({ rows: these.length, bytes, put: (tx) => put(tx, these) });
    from = to;
  }
  return lands;
}
const notedIn = ({ first, notes }: ReadingPiece): readonly string[] => losesText([...(first?.notes ?? []), ...notes]);
function imagesWith({ ladder }: Run, { structure }: ReadingPiece): Run["ladder"]["carried"]["images"] {
  const { images } = ladder.carried;
  if (structure === null || !structure.ok || structure.lists.images.length === 0) return images;
  const all = new Map(images.map((one) => [one.part as string, one]));
  for (const { part, ref, mime } of structure.lists.images)
    if (!all.has(part)) all.set(part, { part: part as string as (typeof images)[number]["part"], ref, mime });
  return [...all.values()];
}

/** Whether a document shows a picture that it leads to and doesn't hold. A link whose kind the file doesn't name may be. */
const linksPicture = ({ structure }: ReadingPiece): boolean =>
  structure !== null &&
  structure.ok &&
  structure.lists.active.some((one) => one.kind === "external" && /image$|^$/i.test(one.link.type ?? ""));

function laidOut(run: Run, piece: ReadingPiece): readonly Lands[] {
  const { state, ladder, row } = run;
  const of: BodyOf = { document: row.document, body: ladder.body };
  const { structure, chain } = piece;
  // Text that is on no page is one producer's whole.
  const tier = (chain?.find(({ step }) => step === "layer")?.tier ?? null) as PageProducer["tier"];
  const main: PageProducer = { tier, program: "main", build: state.given.build, engine: null, version: null };
  const pages = pagesIn(run, piece);
  const onPages = new Set(pages.flatMap(({ units }) => units));
  const rest = piece.units.filter((unit) => !onPages.has(unit)).map((unit) => unitOf(piece, unit, null, [main]));
  const lands: Lands[] = [];
  for (const one of pages) lands.push(...pageLands(run, of, piece, one));
  lands.push(...rest.map((unit) => ({ unit, rows: 1, bytes: bytesIn(unit.text) })));
  const stated = structure !== null && structure.ok ? structure.lists.unread : [];
  const told = new Set(piece.unread.map(asJson));
  const isWeb = ladder.carried.detection?.format === "html";
  const unread = [...piece.unread, ...stated.filter((one) => !told.has(asJson(one)))];
  lands.push(
    ...some(unread, (tx, these) =>
      putUnread(
        tx,
        of,
        these.map((one) => ({ seq: seqOf(state, of, one.at), ...partUnread(one) })),
      ),
    ),
  );
  const codes = notedIn(piece).filter((code) => !ladder.carried.noted.includes(code));
  if (structure !== null && !structure.ok) codes.push(structure.code);
  if (codes.length > 0)
    lands.push(...some([...new Set(codes)], (tx, these) => putUnread(tx, of, these.map(lostUnread))));
  // A web page's links are capture's to tell of, and are said to be not looked for here.
  const beside = [
    ...ladder.carried.painted,
    ...ladder.carried.links,
    ...(structure !== null && structure.ok
      ? besideOf(isWeb ? { ...structure.lists, links: [] } : structure.lists)
      : []),
  ];
  lands.push(...some(beside, (tx, these) => putBeside(state, tx, of, these)));
  if (structure !== null && structure.ok && structure.end !== null) {
    const { properties, imagesWhy, unestablished } = structure.end;
    const missed = new Set<string>(unestablished.map((list) => LISTED[list]));
    if (imagesWhy !== null) missed.add("image");
    if (isWeb) missed.add("link");
    // What a workbook hides is of this kind, and is looked for as the reading ends.
    if (isWorkbook(ladder)) missed.add("envelope");
    const lookedFor = BESIDE_KINDS.filter((kind) => !missed.has(kind));
    const put = (tx: Transaction) => putAbout(state, tx, of, { properties, lookedFor });
    lands.push({ rows: 1, bytes: sizeOf(properties), put });
  }
  return lands;
}

/** A piece's number and a unit's place in it keep the runs of one element, and what lands after, apart. */
const PLACES = 100_000;
const unitOf = (piece: ReadingPiece, unit: Unit, page: number | null, producers: readonly PageProducer[]): NewUnit => {
  const { seq, ...own } = unit;
  const machineRead = readByMachine(producers) || machineStepAt(piece.chain, page);
  return { ...own, order: [seq, 0, piece.n * PLACES + piece.units.indexOf(unit)], producers, machineRead };
};

/** A page a piece speaks for: `kept` from the reading held, with its units copied, or read now. */
type PageIn = { readonly record: PageRecord; readonly units: readonly Unit[]; readonly kept: PageRow | null };
function pagesIn({ state, ladder, row }: Run, piece: ReadingPiece): readonly PageIn[] {
  const { lands, held } = ladder.input;
  const units = new Map<number, Unit[]>();
  if (piece.pages.length > 0)
    for (const unit of piece.units) units.set(unit.seq, [...(units.get(unit.seq) ?? []), unit]);
  const records = new Map(piece.pages.map((record) => [record.page, record]));
  const kept = new Set(piece.kept);
  const pages: PageIn[] = [];
  for (const record of piece.pages) {
    const own = units.get(record.page) ?? [];
    if (own.length === 0 && kept.has(record.page)) continue;
    if (record.chars > 0 && own.length === 0)
      throw new TypeError("acquisition: a page was given with text and no unit");
    pages.push({ record, units: own, kept: null });
  }
  // Pages read again land among those that stand, which are left as they are.
  if (lands === "pages") return pages;
  for (const page of kept) {
    if ((units.get(page) ?? []).length > 0) continue;
    const before = held === null ? null : pageRow(state, { document: row.document, body: held.body }, page);
    if (before === null) throw new TypeError("acquisition: a page was kept that is not held");
    pages.push({ record: records.get(page) ?? before.record, units: [], kept: before });
  }
  return pages.sort((a, b) => a.record.page - b.record.page);
}
function pageLands(run: Run, of: BodyOf, piece: ReadingPiece, one: PageIn): readonly Lands[] {
  const { state, ladder } = run;
  const { record, kept } = one;
  const { page } = record;
  const heldBody = ladder.input.held?.body;
  const isCopied = kept !== null && heldBody !== undefined;
  const from: BodyOf = { ...of, body: heldBody ?? of.body };
  const units: readonly NewUnit[] = isCopied
    ? [...unitsInRegion(state, from, `page:${page}`)].map(({ unit: _, says: __, ...unit }, i) => ({
        ...unit,
        order: [page, 0, piece.n * PLACES + i] as const,
      }))
    : one.units.map((unit) => unitOf(piece, unit, page, record.producers));
  const lines = isCopied ? linesOfPage(state, from, page) : piece.lines.filter(({ source }) => source.page === page);
  const before = pageRow(state, of, page);
  const checked = ladder.carried.digestChecked.find(([asked]) => asked === page)?.[1] ?? null;
  const isEngines = record.producers.some(({ program }) => program === "ocr-worker");
  const row: PageRow = {
    record,
    units: units.length,
    words: units.reduce((sum, { words }) => sum + words, 0),
    // A page that shows its number alone, beside a picture nobody read, may be read from the picture later, for which
    // that number must be told apart from what is read then.
    ownText: isCopied
      ? kept.ownText
      : record.unread !== null && units.length > 0
        ? units.map(({ text }) => text).join("")
        : readByMachine(record.producers)
          ? (before?.ownText ?? null)
          : null,
    digestChecked: isCopied ? kept.digestChecked : isEngines ? checked : null,
  };
  const pictures = picturesBeside(record, ladder.carried.inline, state.given.ocr !== null);
  const hasNewText = !isCopied && record.unread === null && pageHas(row) === "machine";
  const put = (tx: Transaction): void => putLines(tx, of, { page }, lines);
  const lands: readonly Lands[] = [
    {
      ...{ rows: 1, bytes: sizeOf(record) + sizeOf(lines), leads: units.length > 0 },
      ...{ page: { page, hasNewText, producers: record.producers }, put },
    },
    ...units.map((unit) => ({ unit, rows: 1, bytes: bytesIn(unit.text) })),
    ...some(pictures, (tx, these: readonly PictureRow[]) => {
      // One that stands already keeps what was read of it and asked.
      for (const picture of these) if (pictureNamed(state, of, picture.picture) === null) putPicture(tx, of, picture);
    }),
  ];
  const whole: PageWhole = { row, pictures, hasNewText };
  return lands.map((land) => ({ ...land, of: whole }));
}
/** Has a page stand as what of it has landed, in the same commit: with all of it, by its account; with less, as unread, so
 *  that no commit leaves one told as read whose text is there in part, wherever the reading stops. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
function putPageLanded(
  state: State,
  tx: Transaction,
  of: BodyOf,
  { row, pictures }: PageWhole,
  isWhole: boolean,
): void {
  const now = isWhole ? row : asLanded(state, of, row);
  const { record } = now;
  putPage(state, tx, of, now);
  const read = pictures.filter(({ picture }) => pictureNamed(state, of, picture)?.words != null);
  putPageUnread(tx, of, record.page, itemsOf(record, read.length));
}
/** A page's row with as much of its text as has landed. */
function asLanded(state: State, of: BodyOf, { record, ...row }: PageRow): PageRow {
  const units = [...unitsInRegion(state, of, `page:${record.page}`)];
  const text = units.map((unit) => unit.text).join("");
  return {
    ...row,
    units: units.length,
    words: units.reduce((sum, { words }) => sum + words, 0),
    record: landedInPart(record, text.length, glyphs(text)),
  };
}

// ---- a batch ----

/** The reading a document's text is of now, with its chain. */
export const standingNow = (
  state: State,
  document: string,
): { reading: C.ReadingId; chain: ReturnType<typeof chainOf> } | null => {
  const text = standingText(documentRow(state, document));
  return text && { reading: text.reading, chain: chainOf(state, document, text.reading) };
};
function putBatch(
  run: Run,
  tx: Transaction,
  piece: ReadingPiece,
  batches: readonly (readonly Lands[])[],
  n: number,
): void {
  const batch = batches[n] ?? [];
  const isFirst = n === 0;
  const isLast = n === batches.length - 1;
  const { state, ladder, row } = run;
  const { document } = row;
  const { input, body, reading } = ladder;
  const of: BodyOf = { document, body };
  const pages = batch.flatMap(({ page }) => page ?? []);
  const replaced = pages.reduce((sum, { page }) => sum + (pageRow(state, of, page)?.words ?? 0), 0);
  const isPages = input.lands === "pages";
  const gave = isPages ? pages.filter(({ hasNewText }) => hasNewText).map(({ page }) => page) : [];
  const before = gave.length > 0 ? standingNow(state, document) : null;
  clearPages(
    state,
    tx,
    of,
    pages.map(({ page }) => page),
  );
  if (input.lands === "first" && isFirst && ladder.landed < 0) {
    const stood = documentRow(state, document)?.body ?? null;
    standsNow(state, tx, document, { state: "reading", reading, body });
    // What stood until now goes, but for the body that is held for what an engine read (`furthest`).
    if (stood !== null && stood !== body && stood !== input.held?.body)
      owe(state, tx, { document, kind: "clearing", about: `body:${stood}` });
  }
  const isTaking = before !== null && before.reading !== reading;
  if (isTaking) {
    const words = readingRow(state, before.reading)?.words;
    if (words !== undefined) changeReading(state, tx, reading, { words });
    standsNow(state, tx, document, { state: "read", reading, body });
  }
  // Until a page read again gives text, what lands is of the reading that stands.
  const under = isPages ? (documentRow(state, document)?.reading ?? reading) : reading;
  landAll(state, tx, { ...of, reading: under }, batch);
  const goesOn = batches[n + 1]?.[0]?.of;
  const landed = [...new Set(batch.flatMap((one) => one.of ?? []))];
  for (const page of landed) putPageLanded(state, tx, of, page, page !== goesOn);
  if (under === reading && (isFirst || before !== null)) putChain(state, tx, document, reading, piece.chain);
  if (under === reading) {
    const words = batch.reduce((sum, one) => sum + ("unit" in one ? one.unit.words : 0), 0);
    const read = (readingRow(state, reading)?.words.read ?? 0) + words - replaced;
    changeReading(state, tx, reading, { counts: piece.counters, words: { read, total: null } });
  }
  if (!isPages) return;
  putReadSince(state, tx, of, gave);
  if (under === reading) saysSoFar(run, tx, pages, isTaking ? before.reading : null);
  judgeComplete(state, tx, document);
  // A page is done with the last of it: while it lands it is still asked for, whatever becomes of the state meanwhile.
  const done = new Map(isLast ? piece.kept.map((page) => [page, false]) : []);
  for (const page of landed) if (page !== goesOn) done.set(page.row.record.page, page.hasNewText);
  for (const item of requestItems(state, document)) {
    const hasText = item.page === null || item.gave !== null ? undefined : done.get(item.page);
    if (hasText !== undefined) itemDone(tx, document, item.at, hasText);
  }
  if (before === null) return;
  state.listener?.(tx, {
    document,
    capture: row.capture,
    before,
    now: { reading, chain: piece.chain },
    pages: gave,
    pictures: [],
  });
}
/** Of pages read into the body that stands, the reading is the document's from the first of them on, and neither its request
 *  nor its state leaves a copy: so all that is known of it by then stands on it at each landing, as though it ended there.
 *  Its end writes the same anew, with its provenance. `before`: the reading whose place it takes in this landing. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
function saysSoFar(
  { state, ladder, row, request }: Run,
  tx: Transaction,
  pages: readonly LandsPage[],
  before: C.ReadingId | null,
): void {
  const { document } = row;
  const { reading } = ladder;
  const held = readingLong(state, document, before ?? reading, "producers") ?? [];
  const producers = new Map([...held, ...pages.flatMap((one) => one.producers)].map((one) => [asJson(one), one]));
  putReadingLong(state, tx, document, reading, "producers", [...producers.values()]);
  const tiers = [
    readingRow(state, before ?? reading)?.tier,
    ...pages.flatMap((one) => one.producers.map((by) => by.tier)),
  ];
  const tier = Math.max(...tiers.map((one) => one ?? 0));
  const asked = request?.asked ?? null;
  changeReading(state, tx, reading, { ended: state.instant(), tier: tier === 0 ? null : (tier as Tier), asked });
  if (before === null) return;
  const earlier = readingLong(state, document, before, "provenance") as ReadingProvenance | null;
  putReadingLong(state, tx, document, reading, "compared", compareProvenance(earlier, null));
}
/** Runs of units land together, and all else in its place among them. */
function landAll(
  state: State,
  tx: Transaction,
  into: BodyOf & { readonly reading: C.ReadingId },
  batch: readonly Lands[],
): void {
  let units: NewUnit[] = [];
  const flush = (): void => {
    landUnits(state, tx, into, units);
    units = [];
  };
  for (const one of batch) {
    if ("unit" in one) {
      units.push(one.unit);
      continue;
    }
    flush();
    one.put(tx);
  }
  flush();
}
