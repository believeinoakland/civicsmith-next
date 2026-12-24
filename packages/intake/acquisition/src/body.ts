// What a body holds beside its units: its pages, what was not read, the lines an engine read, what the file holds beside
// its text, and what is known of the document as a whole.
import type { Dialect, DocumentProperties, DocumentTotals, TextEncodingRead } from "@civicsmith/found-formats";
import type { OcrLine, PageRecord } from "@civicsmith/found-reading";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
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
import { type BodyOf, dropUnits } from "./units.ts";

// ---- the document as a whole ----

/** What a body's reading told of the document whole. The first piece gives its title, pages and head, and the end what
 *  only the end tells, in place of the head's encoding and dialect; `lookedFor` names the kinds of thing beside the
 *  text that were looked for and listed. */
export type About = {
  readonly title: string | null;
  readonly pages: number | null;
  readonly encoding: AsData<TextEncodingRead> | null;
  readonly dialect: AsData<Dialect> | null;
  readonly totals: Pick<DocumentTotals, "paragraphs" | "rows" | "setAside"> | null;
  readonly properties: AsData<DocumentProperties> | null;
  readonly lookedFor: readonly C.BesideItem["of"][];
};
const NOTHING_TOLD: About = {
  title: null,
  pages: null,
  encoding: null,
  dialect: null,
  totals: null,
  properties: null,
  lookedFor: [],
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

/** An item of what was not read, with where it stands in the document (`seqOf`), whether what is missing is over a limit
 *  of its reader's, which the item itself does not say, and the canonical place of the one picture it is about, `null`
 *  for any other. */
export type UnreadRow = {
  readonly n: number;
  readonly seq: number;
  readonly item: C.UnreadItem;
  readonly picture: string | null;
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
      picture: textIn(row.picture),
      overLimit: flagIn(row.over_limit),
    }));
};
/** Whether an item tells of pictures nobody read, and whether of anything else: what `TextState` tells apart. */
export function tellsOf(item: C.UnreadItem): { readonly pictures: boolean; readonly others: boolean } {
  if (item.of === "page_in_part")
    return {
      pictures: item.unreadPictures > 0 || item.picturesUndetermined,
      others: item.partlyLegible || item.undecoded,
    };
  const isPicture = item.of === "part" && item.code === "picture-unread";
  return { pictures: isPicture, others: !isPicture };
}
/** Lands what was not read. Whoever lands it, or takes any of it away, has `judgeComplete` say how whole the text is, once
 *  the body stands. */
export function putUnread(tx: Transaction, { document, body }: BodyOf, items: readonly Omit<UnreadRow, "n">[]): void {
  for (const { seq, item, picture, overLimit } of items) {
    const page = item.of === "page" || item.of === "page_in_part" ? item.page : null;
    const owed = item.of === "page" && item.owed;
    const tells = tellsOf(item);
    runIn(
      tx,
      sql`INSERT INTO ${UNREAD} (document, body, seq, page, picture, item, owed, pictures, others, over_limit) VALUES (${document}, ${body}, ${seq}, ${page}, ${picture}, ${asJson(item)}, ${asFlag(owed)}, ${asFlag(tells.pictures)}, ${asFlag(tells.others)}, ${asFlag(overLimit)})`,
    );
  }
}
/** The pages a later reading may read and none has, in order. */
export const pagesOwed = (state: State, { document, body }: BodyOf): readonly number[] =>
  state
    .rows(
      sql`SELECT page FROM ${UNREAD} WHERE document = ${document} AND body = ${body} AND owed = 1 AND page IS NOT NULL ORDER BY page`,
    )
    .map((row) => Number(row.page));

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
