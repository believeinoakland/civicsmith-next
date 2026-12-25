// Two files of the same data set side by side: what each says of a row, and how the row differs between them.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { REGISTERS_PAGE_MAX } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { ROWS_ANSWER_MAX } from "./bounds.ts";
import { dateOf, type FileRow, filesOf, orderIn, placedAs, tellFile, worldOf } from "./files.ts";
import { type Did, until, type World } from "./history.ts";
import { alikeIn, covers, hasSaidAll, type Pass, type RowRow, rowOf, spoke } from "./moving.ts";
import { laterOf } from "./order.ts";
import { bytesOf, historyIn, registerRows, type Shelf, shelfFor, versionOf, worldIn } from "./rows.ts";
import { seenFile } from "./settling.ts";
import { numberAt, positionAt, type State } from "./state.ts";
import { PASS, ROW, SAY, SETTLED } from "./tables.ts";
import { cellsOf } from "./texts.ts";
import { accept, jsonOf, limitOf, refuse, there } from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T extends JsonValue, infer _C, infer _N> ? A : never;
type AnswerOf<O> = O extends Op<infer _A, infer T, infer K, infer _N> ? Outcome<T, K, OffendingItems> : never;

/** What a file says of a row, by which text where it has it (`null` where that went with an expunged document); and
 *  whether that is told to every member. */
export type Word = { readonly did: Exclude<Did, "unkept">; readonly text: number | null; readonly isOpen: boolean };

/** What tells the word of one file on the rows of a shelf: of the readings that every member may know, and with a call
 *  of those that call sees. */
export function wordsOf(shelf: Shelf, file: FileRow, ctx: CallContext | null): (row: RowRow) => Word | null {
  const { state, ready } = shelf;
  const seen = new Set(state.importsSeen(ctx, file.register).map(({ last }) => last?.reading as string | undefined));
  const isSeen = (pass: Pass): boolean =>
    pass.open || (ctx !== null && (seen.has(pass.reading) || state.askedOf(pass.reading, file.sha256)?.open === true));
  let own: World | null = null;
  /** Where the file stands: as every member may know, or where it would were it one by which something goes. */
  const worldWith = (world: World): World => {
    if (world.has(file.n)) return world;
    own ??= placedAs([...filesOf(state, file.data).filter((one) => world.has(one.n)), file]);
    return own;
  };
  return (row) => {
    const said = ready.says.get(row.n) ?? [];
    const written = said.find((say) => say.file === file.n && say.did !== "unkept");
    if (written !== undefined) return { did: written.did as Word["did"], text: written.text, isOpen: true };
    const world = worldIn(shelf, row);
    if (world.has(file.n) && spoke(state, ready, row, file.n)) return asBefore(said, world, file.n, true);
    const passes = (ready.passes.get(file.data)?.get(file.n) ?? []).filter(isSeen).sort((a, b) => +b.open - +a.open);
    for (const pass of passes) {
      if (row.came < pass.listed) {
        if (pass.open || row.known > pass.upto || !covers(state, ready, row.n, pass, file.sha256)) continue;
        const itself = worldWith(world);
        const word = hasMovedSince(state, row, file, itself, pass.listed)
          ? null
          : asBefore(said, itself, file.n, false);
        if (word !== null) return word;
      } else if (hasSaidAll(pass)) {
        // It was compared to its end before the row came in, and would have brought it had it had it.
        const isWhole = pass.every && pass.keyed && pass.speaks === "whole" && !isKeyMet(state, row, file.n);
        if (isWhole) return { did: "gone", text: null, isOpen: pass.open };
        if (covers(state, ready, row.n, pass, file.sha256)) return { did: "not_found", text: null, isOpen: pass.open };
      }
    }
    return null;
  };
}
/** That a file found a row as it stood just before it. */
function asBefore(said: Parameters<typeof until>[0], world: World, file: number, isOpen: boolean): Word | null {
  const place = world.get(file) ?? null;
  if (place === null) return null;
  const { did, text } = until(said, world, place);
  return did === null || did === "unkept" ? null : { did, text: did === "reads" ? text : null, isOpen };
}
/** Whether anything before a file was said, or put elsewhere, since it was compared by a reading of which nothing is
 *  written: how the row stood then can't be told any more. */
// canon:8ghvb1 — Undetermined is a first-class answer
function hasMovedSince(state: State, row: RowRow, file: FileRow, world: World, listed: string): boolean {
  const place = world.get(file.n) ?? null;
  const since = state.rows(sql`SELECT file FROM ${SAY} WHERE row = ${row.n} AND at >= ${listed}`);
  if (since.some((say) => place === null || (world.get(Number(say.file)) ?? 0) < place)) return true;
  const inData = JSON.stringify([...world.keys()]);
  return (
    state.one(
      sql`SELECT 1 AS held FROM ${SETTLED} WHERE at >= ${listed} AND file IN (SELECT value FROM json_each(${inData})) LIMIT 1`,
    ) !== null
  );
}
/** Whether a file has other rows of the same key, so that it can't tell that this one is gone. */
const isKeyMet = (state: State, row: RowRow, file: number): boolean =>
  state.one(
    sql`SELECT 1 AS held FROM ${ROW} r JOIN ${SAY} s ON s.row = r.n WHERE r.data = ${row.data} AND r.known = ${row.known} AND r.n <> ${row.n} AND s.file = ${file} AND s.did = 'reads' LIMIT 1`,
  ) !== null;

/** What a row did from one file to another, by what each says of it; `null` where that is nothing, or can't be told. */
export function didBetween(
  first: Word | null,
  second: Word | null,
  alike: (a: number, b: number) => boolean,
): C.RowBetween["did"] | null {
  if (first === null || second === null) return null;
  if (first.did === "gone") return second.did === "reads" ? "added" : null;
  if (first.did !== "reads") return null;
  if (second.did !== "reads") return second.did;
  // Where the cells of one went, that it is written at all says that it read otherwise.
  if (first.text === null || second.text === null) return first.text === second.text ? null : "changed";
  return alike(first.text, second.text) ? null : "changed";
}

/** Two files that a call sees, of the same data; and which is the earlier, by their own dates. */
export function pairSeen(state: State, ctx: CallContext, first: string, second: string) {
  const [one, other] = [seenFile(state, ctx, first), seenFile(state, ctx, second)];
  if (one === null || other === null) return refuse("source_file_unknown");
  if (one.n === other.n || one.data !== other.data) return refuse("not_same_data");
  return accept({ first: one, second: other });
}
export function standsTo(a: FileRow, b: FileRow): "earlier" | "later" | "undetermined" {
  const [on, than] = [dateOf(a), dateOf(b)];
  const later = on === null || than === null ? null : laterOf(on, than);
  return later === null ? "undetermined" : later === "a" ? "later" : "earlier";
}

/** The rows that can differ between two files, a page of them: of two that stand in order, those of which a file after
 *  the earlier one, up to the later, says something, or that came in since the later one was read. */
const SCANNED = 500;
/** How many rows one answer looks through at most: a page may be short of its limit and not the last. */
const LOOKED_AT = 5000;
function candidates(state: State, a: FileRow, b: FileRow): (after: number) => readonly RowRow[] {
  const world = worldOf(state, a.data);
  const [one, other] = [world.get(a.n) ?? null, world.get(b.n) ?? null];
  if (one === null || other === null)
    return (after) =>
      state
        .rows(
          sql`SELECT * FROM ${ROW} WHERE data = ${a.data} AND into_row IS NULL AND n > ${after} ORDER BY n LIMIT ${SCANNED}`,
        )
        .map(rowOf);
  const [low, high] = one < other ? [one, other] : [other, one];
  const [earlier, later] = one < other ? [a.n, b.n] : [b.n, a.n];
  const between = [...world].flatMap(([n, at]) => (at !== null && at > low && at <= high ? [n] : []));
  const inBetween = JSON.stringify(between);
  return (after) =>
    state
      .rows(
        sql`SELECT * FROM ${ROW} r WHERE data = ${a.data} AND into_row IS NULL AND n > ${after}
          AND (came >= (SELECT min(p.listed) FROM ${PASS} p WHERE p.file = ${later})
            OR EXISTS (SELECT 1 FROM ${SAY} s WHERE s.row = r.n AND s.file IN (SELECT value FROM json_each(${inBetween})))
            OR EXISTS (SELECT 1 FROM ${SAY} s WHERE s.row = r.n AND s.file = ${earlier} AND s.did IN ('gone', 'not_found')))
          ORDER BY n LIMIT ${SCANNED}`,
      )
      .map(rowOf);
}

type Between = { readonly row: RowRow; readonly did: C.RowBetween["did"]; readonly first: Word; readonly second: Word };
/** Which of some rows differ between two files as a call may know it. */
export function differing(shelf: Shelf, ctx: CallContext, a: FileRow, b: FileRow, rows: readonly RowRow[]): Between[] {
  const alike = alikeIn(shelf.ready.texts);
  const [first, second] = [wordsOf(shelf, a, ctx), wordsOf(shelf, b, ctx)];
  return rows.flatMap((row) => {
    if (historyIn(shelf, row).runs.length === 0) return [];
    const [one, other] = [first(row), second(row)];
    const did = didBetween(one, other, alike);
    return did === null || one === null || other === null ? [] : [{ row, did, first: one, second: other }];
  });
}
/** The version of a row that a file has, as it is told among the row's versions. */
function runOf(shelf: Shelf, row: RowRow, file: FileRow, text: number) {
  const alike = alikeIn(shelf.ready.texts);
  const world = worldIn(shelf, row);
  const place = world.get(file.n) ?? null;
  const runs = historyIn(shelf, row).runs.filter((run) => alike(run.text, text));
  const run =
    place === null
      ? (runs.find(({ from }) => from === file.n) ?? runs[0])
      : (runs.find(({ from, order }) => order !== "out_of_order" && (world.get(from) ?? 0) <= place) ?? runs[0]);
  return { text, from: run?.from ?? file.n, order: run?.order ?? orderIn(world, file.n) ?? "earlier" };
}

// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
// canon:k96jgc — Following watches and captures, and never says what a change means
export async function betweenRun(
  state: State,
  ctx: CallContext,
  { first, second, which, after, limit }: ArgsOf<typeof C.rowsBetween>,
): Promise<AnswerOf<typeof C.rowsBetween>> {
  if (ctx.class === "assistant") return refuse("assisted_waits");
  const pair = pairSeen(state, ctx, first, second);
  if (!pair.ok) return pair;
  const [a, b] = [pair.value.first, pair.value.second];
  const list = jsonOf(["between", first, second, which]);
  const from = after === null ? accept(0) : numberAt(state, list, after);
  if (!from.ok) return from;
  const most = limitOf(limit, REGISTERS_PAGE_MAX);
  const next = candidates(state, a, b);
  const items: C.RowBetween[] = [];
  let [last, bytes, looked] = [from.value, 0, 0];
  let isEnded = false;
  const places = worldOf(state, a.data);
  const answer = () =>
    accept({
      items,
      next: isEnded ? null : positionAt(state, list, last),
      first: tellFile(state, ctx, a, places),
      second: tellFile(state, ctx, b, places),
      stands: standsTo(a, b),
      others: "not_told" as const,
    });
  while (looked < LOOKED_AT) {
    const rows = next(last);
    if (rows.length === 0) {
      isEnded = true;
      return answer();
    }
    looked += rows.length;
    const shelf = await shelfFor(state, ctx, rows, [], true);
    const found = differing(shelf, ctx, a, b, rows)
      .filter(({ did }) => did === which)
      .slice(0, most - items.length + 1);
    const told = await registerRows(
      shelf,
      found.map(({ row }) => row),
    );
    const texts = found.flatMap((one) => [one.first.text, one.second.text]);
    const cells = await cellsOf(
      state,
      texts.flatMap((text) => (text === null ? [] : [there(shelf.ready.texts.get(text), "a text")])),
    );
    for (const [at, { row, did, ...words }] of found.entries()) {
      const version = ({ did: says, text }: Word, file: FileRow): C.RowVersion | null =>
        says === "reads" && text !== null
          ? versionOf(shelf, runOf(shelf, row, file, text), cells.get(text) ?? null)
          : null;
      const [before, then] = [version(words.first, a), version(words.second, b)];
      const whole = there(told[at], "the row");
      bytes += [whole.latest, before, then].reduce((sum, one) => sum + (one === null ? 0 : bytesOf(one)), 0);
      if (items.length === most || (items.length > 0 && bytes > ROWS_ANSWER_MAX)) return answer();
      items.push({ row: whole, did, before, after: then, citable: words.first.isOpen && words.second.isOpen });
      last = row.n;
    }
    last = rows.at(-1)?.n ?? last;
  }
  return answer();
}
/** The files told to every member that say something of a row, but for one. */
export const othersOf = (state: State, data: number, but: number): readonly FileRow[] => {
  const world = worldOf(state, data);
  return filesOf(state, data).filter(({ n }) => n !== but && world.has(n));
};
