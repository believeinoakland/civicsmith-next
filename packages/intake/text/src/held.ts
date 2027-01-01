// What stands in the tables of one text, read back and written: its units, its pages, its account and what is told of it
// whole. Whoever asks says which text; none of this asks whether it may be given.
import { type ListNumber, type Unread, unitKinds } from "@civicsmith/found-formats";
import { canonicalExtent, type Extent, type PdfPageExtent, type Rect } from "@civicsmith/found-passages";
import type {
  Counters,
  OcrLine,
  PageProducer,
  PageRecord,
  PictureRead,
  ReadingProvenance,
  StatedWhy,
} from "@civicsmith/found-reading";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { type Chain, machineReadKinds, stepCovers } from "@civicsmith/found-text-chain";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { standsIn } from "./places.ts";
import type { Body, State, Writing } from "./state.ts";
import { BESIDE, LINES, MISSED, PAGE, PICTURE_TRY, READING, SAYS, UNIT } from "./tables.ts";
import { packed, unpacked } from "./values.ts";

/** The most units one batch lands, and one call hands the index. */
export const BATCH = boundOf("reading", "batch_units");
/** The most characters of one value kept or bound: the platform holds 2 MB of UTF-8, and one may take three bytes. */
const VALUE_CHARS = 500_000;
/** How many lines stand in one row. */
const LINES_A_ROW = 200;

const jsonOrNull = (value: unknown): string | null => (value === null || value === undefined ? null : packed(value));
const readOrNull = (value: unknown): unknown => (value === null ? null : unpacked(String(value)));

/** Writes many rows by few statements, each given its rows as one JSON list. */
export function written(w: Writing, rows: readonly object[], statement: (json: string) => Statement): void {
  let batch: string[] = [];
  let length = 0;
  const flush = () => {
    if (batch.length > 0) w.run(statement(`[${batch.join(",")}]`));
    batch = [];
    length = 0;
  };
  for (const row of rows) {
    const json = JSON.stringify(row);
    if (length + json.length > VALUE_CHARS) flush();
    batch.push(json);
    length += json.length + 1;
  }
  flush();
}

// ---- what is told of a text whole ----

/** What `SAYS` keeps, by name. `finished` is what the ladder said at the end that nothing else holds; `provenance` is
 *  without its pages, which `PAGE` has; `before` is that of the reading some pages of which are read again in place,
 *  until that ends; `stated` is what that reading says of pages without a word, until it gives the first of its own; and
 *  `tried` is who a reading asked for pages and who answered, until it is known to be more than an attempt. */
export type Says = {
  readonly profile: C.DocumentProfile;
  readonly encoding: C.ReadingHeld["encoding"];
  readonly dialect: C.ReadingHeld["dialect"];
  readonly totals: C.ReadingHeld["totals"];
  readonly facts: C.CitedFacts["facts"];
  readonly provenance: ReadingProvenance;
  readonly before: ReadingProvenance;
  readonly stated: readonly PageStated[];
  readonly tried: readonly PageProducer[];
  readonly structureEnd: unknown;
  readonly structureRefused: unknown;
};
export function says<W extends keyof Says>(state: State, body: Body, what: W): Says[W] | null {
  const parts = state.rows(
    sql`SELECT value FROM ${SAYS[body.side]} WHERE body = ${body.body} AND what = ${what} ORDER BY part`,
  );
  return parts.length === 0 ? null : (unpacked(parts.map(({ value }) => String(value)).join("")) as Says[W]);
}
export function say<W extends keyof Says>(w: Writing, body: Body, what: W, value: Says[W] | null | undefined): void {
  if (value === null || value === undefined) return;
  w.run(sql`DELETE FROM ${SAYS[body.side]} WHERE body = ${body.body} AND what = ${what}`);
  const json = packed(value);
  for (let part = 0, from = 0; from < json.length; part += 1) {
    // Half of a surrogate pair has no form in storage, so no pair is cut in two.
    const cut = from + VALUE_CHARS;
    const to = /[\uD800-\uDBFF]/.test(json.charAt(cut - 1)) ? cut - 1 : cut;
    w.run(
      sql`INSERT INTO ${SAYS[body.side]} (body, what, part, document, value) VALUES (${body.body}, ${what}, ${part}, ${body.document}, ${json.slice(from, to)})`,
    );
    from = to;
  }
}

// ---- its account ----

export type Account = {
  readonly at: C.ReadingHeld["at"];
  readonly n: number | null;
  readonly build: string | null;
  readonly asked: C.ReadingAsked | null;
  readonly chain: Chain | null;
  readonly counts: Counters;
  readonly words: C.ReadingHeld["words"] | null;
  readonly tier: C.ReadingHeld["tier"];
  readonly compared: C.ReadingHeld["compared"];
  readonly why: StatedWhy | null;
};
export function accountOf(state: State, body: Body): Account {
  const [row] = state.rows(sql`SELECT * FROM ${READING[body.side]} WHERE reading = ${body.reading}`);
  if (row === undefined) throw new Error("text: a text has no account");
  return accountFrom(row);
}
export const accountFrom = (row: Row): Account =>
  ({
    at: row.at,
    n: row.n,
    build: row.build,
    asked: readOrNull(row.asked),
    chain: readOrNull(row.chain),
    counts: readOrNull(row.counts),
    words: row.words_read === null ? null : { read: row.words_read, total: row.words_total },
    tier: row.tier,
    compared: readOrNull(row.compared),
    why: readOrNull(row.why),
  }) as unknown as Account;

/** Whether a machine read the words of a page, or of a document without pages (`null`), by the chain they were read
 *  under. A step whose pages can't be told counts, since no reader may take a machine's words for the publisher's. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const machineRead = (chain: Chain | null, page: number | null): boolean =>
  (chain ?? []).some(
    (step) => machineReadKinds.includes(step.step) && (page === null || stepCovers(step, page) !== false),
  );

// ---- its units ----

/** A place without its run: what several units of one long element share. */
export function spotOf(place: Extent): string {
  const { run: _, ...whole } = place as Extent & { readonly run?: number };
  return canonicalExtent(whole as Extent);
}

export type UnitKept = {
  readonly n: number;
  readonly seq: number;
  readonly atSeq: number;
  readonly page: number | null;
  readonly kind: C.ReadKind;
  readonly place: Extent;
  readonly text: string;
  readonly lead: string;
  readonly numbers: readonly ListNumber[] | null;
  readonly hidden: boolean;
  readonly level: number | null;
  readonly cell: Extent | null;
  readonly anchor: Extent | null;
  readonly lineRows: readonly number[] | null;
  readonly words: number;
  /** The request a picture's words came of (`PICTURE_TRY.n`), `null` for the document's own text. */
  readonly tried: number | null;
  /** Whether a machine had read these words in the file that a copy stands in the place of. */
  readonly machine: boolean;
};
export const writeUnits = (w: Writing, body: Body, units: readonly UnitKept[]): void =>
  written(
    w,
    units.map((unit) => ({
      ...unit,
      spot: spotOf(unit.place),
      place: packed(unit.place),
      numbers: jsonOrNull(unit.numbers),
      cell: jsonOrNull(unit.cell),
      anchor: jsonOrNull(unit.anchor),
      lineRows: jsonOrNull(unit.lineRows),
    })),
    (json) =>
      sql`INSERT INTO ${UNIT[body.side]} (body, n, document, seq, at_seq, page, kind, spot, place, text, lead, numbers, hidden, level, cell, anchor, line_rows, words, try, machine)
        SELECT ${body.body}, value ->> 'n', ${body.document}, value ->> 'seq', value ->> 'atSeq', value ->> 'page', value ->> 'kind', value ->> 'spot', value ->> 'place', value ->> 'text', value ->> 'lead', value ->> 'numbers', value ->> 'hidden', value ->> 'level', value ->> 'cell', value ->> 'anchor', value ->> 'lineRows', value ->> 'words', value ->> 'tried', value ->> 'machine'
        FROM json_each(${json})`,
  );

export const unitOf = (row: Row): UnitKept =>
  ({
    n: row.n,
    seq: row.seq,
    atSeq: row.at_seq,
    page: row.page,
    kind: row.kind,
    place: unpacked(String(row.place)),
    text: row.text,
    lead: row.lead,
    numbers: readOrNull(row.numbers),
    hidden: row.hidden === 1,
    level: row.level,
    cell: readOrNull(row.cell),
    anchor: readOrNull(row.anchor),
    lineRows: readOrNull(row.line_rows),
    words: row.words,
    tried: row.try,
    machine: row.machine === 1,
  }) as unknown as UnitKept;

/** Whether any words of a text are a machine's by the notes of the copy that holds them. */
export const isMachinesAny = (state: State, body: Body): boolean =>
  state.rows(sql`SELECT 1 FROM ${UNIT[body.side]} WHERE body = ${body.body} AND machine = 1 LIMIT 1`).length > 0;

/** A unit as the index is given it. A picture's words are a machine's whatever the document's chain says, which no
 *  picture's reading moves. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
export const indexed = (unit: UnitKept, chain: Chain | null): C.UnitIndexed => ({
  unit: unit.n as C.UnitNumber,
  kind: unit.kind,
  says: unit.kind === "picture-words" ? "document" : unitKinds[unit.kind].says,
  place: unit.place,
  text: unit.text,
  lead: unit.lead,
  ...(unit.numbers === null ? {} : { numbers: unit.numbers }),
  hidden: unit.hidden,
  machineRead: unit.kind === "picture-words" || unit.machine || machineRead(chain, unit.page),
});

/** Where a unit stands in the document's order. */
export type Order = Pick<UnitKept, "seq" | "atSeq" | "n">;
/** Which units are walked, where not all: those of one page; those of one place, whatever their run; or those whose
 *  place, or table cell, has a field of one value. */
export type Among =
  | { readonly by: "page"; readonly is: number }
  | { readonly by: "spot"; readonly is: string }
  | { readonly by: "place" | "cell"; readonly field: string; readonly is: string | number };
/** A text's units in the document's order, read some at a time as they are walked. */
export function* unitsOf(
  state: State,
  body: Body,
  { from = null, among = null }: { readonly from?: Order | null; readonly among?: Among | null } = {},
): Generator<UnitKept> {
  // No unit stands before it: what is shown before a document's first words has the `seq` -1.
  let after: Order = from ?? { seq: -2, atSeq: 0, n: 0 };
  const next = (): Statement => {
    const { seq, atSeq, n } = after;
    const table = UNIT[body.side];
    switch (among?.by) {
      case undefined:
        return sql`SELECT * FROM ${table} WHERE body = ${body.body} AND (seq, at_seq, n) > (${seq}, ${atSeq}, ${n}) ORDER BY seq, at_seq, n LIMIT ${BATCH}`;
      case "page":
        return sql`SELECT * FROM ${table} WHERE body = ${body.body} AND seq = ${among.is} AND page = ${among.is} AND (seq, at_seq, n) > (${seq}, ${atSeq}, ${n}) ORDER BY seq, at_seq, n LIMIT ${BATCH}`;
      case "spot":
        return sql`SELECT * FROM ${table} WHERE body = ${body.body} AND spot = ${among.is} AND (seq, at_seq, n) > (${seq}, ${atSeq}, ${n}) ORDER BY seq, at_seq, n LIMIT ${BATCH}`;
      case "place":
        return sql`SELECT * FROM ${table} WHERE body = ${body.body} AND place ->> ${`$.${among.field}`} = ${among.is} AND (seq, at_seq, n) > (${seq}, ${atSeq}, ${n}) ORDER BY seq, at_seq, n LIMIT ${BATCH}`;
      case "cell":
        return sql`SELECT * FROM ${table} WHERE body = ${body.body} AND cell ->> ${`$.${among.field}`} = ${among.is} AND (seq, at_seq, n) > (${seq}, ${atSeq}, ${n}) ORDER BY seq, at_seq, n LIMIT ${BATCH}`;
    }
  };
  for (;;) {
    const rows: readonly Row[] = state.rows(next());
    for (const row of rows) {
      const unit = unitOf(row);
      after = unit;
      yield unit;
    }
    if (rows.length < BATCH) return;
  }
}
/** The last unit of a text's own, of those among which it is looked for, or of those whose place has a field. */
export function lastUnit(
  state: State,
  body: Body,
  of: Exclude<Among, { readonly by: "page" }> | { readonly has: string },
): UnitKept | undefined {
  const table = UNIT[body.side];
  const last = (): Statement => {
    if ("has" in of)
      return sql`SELECT * FROM ${table} WHERE body = ${body.body} AND at_seq = 0 AND place ->> ${`$.${of.has}`} IS NOT NULL ORDER BY seq DESC, n DESC LIMIT 1`;
    switch (of.by) {
      case "spot":
        return sql`SELECT * FROM ${table} WHERE body = ${body.body} AND at_seq = 0 AND spot = ${of.is} ORDER BY seq DESC, n DESC LIMIT 1`;
      case "place":
        return sql`SELECT * FROM ${table} WHERE body = ${body.body} AND at_seq = 0 AND place ->> ${`$.${of.field}`} = ${of.is} ORDER BY seq DESC, n DESC LIMIT 1`;
      case "cell":
        return sql`SELECT * FROM ${table} WHERE body = ${body.body} AND at_seq = 0 AND cell ->> ${`$.${of.field}`} = ${of.is} ORDER BY seq DESC, n DESC LIMIT 1`;
    }
  };
  const [row] = state.rows(last());
  return row === undefined ? undefined : unitOf(row);
}
export const holdsUnits = (state: State, body: Body): boolean =>
  state.rows(sql`SELECT 1 FROM ${UNIT[body.side]} WHERE body = ${body.body} LIMIT 1`).length > 0;

// ---- its pages ----

export type PageKept = {
  readonly half: boolean;
  readonly record: PageRecord;
  /** Whether the file was held to its digest as an engine was asked; `null` where none read the page. */
  readonly digestChecked: boolean | null;
};
const pageOf = (row: Row): PageKept => ({
  half: row.half === 1,
  record: unpacked(String(row.record)) as PageRecord,
  digestChecked: row.digest_checked === null ? null : row.digest_checked === 1,
});
/** A line as it is kept: as its reader gave it, or, of a page's own text, its rectangle alone. */
export type LineKept = OcrLine | Rect;
/** A page as a piece speaks of it whole: its account, and the lines read there. */
export type PageStated = { readonly kept: PageKept; readonly lines: readonly LineKept[] };
/** One page of a text, `null` where the text never came to it. */
export function pageAt(state: State, body: Body, page: number): PageKept | null {
  const [row] = state.rows(sql`SELECT * FROM ${PAGE[body.side]} WHERE body = ${body.body} AND page = ${page}`);
  return row === undefined ? null : pageOf(row);
}
/** The pages a text has words of its own on. */
export const pagesWithWords = (state: State, body: Body): readonly number[] =>
  state
    .rows(
      sql`SELECT DISTINCT page FROM ${UNIT[body.side]} WHERE body = ${body.body} AND page IS NOT NULL AND at_seq = 0 ORDER BY page`,
    )
    .map(({ page }) => Number(page));
/** How many units of its own a text has, and their words; or those of one page. */
export function countUnits(state: State, body: Body, page: number | null): { units: number; words: number } {
  const [row] = state.rows(
    page === null
      ? sql`SELECT count(*) AS units, coalesce(sum(words), 0) AS words FROM ${UNIT[body.side]} WHERE body = ${body.body} AND at_seq = 0`
      : sql`SELECT count(*) AS units, coalesce(sum(words), 0) AS words FROM ${UNIT[body.side]} WHERE body = ${body.body} AND seq = ${page} AND at_seq = 0 AND page = ${page}`,
  );
  return { units: Number(row?.units), words: Number(row?.words) };
}
/** The accounts of a text's pages, in order, from one page on. */
export function* pagesIn(state: State, body: Body, from = 0): Generator<PageKept> {
  let after = from - 1;
  for (;;) {
    const rows = state.rows(
      sql`SELECT page, half, record, digest_checked FROM ${PAGE[body.side]} WHERE body = ${body.body} AND page > ${after} ORDER BY page LIMIT ${BATCH}`,
    );
    for (const row of rows) yield pageOf(row);
    if (rows.length < BATCH) return;
    after = Number(rows.at(-1)?.page);
  }
}
/** Writes a page's account, and with it the lines read there. */
export function writePage(w: Writing, body: Body, page: PageKept, lines: readonly LineKept[]): void {
  const { record, half, digestChecked } = page;
  w.run(
    sql`INSERT OR REPLACE INTO ${PAGE[body.side]} (body, page, document, half, record, digest_checked) VALUES (${body.body}, ${record.page}, ${body.document}, ${half ? 1 : 0}, ${packed(record)}, ${digestChecked === null ? null : digestChecked ? 1 : 0})`,
  );
  writeLines(w, body, pageSpot(record.page), lines);
}
export const pageSpot = (page: number): string => spotOf({ kind: "pdf-page", ref: "", page });
export function writeLines(w: Writing, body: Body, spot: string, lines: readonly LineKept[]): void {
  w.run(sql`DELETE FROM ${LINES[body.side]} WHERE body = ${body.body} AND spot = ${spot}`);
  for (let first = 0; first < lines.length; first += LINES_A_ROW)
    w.run(
      sql`INSERT INTO ${LINES[body.side]} (body, spot, first, document, lines) VALUES (${body.body}, ${spot}, ${first}, ${body.document}, ${packed(lines.slice(first, first + LINES_A_ROW))})`,
    );
}
const linesOfText = (text: string): readonly string[] => text.split("\n").filter((line) => /\S/u.test(line));
/** The lines of a page as they are kept. Where they are all of its own text, which the PDF's reader gave, each is kept as
 *  its rectangle alone, since its words stand in the page's one unit. */
export function keptLines(
  { page, producers }: PageRecord,
  units: readonly { readonly text: string }[],
  lines: readonly OcrLine[],
): readonly LineKept[] {
  const [unit, other] = units;
  if (unit === undefined || other !== undefined || producers.some(({ program }) => program === "ocr-worker"))
    return lines;
  const own = linesOfText(unit.text);
  const isOwn = lines.every(
    ({ text, confidence, source: { page: of, ref, space } }, at) =>
      text === own[at] && confidence === "none" && of === page && ref === undefined && space === "user",
  );
  return isOwn && own.length === lines.length ? lines.map(({ source }) => source.rect) : lines;
}
/** The lines read of a page or a picture, in order, from one on, each with its number, and whether it is of the page's own
 *  text. */
export function* linesIn(
  state: State,
  body: Body,
  spot: string,
  from = 0,
): Generator<{ readonly n: number; readonly line: OcrLine; readonly isOwn: boolean }> {
  let row = from - (from % LINES_A_ROW);
  let own: { readonly page: number; readonly texts: readonly string[] } | null = null;
  const ownAt = (n: number, rect: Rect): OcrLine => {
    if (own === null) {
      const [unit] = unitsOf(state, body, { among: { by: "spot", is: spot } });
      own = { page: unit?.page ?? 0, texts: linesOfText(unit?.text ?? "") };
    }
    const text = own.texts[n] ?? "";
    return { text, confidence: "none", source: { kind: "pdf-page", page: own.page, rect, space: "user" } };
  };
  for (;;) {
    const [kept] = state.rows(
      sql`SELECT lines FROM ${LINES[body.side]} WHERE body = ${body.body} AND spot = ${spot} AND first = ${row}`,
    );
    if (kept === undefined) return;
    for (const [i, line] of (unpacked(String(kept.lines)) as readonly LineKept[]).entries()) {
      const n = row + i;
      if (n < from) continue;
      yield "text" in line ? { n, line, isOwn: false } : { n, line: ownAt(n, line), isOwn: true };
    }
    row += LINES_A_ROW;
  }
}
/** The lines that stand in a rectangle of a page, each with what of its own lies there, and whether another crosses its
 *  edge or may stand in it, as one may whose place in the page's own space isn't known. Of the page's own text there are
 *  none where others stand between them in the text: joined, they would read as words that nobody wrote. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
export function linesAt(
  state: State,
  body: Body,
  { page, rect }: PdfPageExtent,
): { readonly lines: readonly { readonly place: Extent; readonly text: string }[]; readonly isCrossed: boolean } {
  const lines: { readonly n: number; readonly place: Extent; readonly text: string }[] = [];
  let [isCrossed, isApart] = [false, false];
  if (rect === undefined) return { lines, isCrossed };
  for (const { n, line, isOwn } of linesIn(state, body, pageSpot(page))) {
    const { ref = `p. ${page + 1}`, rect: its, space } = line.source;
    const stands = space === "user" ? standsIn(its, rect) : "across";
    if (stands === "across") isCrossed = true;
    if (stands === "across" || stands === "out") continue;
    isApart ||= isOwn && lines.length > 0 && lines.at(-1)?.n !== n - 1;
    lines.push({ n, place: { kind: "pdf-page", ref, page, rect: stands.part, space: "user" }, text: line.text });
  }
  return isApart ? { lines: [], isCrossed } : { lines, isCrossed };
}
/** Each program that read any of a text, once. */
export function producersOf(state: State, body: Body): readonly PageProducer[] {
  const paged = state.rows(
    sql`SELECT DISTINCT record ->> '$.producers' AS producers FROM ${PAGE[body.side]} WHERE body = ${body.body}`,
  );
  if (paged.length === 0) {
    const said = says(state, body, "provenance")?.producers.map(({ producer }) => producer);
    return said ?? (holdsUnits(state, body) ? [itselfOf(accountOf(state, body))] : []);
  }
  const each = paged.flatMap(({ producers }) => (unpacked(String(producers)) as PageProducer[]).map(packed));
  return [...new Set(each)].map((one) => unpacked(one) as PageProducer);
}
/** Each program and engine an attempt that ended in nothing was tried with, once: who read any of it, of a document
 *  without pages. */
// canon:7kjcr1 — Reading provenance
export const triedOf = (state: State, body: Body): readonly PageProducer[] =>
  says(state, body, "tried") ?? producersOf(state, body);
/** This program, as who read a document without pages: no worker reads one. */
const itselfOf = ({ build, chain }: Account): PageProducer => {
  const tier = chain?.find(({ step }) => step === "layer")?.tier ?? null;
  return { tier: tier as PageProducer["tier"], program: "main", build, engine: null, version: null };
};
/** Who read what, as the ladder said it at the end; `null` for a reading that nobody finished. */
export function provenanceOf(
  state: State,
  body: Body,
  kept: ReadingProvenance | null = says(state, body, "provenance"),
): ReadingProvenance | null {
  if (kept === null || kept.pages === null) return kept;
  const pages = [...pagesIn(state, body)].map(({ record: { page, producers, chars, textSha256 } }) => ({
    page,
    producers,
    chars,
    textSha256,
  }));
  return { ...kept, pages };
}
type PagesRead = NonNullable<ReadingProvenance["pages"]>;
/** The digest of a page's text: of one half landed, which has none in its account, of the words that landed. */
export function digestOf(state: State, body: Body, { half, record }: PageKept): PagesRead[number]["textSha256"] {
  if (!half) return record.textSha256;
  const words = state.rows(
    sql`SELECT text FROM ${UNIT[body.side]} WHERE body = ${body.body} AND seq = ${record.page} AND at_seq = 0 AND page = ${record.page} ORDER BY n`,
  );
  return sha256(words.map(({ text }) => String(text)).join("")) as string as PagesRead[number]["textSha256"];
}
/** Who read each page of a text, and the digest of what they read there. */
export const pagesRead = (state: State, body: Body): PagesRead =>
  [...pagesIn(state, body)].map((kept) => {
    const { page, producers, chars } = kept.record;
    return { page, producers, chars, textSha256: digestOf(state, body, kept) };
  });
/** What a text is held against another by (`compareProvenance`): as the ladder said it at the end, or, of one that nobody
 *  finished, worked out from what landed. The digest of such a one is over a stretch that no ladder gives, so that it is
 *  held against another of its own kind alone, and pages against pages. */
// canon:7kjcr1 — Reading provenance
export function toCompare(
  state: State,
  body: Body,
  kept: ReadingProvenance | null = says(state, body, "provenance"),
  pages: PagesRead = pagesRead(state, body),
): ReadingProvenance {
  if (kept !== null) return kept.pages === null ? kept : { ...kept, pages };
  let digest: string | null = null;
  let chars = 0;
  if (pages.length > 0)
    for (const { page, chars: more, textSha256 } of pages) {
      if (textSha256 !== null) digest = sha256(`${digest} ${page} ${textSha256}`);
      chars += more;
    }
  else
    for (const { text, tried } of unitsOf(state, body)) {
      if (tried !== null) continue;
      digest = sha256(`${digest} ${text}`);
      chars += text.length;
    }
  return {
    scheme: "reading-provenance/1",
    textSha256: digest as PagesRead[number]["textSha256"],
    noDigest: digest === null ? "no-text-read" : null,
    chars,
    scope: { of: pages.length > 0 ? "pages" : "units", from: 0, to: 0 },
    producers: producersOf(state, body).map((producer) => ({ producer, pages: null })),
    pages: pages.length > 0 ? pages : null,
  };
}
export const sayProvenance = (w: Writing, body: Body, provenance: ReadingProvenance): void =>
  say(w, body, "provenance", { ...provenance, pages: provenance.pages === null ? null : [] });

// ---- what its readers stated, and what stands beside it ----

export type Missed =
  | { readonly of: "part"; readonly said: Unread }
  | { readonly of: "note"; readonly said: { readonly code: string; readonly textLost: boolean } }
  | { readonly of: "rest"; readonly said: C.UnreadItem & { readonly of: "rest" } };
export function writeMissed(w: Writing, body: Body, missed: readonly Missed[]): void {
  const table = MISSED[body.side];
  const [row] = w.run(sql`SELECT coalesce(max(n), -1) + 1 AS n FROM ${table} WHERE body = ${body.body}`);
  const from = Number(row?.n);
  written(
    w,
    missed.map(({ of, said }, at) => {
      const json = packed(said);
      return { mark: sha256(`${of} ${json}`), n: from + at, of, said: json };
    }),
    (json) =>
      sql`INSERT OR IGNORE INTO ${table} (body, mark, n, document, of, said) SELECT ${body.body}, value ->> 'mark', value ->> 'n', ${body.document}, value ->> 'of', value ->> 'said' FROM json_each(${json})`,
  );
}
export const missedOf = (state: State, body: Body): readonly Missed[] =>
  state
    .rows(sql`SELECT of, said FROM ${MISSED[body.side]} WHERE body = ${body.body} ORDER BY n`)
    .map((row) => ({ of: row.of, said: unpacked(String(row.said)) }) as Missed);

/** Adds to the lists of what stands beside a text, each list's items after those it has. */
export function writeBeside(w: Writing, body: Body, lists: Readonly<Record<string, readonly unknown[]>>): void {
  const table = BESIDE[body.side];
  for (const [list, items] of Object.entries(lists)) {
    if (items.length === 0) continue;
    const [row] = w.run(
      sql`SELECT coalesce(max(n), -1) + 1 AS n FROM ${table} WHERE body = ${body.body} AND list = ${list}`,
    );
    const from = Number(row?.n);
    written(
      w,
      items.map((item, at) => ({ n: from + at, item: packed(item) })),
      (json) =>
        sql`INSERT INTO ${table} (body, list, n, document, item) SELECT ${body.body}, ${list}, value ->> 'n', ${body.document}, value ->> 'item' FROM json_each(${json})`,
    );
  }
}

// ---- the words of its pictures ----

/** One request for a picture that ended: what the engine gave, without its words. */
export type Tried = {
  readonly n: number;
  readonly spot: string;
  readonly asked: C.ReadingAsked;
  readonly read:
    | Omit<Extract<PictureRead, { readonly ok: true }>, "text" | "lines">
    | Extract<C.PictureGave["read"], { readonly ok: false }>;
};
/** The words held of a text's pictures, by the picture's place: each with the chain it was read by, and the request it
 *  came of. */
export type WordsRead = {
  readonly unit: UnitKept;
  readonly chain: Chain;
  readonly read: Extract<Tried["read"], { readonly ok: true }>;
  readonly asked: C.ReadingAsked;
  readonly digestChecked: boolean;
};
export function wordsRead(state: State, body: Body): ReadonlyMap<string, WordsRead> {
  const rows = state.rows(
    sql`SELECT u.*, t.read AS tried_read, t.asked AS tried_asked, t.digest_checked AS tried_checked FROM ${UNIT[body.side]} u JOIN ${PICTURE_TRY} t ON t.n = u.try WHERE u.body = ${body.body} AND u.at_seq > 0 ORDER BY u.seq, u.at_seq, u.n`,
  );
  return new Map(
    rows.map((row) => {
      const read = unpacked(String(row.tried_read)) as Tried["read"];
      if (!read.ok) throw new Error("text: a picture's words came of a request that gave none");
      const asked = unpacked(String(row.tried_asked)) as C.ReadingAsked;
      const words = { unit: unitOf(row), chain: read.chain, read, asked, digestChecked: row.tried_checked === 1 };
      return [String(row.spot), words];
    }),
  );
}
