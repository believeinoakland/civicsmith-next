// What a body holds beside its units: its pages, what was not read, the lines an engine read, what the file holds beside
// its text, and what is known of the document as a whole.
import type { Dialect, DocumentProperties, DocumentTotals, TextEncodingRead, Unread } from "@civicsmith/found-formats";
import type { Extent } from "@civicsmith/found-passages";
import type { OcrLine, PageRecord } from "@civicsmith/found-reading";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ReadBy, standsOf } from "./page-states.ts";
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
 *  has none, nor has one of whose words only some landed, so that a reader may be asked for them; one whose picture was
 *  read has a machine's. Whether a page is a picture to be read, `found/reading` judges as a reading begins. */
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

/** An item of what was not read, with where it stands in the document (`seqOf`) and what the item itself does not say:
 *  whether what is missing is over a limit of its reader's; of the rest of a document, whether that is not what follows
 *  all that was read but may stand anywhere in it (`isAnywhere`), as what a damaged file lost; of a part, whether all the
 *  text that was read stands without it (`isApart`); and which kinds of thing beside the text may be missing for it. A
 *  part's reader says the last two as it says whether text is missing, and nobody judges any of them by its code. */
export type UnreadRow = {
  readonly n: number;
  readonly seq: number;
  readonly item: C.UnreadItem;
  readonly overLimit: boolean;
  readonly isAnywhere: boolean;
  readonly isApart: boolean;
  readonly misses: readonly Kind[];
};
const unreadIn = (row: Row): UnreadRow => ({
  n: Number(row.n),
  seq: Number(row.seq),
  item: JSON.parse(String(row.item)) as C.UnreadItem,
  overLimit: flagIn(row.over_limit),
  isAnywhere: flagIn(row.anywhere),
  isApart: flagIn(row.apart),
  misses: JSON.parse(String(row.misses)) as readonly Kind[],
});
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
    .map(unreadIn);
};
/** What is missing of a body's text: all of it; or, for a place, what may bear on its page, `null` for one on none, being
 *  the items of that page alone and all that are of none. */
export const missingRows = (
  state: State,
  { document, body }: BodyOf,
  of: "all" | { readonly page: number | null },
): readonly UnreadRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND (pictures = 1 OR others = 1) AND (page IS NULL OR page = ${of === "all" ? null : of.page} OR ${asFlag(of === "all")}) ORDER BY seq, n`,
    )
    .map(unreadIn);
/** Whether a body's document is told as one whose rest was not read. */
export const lacksRest = (state: State, { document, body }: BodyOf): boolean =>
  state.row(
    sql`SELECT 1 FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND json_extract(item, '$.of') = 'rest' LIMIT 1`,
  ) !== null;
/** Whether a part of a body's document, or the rest of it, is said to be unread for a reason. */
export const isUnreadFor = (
  state: State,
  { document, body }: BodyOf,
  code: Unread["code"] | "no-pdf-worker",
): boolean =>
  state.row(
    sql`SELECT 1 FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND json_extract(item, '$.code') = ${code} LIMIT 1`,
  ) !== null;
/** Every kind of thing a document may hold beside its text. */
export const BESIDE_KINDS = ["table", "image", "name", "link", "envelope", "active"] as const satisfies readonly Kind[];
type Kind = C.BesideItem["of"];
/** What an item tells of: pictures nobody read; and anything else of the text that is missing. */
export type Tells = { readonly pictures: boolean; readonly others: boolean };
export function tellsOf(item: C.UnreadItem): Tells {
  switch (item.of) {
    case "page_in_part": {
      const { unreadPictures, picturesUndetermined, partlyLegible, undecoded } = item;
      return { pictures: unreadPictures > 0 || picturesUndetermined, others: partlyLegible || undecoded };
    }
    case "part": {
      const isPicture = item.code === "picture-unread";
      return { pictures: item.textLost && isPicture, others: item.textLost && !isPicture };
    }
    default:
      return { pictures: false, others: true };
  }
}
/** Lands what was not read. Whoever lands it, or takes any of it away, has `judgeComplete` (`coverage.ts`) say how whole
 *  the text is, once the body stands. */
export function putUnread(tx: Transaction, { document, body }: BodyOf, items: readonly Omit<UnreadRow, "n">[]): void {
  for (const { seq, item, overLimit, isAnywhere, isApart, misses } of items) {
    const page = item.of === "page" || item.of === "page_in_part" ? item.page : null;
    const owed = item.of === "page" && item.owed;
    const tells = tellsOf(item);
    runIn(
      tx,
      sql`INSERT INTO ${UNREAD} (document, body, seq, page, item, owed, pictures, others, over_limit, anywhere, apart, misses) VALUES (${document}, ${body}, ${seq}, ${page}, ${asJson(item)}, ${asFlag(owed)}, ${asFlag(tells.pictures)}, ${asFlag(tells.others)}, ${asFlag(overLimit)}, ${asFlag(isAnywhere)}, ${asFlag(isApart)}, ${asJson(misses)})`,
    );
  }
}
/** Lands what was not read of a page, in place of what was said of it before. */
export function putPageUnread(tx: Transaction, of: BodyOf, page: number, items: readonly Omit<UnreadRow, "n">[]): void {
  runIn(tx, sql`DELETE FROM ${UNREAD} WHERE document = ${of.document} AND body = ${of.body} AND page = ${page}`);
  putUnread(tx, of, items);
}
/** What is missing: pictures nobody read; anything of the document's own text; whether any of either is over a limit of its
 *  reader's; and the kinds of thing beside the text of which some may be. */
export type Missing = Tells & { readonly overLimit: boolean; readonly misses: readonly Kind[] };
/** All that is missing of a body's text. `coverage.ts` alone asks it. */
export function missingOf(state: State, { document, body }: BodyOf): Missing {
  const found = state.row(
    sql`SELECT max(pictures) AS pictures, max(others) AS others, max(over_limit AND (pictures OR others)) AS over_limit FROM ${UNREAD} WHERE document = ${document} AND body = ${body}`,
  );
  const misses = state
    .rows(sql`SELECT DISTINCT misses FROM ${UNREAD} WHERE document = ${document} AND body = ${body}`)
    .flatMap((row) => JSON.parse(String(row.misses)) as readonly Kind[]);
  return {
    pictures: flagIn(found?.pictures),
    others: flagIn(found?.others),
    overLimit: flagIn(found?.over_limit),
    misses: BESIDE_KINDS.filter((kind) => misses.includes(kind)),
  };
}
/** The pages a later reading may read and none has, in order, whatever this copy has installed. */
export const pagesOwed = (state: State, { document, body }: BodyOf): readonly number[] =>
  state
    .rows(
      sql`SELECT page FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND owed = 1 AND page IS NOT NULL ORDER BY page`,
    )
    .map((row) => Number(row.page));
/** The pages owed that this copy can read now, in order, and by whom: every page of an encrypted document by the PDF
 *  worker alone. What the OCR worker doesn't read only a reading of the whole asks for. */
export function pagesReadable(state: State, of: BodyOf): readonly { readonly page: number; readonly by: ReadBy }[] {
  const { pdf, ocr } = state.given;
  const here: Readonly<Record<ReadBy, boolean>> = { ocr: ocr !== null, pdf: pdf !== null, main: true };
  const { encrypted } = aboutOf(state, of);
  const { document, body } = of;
  const rows = state.rows(
    sql`SELECT * FROM ${PAGE} WHERE document = ${document} AND body = ${body} AND page IN (SELECT page FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND owed = 1) ORDER BY page`,
  );
  return rows.flatMap((row) => {
    const { record } = pageIn(state, row);
    const stands = standsOf(record);
    if (stands.is === "read" || stands.by === null) return [];
    const by = encrypted ? "pdf" : stands.by;
    return here[by] ? [{ page: record.page, by }] : [];
  });
}
/** How far a body has come, of one that is read from the start of the file: how many pages it tells of and how many of
 *  them have words, and how much text it has that is on no page; and, of two alike in that, how many units. Of two bodies
 *  that a first reading landed one after the other, the one that has come further holds the words of all that the other
 *  does, since both are read in the same order, no picture is asked for before every page is told of, and what an engine
 *  read is copied from the one to the other. */
export function comeOf(state: State, { document, body }: BodyOf): readonly [number, number] {
  const pages = state.row(sql`SELECT count(*) AS pages FROM ${PAGE} WHERE document = ${document} AND body = ${body}`);
  const units = state.row(
    sql`SELECT count(*) AS units, count(DISTINCT page) + count(*) - count(page) AS places FROM ${UNIT} WHERE document = ${document} AND body = ${body} AND beside = 0`,
  );
  return [Number(pages?.pages) + Number(units?.places), Number(units?.units)];
}
/** Whether one has come further than the other. */
export const isFurther = (one: ReturnType<typeof comeOf>, other: ReturnType<typeof comeOf>): boolean =>
  one[0] === other[0] ? one[1] > other[1] : one[0] > other[0];

/** Writes a picture's row as its request ends, or as its words are carried to another body, and with its first words
 *  takes it from what is unread. Of a page read in part one picture fewer is unread, the item going with the last thing it
 *  tells of. An office file doesn't say which picture stands at which place, so its items go together, once every
 *  picture it holds is read. A try that gave nothing changes only the row. Whoever calls it has `judgeComplete` judge the
 *  text after it. */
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
