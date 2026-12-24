// What a body holds beside its units: its pages, what was not read, the lines an engine read, what the file holds beside
// its text, and what is known of the document as a whole.
import type { Dialect, DocumentProperties, DocumentTotals, TextEncodingRead, Unread } from "@civicsmith/found-formats";
import type { Note } from "@civicsmith/found-formats-pdf";
import type { Extent } from "@civicsmith/found-passages";
import type { OcrLine, PageRecord } from "@civicsmith/found-reading";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { documentRow, writeComplete } from "./documents.ts";
import { type PictureRow, pictureNamed, putPicture } from "./pictures.ts";
import { covers, regionOf } from "./regions.ts";
import {
  asFlag,
  asJson,
  dropLong,
  flagIn,
  heldJson,
  jsonHeld,
  longJson,
  orNull,
  putLongJson,
  runIn,
  type State,
  textIn,
} from "./state.ts";
import { BESIDE, CONTENT, LINE, LONG, NAME, PAGE, PICTURE, UNIT, UNREAD } from "./tables.ts";
import { type BodyOf, dropUnits, FIRST_SEQ, LAST_SEQ, readByMachine } from "./units.ts";

// ---- the document as a whole ----

/** What a body's reading told of the document whole. The first piece gives its title, pages and head, and the end what
 *  only the end tells, in place of the head's encoding and dialect; `lookedFor` names the kinds of thing beside the
 *  text that were looked for and listed; `encrypted` that no program but the PDF worker reads any of its pages;
 *  `holdsPictures`, of an office file, that every picture its text shows is one it holds, and so among those landed. */
export type About = {
  readonly title: string | null;
  readonly pages: number | null;
  readonly encoding: AsData<TextEncodingRead> | null;
  readonly dialect: AsData<Dialect> | null;
  readonly totals: Pick<DocumentTotals, "paragraphs" | "rows" | "setAside"> | null;
  readonly properties: AsData<DocumentProperties> | null;
  readonly lookedFor: readonly C.BesideItem["of"][];
  readonly encrypted: boolean;
  readonly holdsPictures: boolean;
};
const NOTHING_TOLD: About = {
  title: null,
  pages: null,
  encoding: null,
  dialect: null,
  totals: null,
  properties: null,
  lookedFor: [],
  encrypted: false,
  holdsPictures: false,
};
export const aboutOf = (state: State, { document, body }: BodyOf): About =>
  longJson<About>(state, LONG, document, `body:${body}`, "about") ?? NOTHING_TOLD;
/** Changes the fields given, and leaves the others. */
export const putAbout = (state: State, tx: Transaction, of: BodyOf, to: Partial<About>): void =>
  putLongJson(state, tx, LONG, { ...of, owner: `body:${of.body}` }, "about", { ...aboutOf(state, of), ...to });

// ---- pages ----

/** A page as it is held: its record, whole; the units and words stored for it, those of a picture beside its text left
 *  out; the number it shows where it shows no more; and whether the file an engine's page was cut from was held to its
 *  digest, `null` for a page no engine read. */
export type PageRow = {
  readonly record: PageRecord;
  readonly units: number;
  readonly words: number;
  readonly ownText: string | null;
  readonly digestChecked: boolean | null;
};
const pageIn = (state: State, row: Row): PageRow => ({
  record: jsonHeld<PageRecord>(state, LONG, row.record, String(row.document), `page:${row.body}:${row.page}`, "record"),
  units: Number(row.units),
  words: Number(row.words),
  ownText: textIn(row.own_text),
  digestChecked: orNull(row.digest_checked, flagIn),
});
/** What text a page has: its own, a machine's, or none. One that shows only its page number beside a picture nobody read
 *  has none, and one whose picture was read has a machine's. Whether a page is a picture to be read, `found/reading`
 *  judges as a reading begins. */
export function pageHas({ record }: PageRow): "own" | "machine" | "none" {
  if (record.unread !== null || record.glyphs === 0) return "none";
  return readByMachine(record.producers) ? "machine" : "own";
}
export const pagesAfter = (state: State, { document, body }: BodyOf, after: number, most: number): readonly PageRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${PAGE} WHERE document = ${document} AND body = ${body} AND page > ${after} ORDER BY page LIMIT ${most}`,
    )
    .map((row) => pageIn(state, row));
export function pageRow(state: State, { document, body }: BodyOf, page: number): PageRow | null {
  const row = state.row(sql`SELECT * FROM ${PAGE} WHERE document = ${document} AND body = ${body} AND page = ${page}`);
  return row === null ? null : pageIn(state, row);
}
/** Writes a page's row, in place of the one before. */
export function putPage(state: State, tx: Transaction, { document, body }: BodyOf, one: PageRow): void {
  const { page } = one.record;
  const owned = { document, body, owner: `page:${body}:${page}` };
  const record = heldJson(state, tx, LONG, owned, "record", one.record as unknown as JsonValue);
  const checked = one.digestChecked === null ? null : asFlag(one.digestChecked);
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${PAGE} (document, body, page, record, units, words, own_text, digest_checked) VALUES (${document}, ${body}, ${page}, ${record}, ${one.units}, ${one.words}, ${one.ownText}, ${checked})`,
  );
}
/** Clears pages of a body for what is to land in their place, in the same commit: their units, their lines, what was
 *  said unread of them and their rows. What was read of a picture beside a page's text stands. */
export function clearPages(state: State, tx: Transaction, of: BodyOf, pages: readonly number[]): void {
  const { document, body } = of;
  for (const page of pages) {
    const units = state.rows(
      sql`SELECT unit FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND page = ${page} AND beside = 0`,
    );
    dropUnits(
      state,
      tx,
      document,
      units.map(({ unit }) => Number(unit) as C.UnitNumber),
    );
    runIn(
      tx,
      sql`DELETE FROM ${LINE} WHERE document = ${document} AND body = ${body} AND page = ${page} AND picture IS NULL`,
    );
    runIn(tx, sql`DELETE FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND page = ${page}`);
    runIn(tx, sql`DELETE FROM ${PAGE} WHERE document = ${document} AND body = ${body} AND page = ${page}`);
    dropLong(tx, LONG, document, `page:${body}:${page}`);
  }
}

// ---- what was not read ----

/** What a reader states of a document whose text it read whole: words among the others that no page shows or that may be
 *  deleted ones, or numbers, names, signs or an order that could not be read beside them. Every other code means text missing,
 *  but for two that do so only of some documents. */
const LOSES_NO_TEXT: ReadonlySet<Unread["code"]> = new Set([
  "deleted-words-untold",
  "furniture-kept",
  "hidden-words-kept",
  "hidden-words-untold",
  "list-numbers-unread",
  "properties-unread",
  "slide-order-unread",
  "symbols-unread",
] as const);
function textLost({ code, detail }: Unread, isWeb: boolean): boolean {
  // A web page's tag is read as far as the limit; any other document's is read as no markup.
  if (code === "tag-over-limit") return !isWeb;
  // Links past what is held at once are links alone; a list of them that couldn't be read names parts with text too.
  if (code === "links-unread") return detail !== null;
  return !LOSES_NO_TEXT.has(code);
}
/** A part its reader could not read, as an item. `isWeb`: of a web page. */
export const partItem = (one: Unread, isWeb: boolean): C.UnreadItem => ({
  of: "part",
  ...one,
  textLost: textLost(one, isWeb),
});

/** The notes of a PDF's reader that say text may be lost, no page's account saying where. */
const LOSES_TEXT: ReadonlySet<string> = new Set<Note["code"]>([
  "structure-reconstructed",
  "pages-missing",
  "objstm-undecodable",
  "over-bound",
  "stream-over-bound",
]);
export const lostAnywhere = (code: string): boolean => LOSES_TEXT.has(code);

/** An item of what was not read, with where it stands in the document (`seqOf`), and whether what is missing is over a
 *  limit of its reader's, which the item itself does not say. */
export type UnreadRow = {
  readonly n: number;
  readonly seq: number;
  readonly item: C.UnreadItem;
  readonly overLimit: boolean;
};
export const unreadAfter = (
  state: State,
  { document, body }: BodyOf,
  after: readonly [seq: number, n: number] | null,
  most: number,
): readonly UnreadRow[] => {
  const [seq, n] = after ?? [-1, 0];
  return state
    .rows(
      sql`SELECT * FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND (seq, n) > (${seq}, ${n}) ORDER BY seq, n LIMIT ${most}`,
    )
    .map((row) => ({
      n: Number(row.n),
      seq: Number(row.seq),
      item: JSON.parse(String(row.item)) as C.UnreadItem,
      overLimit: flagIn(row.over_limit),
    }));
};
/** Whether a part of a body's document is said to be unread for a reason. */
export const isUnreadFor = (state: State, { document, body }: BodyOf, code: Unread["code"]): boolean =>
  state.row(
    sql`SELECT 1 FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND json_extract(item, '$.code') = ${code} LIMIT 1`,
  ) !== null;
/** Whether an item tells of pictures nobody read, and whether of anything else that is missing: what `TextState` tells
 *  apart. One that loses no text tells of neither. */
export function tellsOf(item: C.UnreadItem): { readonly pictures: boolean; readonly others: boolean } {
  if (item.of === "page_in_part")
    return {
      pictures: item.unreadPictures > 0 || item.picturesUndetermined,
      others: item.partlyLegible || item.undecoded,
    };
  if (item.of === "part" && !item.textLost) return { pictures: false, others: false };
  const isPicture = item.of === "part" && item.code === "picture-unread";
  return { pictures: isPicture, others: !isPicture };
}
/** Lands what was not read. Whoever lands it, or takes any of it away, has `judgeComplete` say how whole the text is, once
 *  the body stands. */
export function putUnread(tx: Transaction, { document, body }: BodyOf, items: readonly Omit<UnreadRow, "n">[]): void {
  for (const { seq, item, overLimit } of items) {
    const page = item.of === "page" || item.of === "page_in_part" ? item.page : null;
    const owed = item.of === "page" && item.owed;
    const tells = tellsOf(item);
    runIn(
      tx,
      sql`INSERT INTO ${UNREAD} (document, body, seq, page, item, owed, pictures, others, over_limit) VALUES (${document}, ${body}, ${seq}, ${page}, ${asJson(item)}, ${asFlag(owed)}, ${asFlag(tells.pictures)}, ${asFlag(tells.others)}, ${asFlag(overLimit)})`,
    );
  }
}
/** What is missing of a body's text: pictures nobody read, anything of the document's own text, and whether any of it is
 *  over a limit of its reader's. */
export type Missing = { readonly pictures: boolean; readonly others: boolean; readonly overLimit: boolean };
export function missingOf(state: State, { document, body }: BodyOf): Missing {
  const found = state.row(
    sql`SELECT max(pictures) AS pictures, max(others) AS others, max(over_limit AND (pictures OR others)) AS over_limit FROM ${UNREAD} WHERE document = ${document} AND body = ${body}`,
  );
  return { pictures: flagIn(found?.pictures), others: flagIn(found?.others), overLimit: flagIn(found?.over_limit) };
}
/** Works out anew how whole a document's text is, from what is missing of the body that stands and from nothing else, and
 *  says so on its row. It is called in every commit that changes what is unread there: one that ends a reading, lands a
 *  page read again or gives a picture's words; and before anybody is told that a reading ended. */
export function judgeComplete(state: State, tx: Transaction, document: string): void {
  const row = documentRow(state, document);
  if (row === null || row.body === null) return;
  const { pictures, others, overLimit } = missingOf(state, { document: row.document, body: row.body });
  const hasUnits = state.row(sql`SELECT 1 FROM ${UNIT} WHERE document = ${document} AND body = ${row.body} LIMIT 1`);
  writeComplete(tx, document, {
    complete: pictures || others ? "partial" : hasUnits === null ? "none" : "whole",
    picturesUnread: pictures,
    onlyPictures: pictures && !others,
    overLimit,
  });
}
/** The pages a later reading may read and none has, in order, whatever this copy has installed. */
export const pagesOwed = (state: State, { document, body }: BodyOf): readonly number[] =>
  state
    .rows(
      sql`SELECT page FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND owed = 1 AND page IS NOT NULL ORDER BY page`,
    )
    .map((row) => Number(row.page));
/** The pages owed that this copy can read now, in order, and by which worker. The OCR worker reads those that are
 *  pictures; the PDF worker those with text nobody decoded, and every page of an encrypted document, which only a
 *  reading of the whole asks it for. */
export function pagesReadable(
  state: State,
  of: BodyOf,
): readonly { readonly page: number; readonly by: "ocr" | "pdf" }[] {
  const { document, body } = of;
  const { pdf, ocr } = state.given;
  const { encrypted } = aboutOf(state, of);
  return state
    .rows(sql`SELECT item FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND owed = 1 ORDER BY page`)
    .flatMap((row) => {
      const item = JSON.parse(String(row.item)) as C.UnreadItem;
      if (item.of !== "page") return [];
      const by = encrypted || item.why === "no-pdf-worker" ? "pdf" : "ocr";
      return (by === "pdf" ? pdf : ocr) === null ? [] : [{ page: item.page, by } as const];
    });
}
/** Writes a picture's row as its request ends, or as its words are carried to another body, and with its first words
 *  takes it from what is unread. Of a page read in part one picture fewer is unread, the item going with the last thing it
 *  tells of. An office file doesn't say which picture stands at which place, so its items go together, once every
 *  picture it holds is read. A try that gave nothing changes only the row. */
export function settlePicture(state: State, tx: Transaction, of: BodyOf, one: PictureRow): void {
  const { document, body } = of;
  const before = pictureNamed(state, of, one.picture);
  putPicture(tx, of, one);
  if (one.words === null || (before !== null && before.words !== null)) return;
  const page = one.place.kind === "image" ? (one.place.page ?? null) : null;
  const left = sql`SELECT 1 FROM ${PICTURE} WHERE document = ${document} AND body = ${body} AND words IS NULL LIMIT 1`;
  if (page === null && aboutOf(state, of).holdsPictures && state.row(left) === null)
    runIn(
      tx,
      sql`DELETE FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND json_extract(item, '$.code') = 'picture-unread'`,
    );
  const rows = state.rows(
    sql`SELECT n, item FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND page = ${page}`,
  );
  for (const row of rows) {
    const item = JSON.parse(String(row.item)) as C.UnreadItem;
    if (item.of !== "page_in_part" || item.unreadPictures === 0) continue;
    const left = { ...item, unreadPictures: item.unreadPictures - 1 };
    const { pictures, others } = tellsOf(left);
    runIn(
      tx,
      pictures || others
        ? sql`UPDATE ${UNREAD} SET item = ${asJson(left)}, pictures = ${asFlag(pictures)} WHERE n = ${Number(row.n)}`
        : sql`DELETE FROM ${UNREAD} WHERE n = ${Number(row.n)}`,
    );
  }
  judgeComplete(state, tx, document);
}

/** Puts what was not read on a sheet with no text of its own after the sheets before it, once the workbook's sheets are
 *  known, by name in their order: as it landed, nothing told where that sheet stands (`seqOf`). */
export function seatOnSheets(
  state: State,
  tx: Transaction,
  { document, body }: BodyOf,
  sheets: readonly string[],
): void {
  const rows = state.rows(
    sql`SELECT n, json_extract(item, '$.at.sheet') AS sheet FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND seq = ${LAST_SEQ} AND json_extract(item, '$.at.sheet') IS NOT NULL`,
  );
  if (rows.length === 0) return;
  const seats = new Map<string, number>();
  let seat = FIRST_SEQ;
  for (const sheet of sheets) {
    seats.set(sheet, seat);
    const last = state.row(
      sql`SELECT max(seq) AS seq FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND beside = 0 AND region = ${`sheet:${sheet}`}`,
    );
    seat = Math.max(seat, orNull(last?.seq, Number) ?? seat);
  }
  for (const row of rows) {
    const to = seats.get(String(row.sheet));
    if (to !== undefined) runIn(tx, sql`UPDATE ${UNREAD} SET seq = ${to} WHERE n = ${Number(row.n)}`);
  }
}

// ---- lines ----

/** The lines read on a page, or in a picture beside the text by its canonical place, after the one given. */
export function linesAfter(
  state: State,
  { document, body }: BodyOf,
  of: { readonly page: number } | { readonly picture: string },
  after: number,
  most: number,
): readonly { readonly at: number; readonly line: OcrLine }[] {
  const statement =
    "picture" in of
      ? sql`SELECT at, line FROM ${LINE} WHERE document = ${document} AND body = ${body} AND picture = ${of.picture} AND at > ${after} ORDER BY at LIMIT ${most}`
      : sql`SELECT at, line FROM ${LINE} WHERE document = ${document} AND body = ${body} AND page = ${of.page} AND picture IS NULL AND at > ${after} ORDER BY at LIMIT ${most}`;
  return state.rows(statement).map((row) => ({ at: Number(row.at), line: JSON.parse(String(row.line)) as OcrLine }));
}
export const linesOfPage = (state: State, of: BodyOf, page: number): readonly OcrLine[] =>
  linesAfter(state, of, { page }, -1, Number.MAX_SAFE_INTEGER).map(({ line }) => line);
/** Lands the lines of a page or of a picture, in place of those before. */
export function putLines(
  tx: Transaction,
  { document, body }: BodyOf,
  of: { readonly page: number } | { readonly picture: string },
  lines: readonly OcrLine[],
): void {
  const page = "page" in of ? of.page : null;
  const picture = "picture" in of ? of.picture : null;
  runIn(
    tx,
    sql`DELETE FROM ${LINE} WHERE document = ${document} AND body = ${body} AND page IS ${page} AND picture IS ${picture}`,
  );
  for (const [at, line] of lines.entries())
    runIn(
      tx,
      sql`INSERT INTO ${LINE} (document, body, page, picture, at, line) VALUES (${document}, ${body}, ${page}, ${picture}, ${at}, ${asJson(line)})`,
    );
}

// ---- beside the text ----

/** Lands things the file holds beside its text, after those of each kind that stand. */
export function putBeside(state: State, tx: Transaction, of: BodyOf, items: readonly C.BesideItem[]): void {
  const { document, body } = of;
  const next = new Map<C.BesideItem["of"], number>();
  for (const item of items) {
    const last = () =>
      state.row(
        sql`SELECT max(at) AS at FROM ${BESIDE} WHERE document = ${document} AND body = ${body} AND what = ${item.of}`,
      )?.at;
    const at = next.get(item.of) ?? (orNull(last(), Number) ?? -1) + 1;
    next.set(item.of, at + 1);
    const owned = { document, body, owner: `beside:${body}:${item.of}:${at}` };
    const held = heldJson(state, tx, LONG, owned, "item", item as unknown as JsonValue);
    runIn(
      tx,
      sql`INSERT INTO ${BESIDE} (document, body, what, at, item) VALUES (${document}, ${body}, ${item.of}, ${at}, ${held})`,
    );
  }
}
export const besideAfter = (
  state: State,
  { document, body }: BodyOf,
  what: C.BesideItem["of"],
  after: number,
  most: number,
): readonly { readonly at: number; readonly item: C.BesideItem }[] =>
  state
    .rows(
      sql`SELECT at, item FROM ${BESIDE} WHERE document = ${document} AND body = ${body} AND what = ${what} AND at > ${after} ORDER BY at LIMIT ${most}`,
    )
    .map((row) => ({
      at: Number(row.at),
      item: jsonHeld<C.BesideItem>(state, LONG, row.item, document, `beside:${body}:${what}:${row.at}`, "item"),
    }));

/** What the file is seen to hide, as a question asked of a place in it: a slide, a shape or a sheet that it lists as
 *  hidden; text hidden there; or the picture that stands there, by what the file says of it for those who can't see it. */
export function hiddenPlaces(state: State, of: BodyOf): (place: Extent) => boolean {
  const { document, body } = of;
  const listed: Extent[] = [];
  for (let after = -1; ; ) {
    const some = besideAfter(state, of, "envelope", after, HIDDEN_AT_ONCE);
    for (const { item } of some)
      if (item.of === "envelope" && item.at !== null && HIDES.has(item.item)) listed.push(item.at as Extent);
    const last = some.at(-1);
    if (last === undefined || some.length < HIDDEN_AT_ONCE) break;
    after = last.at;
  }
  const placed = (row: Row): Extent => JSON.parse(String(row.place)) as Extent;
  return (place) => {
    if (listed.some((one) => covers(one, place))) return true;
    const isSheet = place.kind === "sheet-cell" || place.kind === "sheet-range";
    const texts = state.rows(
      sql`SELECT place FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND beside = 0 AND region = ${regionOf(place)} AND hidden = 1`,
    );
    // A sheet is hidden whole.
    if (texts.some((row) => isSheet || covers(placed(row), place))) return true;
    const said = state
      .rows(
        sql`SELECT anchor AS place, hidden FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND kind = 'picture-text' AND anchor IS NOT NULL`,
      )
      .filter((row) => covers(place, placed(row)));
    return said.length > 0 && said.every((row) => flagIn(row.hidden));
  };
}
const HIDDEN_AT_ONCE = 200;
const HIDES: ReadonlySet<string> = new Set(["hidden-slide", "hidden-shape", "hidden-sheet"]);

// ---- clearing a body ----

/** Removes a batch of a body that no longer stands, its units leaving the index, and answers whether more of it is left.
 *  What names are found by is told of the body that stands alone, so nothing of it is here. */
export function clearSome(state: State, tx: Transaction, of: BodyOf, most: number): boolean {
  const { document, body } = of;
  const units = state.rows(sql`SELECT unit FROM ${UNIT} WHERE document = ${document} AND body = ${body} LIMIT ${most}`);
  dropUnits(
    state,
    tx,
    document,
    units.map(({ unit }) => Number(unit) as C.UnitNumber),
  );
  if (units.length === most) return true;
  // Rows of these hold no text a search answers and are few beside the units, so they go together at the end.
  for (const table of [PAGE, UNREAD, BESIDE, LINE, PICTURE, NAME, CONTENT, LONG])
    runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document} AND body = ${body}`);
  return false;
}
