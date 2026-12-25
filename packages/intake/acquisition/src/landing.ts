// What a piece of a reading becomes in the rows: its units, its pages with their lines, the pictures that stand beside
// its text, and what the document holds beside it. Every function joins the transaction of the piece, so that a piece
// lands whole or not at all, and one landed twice is one.
import { type StructurePiece, type Unit, type Unread, unitKinds } from "@civicsmith/found-formats";
import type { Note, PdfLink } from "@civicsmith/found-formats-pdf";
import type { DocumentFacts, Extent, ImageExtent, Rect } from "@civicsmith/found-passages";
import {
  type OcrLine,
  type PageProducer,
  type PageRecord,
  picturePages,
  type ReadingPiece,
  unreadStands,
} from "@civicsmith/found-reading";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { BesideItem, ReadingId, ReadKind, UnitIndexed, UnitNumber } from "../contract.ts";
import { asText, keyOf, placeFrom } from "./places.ts";
import type { LeftUnread } from "./rows.ts";
import { type AcquisitionState, runIn } from "./state.ts";
import { BESIDE, DOCUMENT, NAMED, PAGE, PICTURE, UNIT } from "./tables.ts";
import { BATCH_UNITS, bit, json, jsonOrNull, written, writtenOrNull } from "./values.ts";

/** How many units' places one page has in the document's order, so that its runs and pictures follow it. */
const PAGE_STEP = 1024;
/** Where a picture stands that the file ties to no one place: after everything else. */
const NOWHERE = 2 ** 40;

/** Whether a page is a picture by its marks, with a page number at most: only how much text it has counts, which its
 *  record says, and not which. */
const isPictureByMarks = ({ page, glyphs, marks }: PageRecord): boolean =>
  picturePages([{ page, text: "x".repeat(glyphs), undetermined: marks }]).length === 1;

/** Whether a page is owed a reading of the whole document, and not of its picture alone: the PDF worker failed on it, or
 *  the file was not given for it, or for the rest of its own text. */
export const isOwedWhole = (record: PageRecord): boolean =>
  record.unread === "pdf-worker-failed" ||
  (record.unread === "file-unavailable" && !isMachine(record.producers) && !isPictureByMarks(record));

/** Whether text of a page's own stands, so that a picture on it is one beside text. */
export const hasOwnText = (record: PageRecord): boolean =>
  record.unread === null || (isOwedWhole(record) && record.glyphs > 0);

export const isMachine = (producers: readonly PageProducer[]): boolean =>
  producers.some(({ tier }) => tier === 3 || tier === 4);

// ---- units ----

/** One unit as it is kept. */
interface Kept {
  readonly unit: UnitNumber;
  readonly kind: ReadKind;
  readonly says: "document" | "envelope";
  readonly place: Extent;
  readonly text: string;
  readonly ord: number;
  readonly sub: number;
  readonly of: Partial<Unit>;
  readonly page: number | null;
  readonly picture: string | null;
  readonly anchor: Extent | null;
  readonly producers: readonly PageProducer[] | null;
  readonly machine: boolean;
}

const indexed = (one: Kept): UnitIndexed => ({
  unit: one.unit,
  kind: one.kind,
  says: one.says,
  place: one.place,
  text: one.text,
  lead: one.of.lead ?? "",
  ...(one.of.numbers === undefined ? {} : { numbers: one.of.numbers }),
  hidden: one.of.hidden ?? false,
  machineRead: one.machine,
});

/** A unit's row as the index is given it. */
export const indexedOf = (row: Row): UnitIndexed => ({
  unit: Number(row.unit) as UnitNumber,
  kind: String(row.kind) as ReadKind,
  says: row.says as UnitIndexed["says"],
  place: placeFrom(row.place),
  text: String(row.text),
  lead: String(row.lead),
  ...(row.numbers === null ? {} : { numbers: json<NonNullable<UnitIndexed["numbers"]>>(row.numbers) }),
  hidden: Number(row.hidden) === 1,
  machineRead: Number(row.machine) === 1,
});

/** Gives the next numbers of a document's units: none is given twice. */
function numbered(tx: Transaction, document: string, count: number): number {
  const [row] = runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET next_unit = next_unit + ${count} WHERE document = ${document} RETURNING next_unit`,
  );
  return Number(row?.next_unit) - count;
}

const inBatches = <T>(list: readonly T[], most: number): readonly (readonly T[])[] =>
  Array.from({ length: Math.ceil(list.length / most) }, (_, n) => list.slice(n * most, (n + 1) * most));

/** Keeps units under a reading and gives them to the index in the same write. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
function keep(
  state: AcquisitionState,
  tx: Transaction,
  document: Id<string>,
  reading: ReadingId,
  units: readonly Kept[],
) {
  for (const one of units) {
    const { of } = one;
    runIn(
      tx,
      sql`INSERT INTO ${UNIT} (document, unit, reading, ord, sub, kind, says, place, text, lead, numbers, hidden, level, cell, anchor, line_rows, page, picture, producers, machine) VALUES (${document}, ${one.unit}, ${reading}, ${one.ord}, ${one.sub}, ${one.kind}, ${one.says}, ${written(one.place)}, ${one.text}, ${of.lead ?? ""}, ${writtenOrNull(of.numbers)}, ${bit(of.hidden ?? false)}, ${of.level ?? null}, ${writtenOrNull(of.cell)}, ${writtenOrNull(one.anchor)}, ${writtenOrNull(of.lineRows)}, ${one.page}, ${one.picture}, ${writtenOrNull(one.producers)}, ${bit(one.machine)})`,
    );
  }
  const { index } = state.following();
  for (const batch of inBatches(units, BATCH_UNITS)) index.take(tx, document, reading, batch.map(indexed));
}

/** Removes units, from the index too. */
function drop(state: AcquisitionState, tx: Transaction, document: Id<string>, numbers: readonly UnitNumber[]): void {
  for (const batch of inBatches(numbers, BATCH_UNITS)) {
    state.slots.index?.drop(tx, document, batch);
    runIn(
      tx,
      sql`DELETE FROM ${UNIT} WHERE document = ${document} AND unit IN (SELECT value FROM json_each(${written(batch)}))`,
    );
  }
}

const numbersOf = (rows: readonly Row[]): readonly UnitNumber[] => rows.map((row) => Number(row.unit) as UnitNumber);

/** Removes all a reading holds but its own row: its units, pages, pictures and what stands beside its text. */
export function clearReading(state: AcquisitionState, tx: Transaction, document: Id<string>, reading: string): void {
  drop(state, tx, document, numbersOf(runIn(tx, sql`SELECT unit FROM ${UNIT} WHERE reading = ${reading}`)));
  for (const table of [PAGE, PICTURE, BESIDE]) runIn(tx, sql`DELETE FROM ${table} WHERE reading = ${reading}`);
}

// ---- pictures ----

/** The rectangles of the pictures that stand beside a page's text, as its marks or its regions name them; none of a
 *  page that is itself a picture. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function picturesBeside(record: PageRecord): readonly Rect[] {
  if (record.unreadPictures === 0) return [];
  const marked = record.marks.flatMap(({ reason, rect }) =>
    reason === "image-unread" && rect !== undefined ? [rect] : [],
  );
  return marked.length > 0 ? marked : (record.pictures ?? []);
}

const painted = (page: number, rect: Rect): ImageExtent =>
  asText({ kind: "image", ref: `page ${page + 1}, image`, page, rect, space: "user" });

function keepPicture(
  tx: Transaction,
  document: string,
  reading: string,
  one: {
    readonly place: ImageExtent;
    readonly ord: number;
    readonly sub: number;
    readonly page: number | null;
    readonly at: Extent | null;
    readonly notReadable: boolean;
  },
): void {
  // Several at one place are not told apart, so none of them can be asked for.
  runIn(
    tx,
    sql`INSERT INTO ${PICTURE} (reading, picture, document, ord, sub, page, place, at, not_readable) VALUES (${reading}, ${keyOf(one.place)}, ${document}, ${one.ord}, ${one.sub}, ${one.page}, ${written(one.place)}, ${writtenOrNull(one.at)}, ${bit(one.notReadable)}) ON CONFLICT (reading, picture) DO UPDATE SET not_readable = 1`,
  );
}

const DECODED = new Set(["image/png", "image/jpeg"]);

/** Notes the pictures an office file's container holds. */
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
function keepMembers(
  tx: Transaction,
  document: string,
  reading: string,
  images: StructurePiece["lists"]["images"],
): void {
  for (const image of images ?? []) {
    const [row] = runIn(tx, sql`SELECT COUNT(*) AS n FROM ${PICTURE} WHERE reading = ${reading}`);
    const place = asText({ kind: "image", ref: image.ref, part: image.part });
    // One picture shown twice is one member, and is read once.
    const held = runIn(tx, sql`SELECT 1 AS n FROM ${PICTURE} WHERE reading = ${reading} AND picture = ${keyOf(place)}`);
    if (held.length > 0) continue;
    const sub = Number(row?.n) + 1;
    keepPicture(tx, document, reading, {
      place,
      ord: NOWHERE,
      sub,
      page: null,
      at: null,
      notReadable: !DECODED.has(image.mime),
    });
  }
}

/** Gives the words an engine read in a picture as a unit at the picture's place, in the place of those read before. */
export function keepWords(
  state: AcquisitionState,
  tx: Transaction,
  row: Row,
  text: string,
  producer: PageProducer,
  before: UnitNumber | null,
): UnitNumber {
  const document = String(row.document) as Id<string>;
  const reading = String(row.reading) as ReadingId;
  if (before !== null) drop(state, tx, document, [before]);
  const unit = numbered(tx, document, 1) as UnitNumber;
  const anchor = jsonOrNull<Extent>(row.at);
  keep(state, tx, document, reading, [
    {
      unit,
      kind: "picture-words",
      says: "document",
      place: placeFrom(row.place),
      text,
      ord: Number(row.ord),
      sub: Number(row.sub),
      of: {},
      page: null,
      picture: String(row.picture),
      anchor,
      producers: [producer],
      machine: true,
    },
  ]);
  return unit;
}

// ---- beside the text ----

/** How many things one row of what stands beside a text holds. */
const PACK = 64;

export function keepBeside(
  tx: Transaction,
  document: string,
  reading: string,
  what: string,
  items: readonly object[],
): void {
  if (items.length === 0) return;
  const [row] = runIn(tx, sql`SELECT MAX(n) AS n FROM ${BESIDE} WHERE reading = ${reading} AND what = ${what}`);
  let n = row?.n === null || row?.n === undefined ? 0 : Number(row.n) + 1;
  for (const pack of inBatches(items, PACK))
    runIn(
      tx,
      sql`INSERT INTO ${BESIDE} (reading, what, n, document, items) VALUES (${reading}, ${what}, ${n++}, ${document}, ${written(pack)})`,
    );
}

const plainly = (place: Extent | null): AsData<Extent> | null => place as AsData<Extent> | null;

/** What a document holds beside its text, as this package tells it. */
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
function besideOf({
  lists,
}: Pick<StructurePiece, "lists">): readonly (readonly [BesideItem["of"], readonly BesideItem[]])[] {
  return [
    ["table", (lists.tables ?? []).map(({ place, rows, columns }) => ({ of: "table", place, rows, columns }))],
    [
      "image",
      (lists.images ?? []).map(({ ref, part }) => ({
        of: "image",
        place: { kind: "image", ref, part },
        digest: part as string as Sha256Hex,
      })),
    ],
    ["name", lists.named.map(({ name, place }) => ({ of: "name", name, place }))],
    [
      "link",
      (lists.links ?? []).map((link): BesideItem => {
        const made = { of: "link", from: plainly(link.from), partition: link.partition } as const;
        switch (link.partition) {
          case "anchor":
            return { ...made, target: link.name, to: plainly(link.to), why: null };
          case "intra":
            return { ...made, target: link.name, to: null, why: null };
          case "undetermined":
            return { ...made, target: link.target, to: null, why: link.why };
          default:
            return { ...made, target: link.url, to: null, why: null };
        }
      }),
    ],
    [
      "envelope",
      lists.envelope.flatMap((one): BesideItem[] => {
        // What a workbook hides is listed once its text is read, with the places it takes (`hidden.ts`).
        if (one.item === "hidden-part") return [];
        return [
          {
            of: "envelope",
            item: one.item,
            change: one.item === "tracked-change" ? one.change : null,
            place: plainly(one.place),
            at: plainly(one.at),
            author: one.author,
            date: one.date,
            text: one.text,
          },
        ];
      }),
    ],
    [
      "active",
      // canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
      (lists.active ?? []).map((one) => ({
        of: "active",
        kind: one.kind,
        part: "part" in one ? one.part : null,
        unread: one.kind === "unread",
      })),
    ],
  ];
}

const linkOf = (link: PdfLink): BesideItem => {
  const { source } = link;
  const from: Extent | null =
    source === null
      ? null
      : {
          kind: "pdf-page",
          ref: `page ${source.page + 1}`,
          page: source.page,
          ...(source.rect === null ? {} : { rect: source.rect, space: "user" as const }),
        };
  const made = { of: "link", from: plainly(from), partition: link.partition } as const;
  switch (link.partition) {
    case "anchor":
      return {
        ...made,
        target: link.target.dest,
        to: plainly({ kind: "pdf-page", ref: `page ${link.target.page + 1}`, page: link.target.page }),
        why: null,
      };
    case "intra":
      return { ...made, target: link.target.name, to: null, why: null };
    case "undetermined":
      return { ...made, target: link.target.dest ?? link.target.name ?? null, to: null, why: link.target.why };
    default:
      return { ...made, target: link.target.url, to: null, why: null };
  }
};

// ---- a piece ----

/** What comes with a piece beside what the ladder gives: the links of the pages read, and whether the file an engine's
 *  page was cut from was held to its digest. */
export interface WithPiece {
  readonly links: readonly PdfLink[];
  readonly digestChecked: boolean | null;
}

/** The pictures a page shows, as what stands beside its text. */
const imagesOn = ({ page, pictures }: PageRecord): readonly BesideItem[] =>
  (pictures ?? []).map((rect) => ({
    of: "image",
    place: { kind: "image", ref: `page ${page + 1}, image`, page, rect, space: "user" },
    digest: null,
  }));

/** Copies pages of the reading held to one made beside it: those an engine or a model read, whose text stands under the
 *  chain it was read by. Their units are new ones, since those of the reading held are searched until it gives way. */
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
export function copyPages(
  state: AcquisitionState,
  tx: Transaction,
  document: Id<string>,
  from: string,
  to: ReadingId,
  pages: readonly number[],
): void {
  const list = written(pages);
  runIn(
    tx,
    sql`INSERT OR IGNORE INTO ${PAGE} (reading, page, document, record, digest_checked, lines) SELECT ${to}, page, document, record, digest_checked, lines FROM ${PAGE} WHERE reading = ${from} AND page IN (SELECT value FROM json_each(${list}))`,
  );
  const rows = runIn(
    tx,
    sql`SELECT * FROM ${UNIT} WHERE reading = ${from} AND picture IS NULL AND page IN (SELECT value FROM json_each(${list})) ORDER BY ord, sub`,
  );
  const first = numbered(tx, document, rows.length);
  keep(
    state,
    tx,
    document,
    to,
    rows.map((row, n): Kept => {
      const { unit: _, ...as } = indexedOf(row);
      return {
        ...as,
        unit: (first + n) as UnitNumber,
        ord: Number(row.ord),
        sub: Number(row.sub),
        of: { ...as, lineRows: null, level: null, cell: null } as Kept["of"],
        page: Number(row.page),
        picture: null,
        anchor: null,
        producers: jsonOrNull(row.producers),
        machine: as.machineRead,
      };
    }),
  );
  for (const { record } of runIn(
    tx,
    sql`SELECT record FROM ${PAGE} WHERE reading = ${to} AND page IN (SELECT value FROM json_each(${list}))`,
  ))
    keepBeside(tx, document, to, "image", imagesOn(json<PageRecord>(record)));
}

/** The lines of a page an engine read, as its row keeps them. */
const linesOn = (lines: readonly OcrLine[], page: number): string | null => {
  const own = lines.filter(({ source }) => source.page === page);
  return own.length === 0 ? null : written(own);
};

/** Lands a piece under a reading: what a page held under it before gives way to what is now read of it. */
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
export function landPiece(
  state: AcquisitionState,
  tx: Transaction,
  document: Id<string>,
  reading: ReadingId,
  piece: ReadingPiece,
  { links, digestChecked }: WithPiece,
): void {
  const records = new Map(piece.pages.map((record) => [record.page, record]));
  if (records.size > 0) {
    const gone = runIn(
      tx,
      sql`SELECT unit FROM ${UNIT} WHERE reading = ${reading} AND picture IS NULL AND page IN (SELECT value FROM json_each(${written([...records.keys()])}))`,
    );
    drop(state, tx, document, numbersOf(gone));
  }
  const first = numbered(tx, document, piece.units.length);
  const [last] = runIn(tx, sql`SELECT MAX(ord) AS ord FROM ${UNIT} WHERE reading = ${reading} AND ord < ${NOWHERE}`);
  let ord = last?.ord === null || last?.ord === undefined ? 0 : Number(last.ord) + 1;
  const runs = new Map<number, number>();
  keep(
    state,
    tx,
    document,
    reading,
    piece.units.map((unit, n): Kept => {
      const record = records.get(unit.seq);
      const run = runs.get(unit.seq) ?? 0;
      runs.set(unit.seq, run + 1);
      return {
        unit: (first + n) as UnitNumber,
        kind: unit.kind,
        says: unitKinds[unit.kind].says,
        place: unit.place,
        text: unit.text,
        ord: record === undefined ? ord++ : unit.seq * PAGE_STEP + Math.min(run, PAGE_STEP - 2),
        sub: 0,
        of: unit,
        page: record === undefined ? null : unit.seq,
        picture: null,
        anchor: unit.anchor,
        producers: record?.producers ?? null,
        machine: record !== undefined && isMachine(record.producers),
      };
    }),
  );
  for (const record of piece.pages) {
    const { page } = record;
    // A page landed unread and then read is one page: what stands on it was noted the first time.
    const isKnown =
      runIn(tx, sql`SELECT 1 AS held FROM ${PAGE} WHERE reading = ${reading} AND page = ${page}`).length > 0;
    const checked = isMachine(record.producers) && digestChecked !== null ? bit(digestChecked) : null;
    runIn(
      tx,
      sql`INSERT INTO ${PAGE} (reading, page, document, record, digest_checked, lines) VALUES (${reading}, ${page}, ${document}, ${written(record)}, ${checked}, ${linesOn(piece.lines, page)}) ON CONFLICT (reading, page) DO UPDATE SET record = excluded.record, digest_checked = excluded.digest_checked, lines = excluded.lines`,
    );
    if (!isKnown) keepBeside(tx, document, reading, "image", imagesOn(record));
    // Its pictures were noted as the page was first read, and may have been read since.
    const known = runIn(
      tx,
      sql`SELECT 1 AS held FROM ${PICTURE} WHERE reading = ${reading} AND page = ${page} LIMIT 1`,
    );
    if (known.length > 0) continue;
    for (const [n, rect] of picturesBeside(record).entries())
      keepPicture(tx, document, reading, {
        place: painted(page, rect),
        ord: page * PAGE_STEP + PAGE_STEP - 1,
        sub: n + 1,
        page,
        at: { kind: "pdf-page", ref: `page ${page + 1}`, page },
        notReadable: false,
      });
  }
  keepBeside(tx, document, reading, "link", links.map(linkOf));
  keepBeside(tx, document, reading, "unread", piece.unread);
  noteLosses(tx, document, reading, [...(piece.first?.notes ?? []), ...piece.notes]);
  const { structure } = piece;
  if (structure?.ok) {
    for (const [what, items] of besideOf(structure)) keepBeside(tx, document, reading, what, items);
    keepBeside(tx, document, reading, UNREAD_BESIDE, structure.lists.unread);
    keepMembers(tx, document, reading, structure.lists.images);
  }
}

// ---- what was not read ----

/** What a document's structure states unread, until the reading ends: most of it is stated with the units too. */
const UNREAD_BESIDE = "unread_beside";

const statedUnread = (tx: Transaction, reading: string, what: string): readonly Unread[] =>
  runIn(tx, sql`SELECT items FROM ${BESIDE} WHERE reading = ${reading} AND what = ${what} ORDER BY n`).flatMap(
    ({ items }) => json<readonly Unread[]>(items),
  );

const OVER: ReadonlySet<Note["code"]> = new Set(["over-bound", "stream-over-bound"]);

/** The notes of a PDF's reader by which text may be missing, as what any reader states: a part unread, nobody knows
 *  where, with `over-limit` where a limit was the cause. Pages it declares and nobody found are one, with their count,
 *  and that the file is damaged is no other beside them. */
// canon:8ghvb1 — Undetermined is a first-class answer
function lossesIn(notes: readonly Note[]): readonly Unread[] {
  const isMissing = notes.some(({ code }) => code === "pages-missing");
  return notes
    .filter(({ code, textLost }) => textLost && !(isMissing && code === "structure-reconstructed"))
    .map((note) => ({
      code: "part-unreadable",
      textLost: true,
      // It may be of any page, those whose text is given too.
      apart: false,
      misses: ["images", "links", "active"],
      part: null,
      at: null,
      detail: OVER.has(note.code) ? "over-limit" : null,
      count: note.code === "pages-missing" ? note.missing : null,
    }));
}

/** Keeps such losses, each once however many notes and ranges of pages tell of it. */
function noteLosses(tx: Transaction, document: string, reading: string, notes: readonly Note[]): void {
  const losses = new Map(lossesIn(notes).map((one) => [written(one), one]));
  if (losses.size === 0) return;
  for (const one of statedUnread(tx, reading, "unread")) losses.delete(written(one));
  keepBeside(tx, document, reading, "unread", [...losses.values()]);
}

/** Sets what the structure stated unread beside what the units did, each thing once. */
export function joinUnread(tx: Transaction, document: string, reading: string): void {
  const known = new Set(statedUnread(tx, reading, "unread").map((one) => written(one)));
  const more = statedUnread(tx, reading, UNREAD_BESIDE).filter((one) => !known.has(written(one)));
  keepBeside(tx, document, reading, "unread", more);
  runIn(tx, sql`DELETE FROM ${BESIDE} WHERE reading = ${reading} AND what = ${UNREAD_BESIDE}`);
}

/** What a reading that has ended left unread, from its pages, its pictures and what its readers stated. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function leftUnread(tx: Transaction, reading: string, rest: boolean): LeftUnread {
  const pictures = runIn(tx, sql`SELECT page, unit FROM ${PICTURE} WHERE reading = ${reading}`);
  const unreadOn = new Map<number, number>();
  let members = 0;
  let membersUnread = 0;
  for (const { page, unit } of pictures) {
    if (page === null) {
      members++;
      if (unit === null) membersUnread++;
    } else unreadOn.set(Number(page), (unreadOn.get(Number(page)) ?? 0) + (unit === null ? 1 : 0));
  }
  let [owed, owedPdf, owedWhole, lost, unreadPictures, untold] = [0, 0, 0, 0, 0, 0];
  let overLimit = false;
  for (const { record: held } of runIn(tx, sql`SELECT record FROM ${PAGE} WHERE reading = ${reading}`)) {
    const record = json<PageRecord>(held);
    if (record.noPdfWorker === true) {
      owed++;
      owedPdf++;
    } else if (record.unread !== null) {
      if (unreadStands[record.unread] === "owed") owed++;
      else lost++;
      if (isOwedWhole(record)) owedWhole++;
    }
    if (hasOwnText(record)) {
      unreadPictures += unreadOn.get(record.page) ?? record.unreadPictures;
      if (isUnlisted(record)) untold++;
    }
    if (record.unread === null && (record.partlyLegible || isUndecodedPage(record))) lost++;
    overLimit ||=
      record.unread === "page-over-bound" || record.marks.some(({ reason }) => reason === "page-over-bound");
  }
  for (const { items } of runIn(tx, sql`SELECT items FROM ${BESIDE} WHERE reading = ${reading} AND what = 'unread'`))
    for (const one of json<readonly Unread[]>(items)) {
      // Whether text may be missing is its reader's to say, and one code may be said either way.
      if (!one.textLost) continue;
      if (one.code === "picture-unread") {
        // Which member a place shows is not told, so the places are read once every member is.
        if (members === 0 || membersUnread > 0) unreadPictures += one.count ?? 1;
      } else lost++;
      overLimit ||= /over|limit/.test(one.code) || /over|limit/.test(String(one.detail ?? ""));
    }
  const [held] = runIn(tx, sql`SELECT 1 AS held FROM ${UNIT} WHERE reading = ${reading} LIMIT 1`);
  const other = owed + lost + (rest ? 1 : 0);
  const shown = unreadPictures + untold;
  const complete = other + shown > 0 ? "partial" : held === undefined ? "none" : "whole";
  return {
    complete,
    pictures: shown,
    onlyPictures: shown > 0 && other === 0,
    overLimit,
    owed,
    owedPdf,
    owedWhole,
    rest,
  };
}

export const isUnlisted = ({ marks }: PageRecord): boolean =>
  marks.some(({ reason }) => reason === "images-undetermined");

const UNDECODED_IS_NOT = new Set([
  "word-gap-undetermined",
  "image-unread",
  "images-undetermined",
  "image-content-unread",
  "image-content-undetermined",
  "no-text-layer",
]);
/** Whether some of a page's characters are there and were not decoded. */
export const isUndecodedPage = ({ marks }: PageRecord): boolean =>
  marks.some(({ reason }) => !UNDECODED_IS_NOT.has(reason));

/** A document's facts with the pictures its pages show. */
export function withImages(tx: Transaction, reading: string, facts: Omit<DocumentFacts, "pageImages">): DocumentFacts {
  const images = new Map<number, readonly Rect[]>();
  for (const { record: held } of runIn(tx, sql`SELECT record FROM ${PAGE} WHERE reading = ${reading}`)) {
    const { page, pictures } = json<PageRecord>(held);
    if (pictures !== null) images.set(page, pictures);
  }
  return { ...facts, pageImages: images.size === 0 ? null : images };
}

/** Moves all a reading holds but its own row under another, which has taken its place. */
export function moveTo(tx: Transaction, from: string, to: string): void {
  for (const table of [UNIT, PAGE, PICTURE, BESIDE])
    runIn(tx, sql`UPDATE ${table} SET reading = ${to} WHERE reading = ${from}`);
  runIn(tx, sql`UPDATE ${NAMED} SET source = ${to} WHERE source = ${from}`);
}
