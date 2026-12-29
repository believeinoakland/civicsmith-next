// A row as evidence: a piece made of it, the difference between two files cited, the extract that travels in a case, and
// a number in it said to be somebody's. And what other packages ask of a document that is a register's kept file.

import { readExtent } from "@civicsmith/found-passages";
import { arrivalsOf, holdersOf } from "@civicsmith/intake-capture";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems, type Op } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type ExpungeGround, sql } from "@civicsmith/kernel-store";
import { markCitable, type PieceNamed } from "@civicsmith/slice-content";
import { describedNow } from "@civicsmith/slice-register-list";
import { addIdentifier } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { removedAlready, rowAsked } from "./asked.ts";
import { differing, othersOf, pairSeen, standsTo } from "./between.ts";
import { ROWS_ANSWER_MAX } from "./bounds.ts";
import { cellShown } from "./cells.ts";
import { fileAt } from "./files.ts";
import { namesIn } from "./filter.ts";
import { alikeIn, homeOf, type RowRow, rowOf } from "./moving.ts";
import { oneRow, shelved } from "./reading.ts";
import { columnAt, fileIn, historyIn, lettersOf, placeAt, SHEET, type Shelf, shelfFor, thenIn } from "./rows.ts";
import { actRefused, numberOrNull, parsed, rowsIn, State } from "./state.ts";
import { EMPTIED, FILE, FILE_ALONE, KEPT_FILE, MEANT, REMOVED, ROW, SAY, TEXT } from "./tables.ts";
import { cellsOf, closedFor, type KeptRow, keptAt, keptOfRow, type TextRow, textRow } from "./texts.ts";
import { accept, headingForm, refuse, there } from "./values.ts";
import { wordsOf } from "./words.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T extends JsonValue, infer _C, infer _N> ? A : never;
type AnswerOf<O> = O extends Op<infer _A, infer T, infer K, infer _N> ? Outcome<T, K, OffendingItems> : never;

// ---- cited ----

const limitOf = (state: State, register: string): C.UseLimit | null =>
  describedNow(state.given.list, register as C.RegisterId)?.useLimit ?? null;

/** Has content make, or find, the piece that a row is at one of its places. */
async function pieceOf(state: State, ctx: CallContext, text: TextRow) {
  const kept = there(keptAt(state, [text.kept]).get(text.kept), "a kept file");
  if (kept.document === null || closedFor(state, kept) !== null) return refuse("row_held");
  const place = placeAt(text.line, kept.columns.length);
  const made = await call(state.given.ops, ctx, markCitable, { document: kept.document, place, quote: null });
  if (made.ok) {
    const { document, address } = made.value.written;
    return accept({ document, address } as unknown as PieceNamed);
  }
  if (made.code === "document_not_in_use" || made.code === "document_unknown") return refuse("row_held");
  throw new TypeError(`registers: a row could not be cited (${made.code})`);
}

// canon:hf5a4g — Every reference points at content, in one target vocabulary
export async function citeRun(
  state: State,
  ctx: CallContext,
  { row: asked, document }: ArgsOf<typeof C.citeRow>,
): Promise<AnswerOf<typeof C.citeRow>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const found = await shelved(state, ctx, asked);
  if (!found.ok) return found;
  const { row, shelf } = found.value;
  const texts = historyIn(shelf, row).runs.map(({ text }) => there(shelf.ready.texts.get(text), "a text"));
  const text = document === null ? texts[0] : texts.find(({ kept }) => shelf.kept.get(kept)?.document === document);
  if (text === undefined) return refuse("document_unknown");
  const piece = await pieceOf(state, ctx, text);
  if (!piece.ok) return piece;
  return accept({ ...piece.value, useLimit: limitOf(state, registerIn(shelf, text)) });
}
const registerIn = (shelf: Shelf, { kept }: TextRow): string => there(shelf.kept.get(kept), "a kept file").register;

// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
export async function citeDifferenceRun(
  state: State,
  ctx: CallContext,
  { first, second, row: asked }: ArgsOf<typeof C.citeDifference>,
): Promise<AnswerOf<typeof C.citeDifference>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const pair = pairSeen(state, ctx, first, second);
  if (!pair.ok) return pair;
  const { first: a, second: b } = pair.value;
  const found = rowAsked(state, asked);
  if (!found.ok) return found;
  const row = found.value;
  if (row.data !== a.data) return refuse("no_difference");
  const shelf = await shelfFor(state, ctx, [row], [], true);
  const [between] = differing(shelf, ctx, a, b, [row]);
  if (between === undefined) return refuse("no_difference");
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  if (!between.first.isOpen || !between.second.isOpen) return refuse("difference_untold");
  const pieces: PieceNamed[] = [];
  let register: string | null = null;
  for (const { did, text: n } of [between.first, between.second]) {
    const text = did === "reads" && n !== null ? shelf.ready.texts.get(n) : undefined;
    if (text === undefined) continue;
    const piece = await pieceOf(state, ctx, text);
    if (!piece.ok) return piece;
    register = registerIn(shelf, text);
    pieces.push(piece.value);
  }
  const [one, ...others] = pieces;
  // The only version that either has went with an expunged document.
  if (one === undefined || register === null) return refuse("no_difference");
  return accept({ pieces: [one, ...others], useLimit: limitOf(state, register) });
}

// ---- a cited row as it travels ----

/** The line and the columns that a place names, each counted from 1; `null` for what is no place of one row. */
function cellsNamed(place: unknown, { lines, columns }: KeptRow) {
  const read = readExtent(place);
  if (!("ok" in read) || read.ok !== true) return null;
  const { extent } = read;
  if ((extent.kind !== "sheet-range" && extent.kind !== "sheet-cell") || extent.sheet !== SHEET) return null;
  const range = (extent.kind === "sheet-range" ? extent.range : extent.cell).replaceAll("$", "").toUpperCase();
  const parts = /^([A-Z]{1,3})(\d+)(?::([A-Z]{1,3})(\d+))?$/.exec(range);
  if (parts === null) return null;
  const [, one = "", line = "", other = one, end = line] = parts;
  const [from, upTo] = [columnAt(one), columnAt(other)].sort((a, b) => a - b) as [number, number];
  const at = Number(line);
  return at === Number(end) && at >= 2 && at <= lines && upTo <= columns.length ? { line: at, from, upTo } : null;
}

/** A register's file as it is told outside the team; `isCut` where something was left out of it as it arrived. Of one that
 *  has no fingerprint any more the size, by which its content could be tested too, isn't told either. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
function traveling(told: C.SourceFile, isCut: boolean): C.FileTraveling {
  const { data, origin, inside, of, confirmed, dated, standing, ...file } = told;
  const isTold = file.sha256 !== null && (of !== "answer" || !isCut);
  return {
    data,
    origin,
    inside,
    of,
    confirmed: confirmed !== null,
    dated: dated.dated === "member" ? { dated: "member", on: dated.on } : dated,
    standing: { standing: standing.standing, words: standing.words, in: standing.passage?.in ?? null },
    bytes: isTold ? file.bytes : null,
    sha256: isTold ? file.sha256 : null,
  };
}

/** The row that a place shows: the one held of the data that the file it was read from covers now, or covered, until its
 *  rows are moved (`homeOf`), so that a row that another takes the place of is told of after it was answered here; else
 *  one of data whose files have it so still. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
function rowAt(state: State, text: TextRow): RowRow | null {
  const home = homeOf(state, there(fileAt(state, text.file), "the file"));
  const rows = state
    .rows(
      sql`SELECT r.*, s.file AS said_by, f.data AS covers FROM ${SAY} s JOIN ${ROW} r ON r.n = s.row LEFT JOIN ${FILE} f ON f.n = s.file
        WHERE s.text = ${text.n} AND r.into_row IS NULL ORDER BY r.n DESC`,
    )
    .map((row) => ({ row: rowOf(row), by: Number(row.said_by), covers: numberOrNull(row.covers) }));
  const shown =
    rows.find(({ row, by }) => by === text.file && row.data === home(row)) ??
    rows.find(({ row, covers }) => covers === row.data) ??
    rows[0];
  return shown?.row ?? null;
}
/** On what ground, and when, the row went whose cells stood on a line of a kept file; `null` where none ever did. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function emptiedAt(state: State, kept: number, line: number) {
  const row =
    // A row that a member removed, whether or not this file has given way yet.
    state.one(
      sql`SELECT r.ground, r.at FROM ${REMOVED} r, json_each(r.places) p WHERE json_extract(p.value, '$[0]') = ${kept} AND json_extract(p.value, '$[1]') = ${line} LIMIT 1`,
    ) ?? state.one(sql`SELECT ground, at FROM ${EMPTIED} WHERE kept = ${kept} AND line = ${line}`);
  return row === null ? null : { ground: parsed<ExpungeGround>(row.ground), at: String(row.at) };
}

export const extractOf: typeof C.extractOf = async (registers, ctx, document, place) => {
  const state = State.of(registers);
  if (!heldAndVisible(state.given.record, ctx, document).ok) return refuse("document_unknown");
  const kept = keptHeld(state, document);
  const named = kept === null ? null : cellsNamed(place, kept);
  if (kept === null || named === null) return refuse("not_a_row");
  const at = state.one(sql`SELECT * FROM ${TEXT} WHERE kept = ${kept.n} AND line = ${named.line}`);
  const text = at === null ? null : textRow(at);
  const held = text === null ? null : rowAt(state, text);
  if (text === null || held === null) {
    const removed = emptiedAt(state, kept.n, named.line);
    return removed === null ? refuse("not_a_row") : removedAlready(removed);
  }
  if (closedFor(state, kept) !== null) return refuse("row_held");
  const cells = (await cellsOf(state, [text])).get(text.n) ?? null;
  if (cells === null) return refuse("row_held");

  const shelf = await shelfFor(state, ctx, [held], [text.n], true);
  const alike = alikeIn(shelf.ready.texts);
  const row = await oneRow(shelf, held);
  const cited = cells.slice(named.from - 1, named.upTo);
  const itself = there(fileAt(state, text.file), "the file");
  const { runs } = historyIn(shelf, held);
  const says = othersOf(state, held.data, text.file).flatMap((file): C.RowExtract["says"] => {
    const word = wordsOf(shelf, file, ({ open }) => open)(held);
    if (word === null) return [];
    const isSo = word.text !== null && alike(word.text, text.n);
    return [
      {
        file: traveling(fileIn(shelf, file.n), file.from.cut),
        says: word.did === "reads" ? (isSo ? "read_so" : "otherwise") : word.did,
        stands: standsTo(file, itself),
      },
    ];
  });
  const { of, by } = row.amendment;
  const amends: C.RowExtract["amendment"]["of"] = of === null || of === "not_held" ? (of as "not_held" | null) : "held";
  return accept({
    is: "register_extract",
    row: held.row,
    registerId: kept.register as C.RegisterId,
    register: thenIn(shelf, text.described),
    cells: cited.map((cell, at) => {
      const column = there(kept.columns[named.from - 1 + at], "a column");
      return { heading: column.heading, written: cellShown(column, cell).written };
    }),
    source: traveling(fileIn(shelf, text.file), itself.from.cut),
    line: text.fileLine,
    kept: there(kept.sha256, "the kept file's digest") as C.RowExtract["kept"],
    leftOut: kept.leftOut,
    standing: row.standing,
    laterVersion: !alike(there(runs[0], "a version").text, text.n),
    says,
    amendment: { of: amends, by: by.length },
    names: [
      ...new Set(
        namesIn(
          cited.filter(({ role }) => role.holds === "name"),
          false,
        ),
      ),
    ],
    useLimit: row.useLimit,
  });
};

// ---- a number in a row ----

// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export async function matchRun(
  state: State,
  ctx: CallContext,
  { row: asked, heading, entity }: ArgsOf<typeof C.matchRow>,
): Promise<AnswerOf<typeof C.matchRow>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const found = await shelved(state, ctx, asked);
  if (!found.ok) return found;
  const { row, shelf } = found.value;
  const { latest } = await oneRow(shelf, row);
  if (latest.heldFrom !== null) return refuse("row_held");
  const at = latest.cells.findIndex((cell) => headingForm(cell.heading) === headingForm(heading));
  const cell = latest.cells[at];
  const value = (cell?.written ?? "").trim();
  if (cell === undefined || cell.role.holds !== "identifier" || value === "") return refuse("not_an_identifier");
  if (cell.role.space === null) return refuse("name_alone");
  const { text } = there(historyIn(shelf, row).runs[0], "a version");
  const one = `${lettersOf(at + 1)}${there(shelf.ready.texts.get(text), "a text").line}`;
  const added = await call(state.given.ops, ctx, addIdentifier, {
    entity,
    space: cell.role.space,
    value,
    valid: null,
    basis: {
      document: latest.document,
      extent: { kind: "sheet-cell", ref: `${SHEET}!${one}`, sheet: SHEET, cell: one },
    },
  });
  if (!added.ok) return added as AnswerOf<typeof C.matchRow>;
  return accept(await oneRow(await shelfFor(state, ctx, [row]), row));
}

// ---- a document that is a kept file ----

const keptHeld = (state: State, document: string): KeptRow | null => {
  const row = state.one(sql`SELECT * FROM ${KEPT_FILE} WHERE document = ${document} AND stands <> 'gone'`);
  return row === null ? null : keptOfRow(row);
};
/** One is known from capture's own commit, by how it arrived, so that nothing reads it into the text of the record before
 *  its rows are held here. */
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export const keptFileOf: typeof C.keptFileOf = (registers, document) => {
  const state = State.of(registers);
  const kept = keptHeld(state, document);
  if (kept !== null) return { kept: { register: kept.register as C.RegisterId, part: kept.part } };
  const isFiled = arrivalsOf(state.given.capturing, document).some(({ came }) => came === "register_part");
  return isFiled ? { kept: null } : null;
};

/** The registers whose rows stand in a document, or came from it. */
function registersOf(state: State, document: Id<string>): readonly string[] {
  const kept = state.rows(sql`SELECT register FROM ${KEPT_FILE} WHERE document = ${document}`);
  const source = state.rows(sql`SELECT DISTINCT register FROM ${FILE} WHERE document = ${document}`);
  const meant = state
    .rows(sql`SELECT register, sha256 FROM ${MEANT}`)
    .filter(({ sha256 }) =>
      holdersOf(state.given.capturing, String(sha256) as never).some((holder) => holder.document === document),
    );
  return [...new Set([...kept, ...source, ...meant].map(({ register }) => String(register)))];
}

// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const rowPlaces: typeof C.rowPlaces = (registers) => {
  const state = State.of(registers);
  return {
    holds: (document) => keptFileOf(registers, document) !== null,
    size: (document) => {
      const kept = keptHeld(state, document);
      return kept === null || kept.redacted !== null ? null : { rows: kept.lines, columns: kept.columns.length };
    },
    cells: async (ctx, document, first, last) => {
      const kept = keptHeld(state, document);
      if (kept === null || !heldAndVisible(state.given.record, ctx, document).ok) return refuse("document_unknown");
      if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last)) return refuse("not_a_row");
      if (first < 1 || last < first || first > kept.lines) return refuse("not_a_row");
      if (closedFor(state, kept) !== null) return refuse("row_held");
      const upTo = Math.min(last, kept.lines, first + 9999);
      // A line whose row was removed has no cells, though the file's copy still waits to take its place.
      const texts = state
        .rows(
          sql`SELECT t.* FROM ${TEXT} t WHERE t.kept = ${kept.n} AND t.line BETWEEN ${first} AND ${upTo} AND EXISTS (SELECT 1 FROM ${SAY} s WHERE s.text = t.n) ORDER BY t.line`,
        )
        .map(textRow);
      const byLine = new Map(texts.map((text) => [text.line, text]));
      const lines: number[] = [];
      let bytes = 0;
      for (let line = first; line <= upTo; line += 1) {
        bytes += byLine.get(line)?.bytes ?? 0;
        if (lines.length > 0 && bytes > ROWS_ANSWER_MAX) break;
        lines.push(line);
      }
      const read = await cellsOf(
        state,
        lines.flatMap((line) => byLine.get(line) ?? []),
      );
      const blank = kept.columns.map(() => "");
      const answer: string[][] = [];
      for (const line of lines) {
        const text = byLine.get(line);
        const cells = text === undefined ? blank : read.get(text.n)?.map(({ written }) => written);
        if (cells === undefined) return refuse("row_held");
        answer.push(line === 1 ? kept.columns.map(({ heading }) => heading) : [...cells]);
      }
      return accept(answer);
    },
    limitOn: (document) => {
      const limits = registersOf(state, document).flatMap((register) => limitOf(state, register) ?? []);
      return limits.find(({ limit }) => limit !== null) ?? limits[0] ?? null;
    },
  };
};

/** What rests on a document that is to be limited to projects: the kept files with rows taken from it, which are the
 *  whole team's, and what is being kept of it, named by the document it comes from. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const registersResting: typeof C.registersResting = (registers) => {
  const state = State.of(registers);
  return (documents) => {
    const ask = (statement: Parameters<State["rows"]>[0]) => state.rows(statement);
    const kept = rowsIn(
      ask,
      documents,
      (list) =>
        sql`SELECT DISTINCT k.document FROM ${KEPT_FILE} k JOIN ${FILE} f ON f.n = k.file WHERE k.document IS NOT NULL AND k.stands <> 'gone' AND f.document IN (SELECT value FROM json_each(${list}))`,
    );
    const meant = [FILE, FILE_ALONE].flatMap((file) =>
      rowsIn(
        ask,
        documents,
        (list) =>
          sql`SELECT DISTINCT f.document FROM ${MEANT} m JOIN ${file} f ON f.n = m.file WHERE f.document IN (SELECT value FROM json_each(${list}))`,
      ),
    );
    return [...kept, ...meant].map(({ document }) => String(document) as Id<string>);
  };
};
