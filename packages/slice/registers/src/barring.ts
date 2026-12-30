// Rows whose cells went: with a file that was expunged, or with a row that a member removed. Whoever takes cells away
// comes through here, and only here are the marks written by which a row doesn't come in again.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { fileAt, worldOf } from "./files.ts";
import { historyOf } from "./history.ts";
import {
  AT_A_TIME,
  alikeIn,
  type Barring,
  endJob,
  isStill,
  type Moving,
  type Ready,
  type RowRow,
  readied,
  restate,
  rowOf,
  rowsKnown,
  type Standing,
  saysOf,
  setJob,
  wordOf,
  worldFor,
} from "./moving.ts";
import {
  barKeyDrawn,
  barsOf,
  bumpAll,
  moveKept,
  noteChanged,
  parsed,
  rowsIn,
  runIn,
  type State,
  tell,
} from "./state.ts";
import { BAR, EMPTIED, FILLED, FOUND, PASS, REMOVED, ROW, SAY, TEXT } from "./tables.ts";
import { type TextRow, textsAt, textsIn } from "./texts.ts";
import { accept, jsonOf } from "./values.ts";

/** An act or a step by which cells go: of which part, on what ground, by whom and when. */
export type Going = {
  readonly state: State;
  readonly tx: Transaction;
  readonly ctx: CallContext | null;
  readonly register: string;
  readonly part: string;
  readonly ground: ExpungeGround;
  readonly by: Actor;
  readonly at: Instant;
};

/** Writes the marks of rows, each by what tells it in its part and by its cells. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function bar(
  { state, tx, register, part }: Pick<Going, "state" | "tx" | "register" | "part">,
  rows: readonly { readonly known: string; readonly stated: string }[],
): void {
  const secret = barKeyDrawn(state, tx, register);
  for (const { known, stated } of rows)
    for (const one of barsOf(secret, part, known, stated))
      runIn(tx, sql`INSERT INTO ${BAR} (bar, register) VALUES (${one}, ${register}) ON CONFLICT DO NOTHING`);
}

/** Takes a row out of every table but the places its cells still stand at, and answers the ids that named it. */
export function takeOut(tx: Transaction, row: RowRow): readonly string[] {
  const named = runIn(
    tx,
    sql`WITH RECURSIVE named(n) AS (SELECT ${row.n} UNION SELECT r.n FROM ${ROW} r JOIN named ON r.into_row = named.n) SELECT n, row, data, known FROM ${ROW} WHERE n IN (SELECT n FROM named)`,
  );
  for (const { n = null } of named) {
    runIn(tx, sql`DELETE FROM ${SAY} WHERE row = ${n}`);
    runIn(tx, sql`DELETE FROM ${FOUND} WHERE row = ${n}`);
    runIn(tx, sql`DELETE FROM ${ROW} WHERE n = ${n}`);
  }
  // A reading that stopped at one of these had come as far as the row before it, of those held.
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  for (const { data = null, known = null } of named)
    runIn(
      tx,
      sql`UPDATE ${PASS} SET upto = coalesce((SELECT max(known) FROM ${ROW} WHERE data = ${data} AND known <= ${known}), '') WHERE data = ${data} AND upto = ${known}`,
    );
  return named.map((one) => String(one.row)).filter((id) => id !== row.row);
}

/** Rows lose some of their texts. One that has another left is looked for no more, and one that has none is removed, as
 *  every id that named it. The texts themselves stay until `dropTexts`. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function loseTexts(going: Going, lost: readonly TextRow[]): void {
  const { state, tx, register, part, ground, by, at } = going;
  const isLost = new Set(lost.map(({ n }) => n));
  const holding = rowsIn(
    (statement) => runIn(tx, statement),
    [...isLost],
    (list) => sql`SELECT DISTINCT row FROM ${SAY} WHERE text IN (SELECT value FROM json_each(${list}))`,
  ).map(({ row }) => Number(row));
  const rows = rowsIn(
    (statement) => runIn(tx, statement),
    holding,
    (list) => sql`SELECT * FROM ${ROW} WHERE n IN (SELECT value FROM json_each(${list}))`,
  ).map(rowOf);
  const says = saysOf(state, holding);
  const texts = textsAt(
    state,
    [...says.values()].flat().flatMap(({ text }) => (text === null ? [] : [text])),
  );
  const ready: Ready = { says, texts, passes: new Map(), cells: new Map() };
  const alike = alikeIn(texts);
  const world = worldFor(state, register, part);
  const m: Moving = {
    state,
    tx,
    ctx: going.ctx as CallContext,
    register,
    at,
    source: false,
    ready,
    modified: new Set(),
  };
  for (const row of rows) {
    const said = says.get(row.n) ?? [];
    const gone = [...new Set(said.flatMap(({ text }) => (text !== null && isLost.has(text) ? [text] : [])))];
    const left = said.flatMap(({ text }) => (text !== null && !isLost.has(text) ? [text] : []));
    bar(
      going,
      gone.map((text) => ({ known: row.known, stated: texts.get(text)?.stated ?? "" })),
    );
    // The same cells kept elsewhere are the same version, and stand.
    const instead = new Map(gone.map((text) => [text, left.find((one) => alike(one, text)) ?? null]));
    says.set(
      row.n,
      said.map((say) =>
        say.text !== null && isLost.has(say.text) ? { ...say, text: instead.get(say.text) ?? null } : say,
      ),
    );
    for (const [text, other] of instead) {
      runIn(tx, sql`UPDATE ${SAY} SET text = ${other} WHERE row = ${row.n} AND text = ${text}`);
      runIn(tx, sql`UPDATE ${FOUND} SET before = ${other} WHERE row = ${row.n} AND before = ${text}`);
      runIn(tx, sql`UPDATE ${FOUND} SET text = ${other} WHERE row = ${row.n} AND text = ${text}`);
    }
    if (row.into !== null) continue;
    const where = world(row);
    if (historyOf(says.get(row.n) ?? [], where, alike).runs.length > 0) freeze(m, row, where);
    else {
      const ids = [row.row, ...takeOut(tx, row)];
      for (const id of ids)
        runIn(
          tx,
          sql`INSERT INTO ${REMOVED} (row, register, ground, by_actor, at, ended, places, files, fed, into_row) VALUES (${id}, ${register}, ${jsonOf(ground)}, ${by}, ${at}, ${at}, '[]', '[]', 0, ${id === row.row ? null : row.row}) ON CONFLICT DO NOTHING`,
        );
      tellRemoved(tx, register, row.row, at);
    }
  }
}
/** Tells that a row was removed, once under each id that named it: whoever kept an older one than its own reads by that. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
function tellRemoved(tx: Transaction, register: string, row: string, at: Instant): void {
  const ids = runIn(tx, sql`SELECT row FROM ${REMOVED} WHERE row = ${row} OR into_row = ${row} ORDER BY into_row, row`);
  for (const { row: id } of ids) tell(tx, register, String(id), "removed", at);
}
/** A row that is looked for no more: it stands by the versions it has left. */
function freeze(m: Moving, row: RowRow, world: ReturnType<ReturnType<typeof worldFor>>): void {
  runIn(m.tx, sql`UPDATE ${ROW} SET frozen = 1 WHERE n = ${row.n}`);
  restate(m, { ...row, frozen: true }, { before: world, after: world, changed: [], finding: null, isNew: false });
  if (row.standing !== "not_read") tell(m.tx, m.register, row.row, "not_read", m.at);
}
/** Takes texts out for good, whose cells stand nowhere any more, and ends each removal that waited for the last, once for
 *  all the ids that named its row. */
export function dropTexts({ tx, register, at }: Going, lost: readonly TextRow[]): void {
  for (const { n } of lost) {
    runIn(tx, sql`DELETE FROM ${FILLED} WHERE text = ${n}`);
    runIn(tx, sql`DELETE FROM ${TEXT} WHERE n = ${n}`);
  }
  if (lost.length === 0) return;
  for (const row of runIn(
    tx,
    sql`SELECT row, places FROM ${REMOVED} WHERE register = ${register} AND ended IS NULL AND into_row IS NULL`,
  ))
    if (leftOf(tx, parsed(row.places)).length === 0) endRemoval(tx, register, String(row.row), at);
}
/** Notes the lines of a kept file whose cells a member's own copy has no more, and on what ground, for whoever cited one:
 *  of a row that was removed by itself, `removed` has its places. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function noteEmptied({ tx, ground, at }: Going, lost: readonly TextRow[]): void {
  for (const { kept, line } of lost)
    runIn(tx, sql`INSERT INTO ${EMPTIED} (kept, line, ground, at) VALUES (${kept}, ${line}, ${jsonOf(ground)}, ${at})`);
}
export type Place = readonly [kept: number, line: number];
/** Which places of a removed row still have its cells. */
export const leftOf = (tx: Transaction, places: readonly Place[]): readonly Place[] =>
  places.filter(
    ([kept, line]) => runIn(tx, sql`SELECT 1 AS held FROM ${TEXT} WHERE kept = ${kept} AND line = ${line}`).length > 0,
  );
export function endRemoval(tx: Transaction, register: string, row: string, at: Instant): void {
  runIn(tx, sql`UPDATE ${REMOVED} SET ended = ${at} WHERE row = ${row} OR into_row = ${row}`);
  tellRemoved(tx, register, row, at);
}

// ---- the marks of an expunged document's rows ----

/** Writes some of the marks of the first document expunged: of a kept file by its lines; of one that rows were read from
 *  by what tells them, whose cells stay in the file kept of it. */
export async function barStep(
  state: State,
  ctx: CallContext,
  standing: Standing,
  [first, ...others]: readonly Barring[],
): Promise<void> {
  const { register, part, upto } = standing;
  if (first === undefined) return void state.transact(null, (tx) => accept(endJob(tx, standing)));
  const page =
    first.kept === null
      ? await stoodIn(state, first.file ?? 0, upto)
      : { texts: textsIn(state, first.kept, Number(upto), AT_A_TIME), rows: [] };
  const last = first.kept === null ? page.rows.at(-1)?.known : page.texts.at(-1)?.line;
  state.transact(null, (tx) => {
    if (!isStill(state, standing)) return accept(false);
    const going: Going = { state, tx, ctx, register, part, ...first };
    if (first.kept !== null) {
      loseTexts(going, page.texts);
      dropTexts(going, page.texts);
    } else barStanding(going, page.rows);
    if (last !== undefined) setJob(tx, register, part, standing.job, String(last));
    else {
      if (first.kept !== null) moveKept(tx, first.kept, "barred");
      if (others.length === 0) endJob(tx, standing);
      else setJob(tx, register, part, { job: "bar", of: others }, "");
    }
    noteChanged(tx, register, state.instant());
    bumpAll(tx, register);
    return accept(true);
  });
}
type Stood = { readonly row: RowRow; readonly known: string; readonly texts: readonly TextRow[] };
/** The next rows of a file's data, each with the text that the file had it by, none where the file hadn't it. */
async function stoodIn(state: State, file: number, upto: string): Promise<{ texts: TextRow[]; rows: Stood[] }> {
  const data = fileAt(state, file)?.data ?? 0;
  const next = state
    .rows(
      sql`SELECT DISTINCT known FROM ${ROW} WHERE data = ${data} AND known > ${upto} ORDER BY known LIMIT ${AT_A_TIME}`,
    )
    .map(({ known }) => String(known));
  const rows = rowsKnown(state, data, next);
  const ready = await readied(state, rows, [data]);
  const world = worldOf(state, data);
  const stood = rows.map((row) => {
    const found = wordOf(state, ready, row, file, world);
    const text = found?.did === "reads" && found.text !== null ? ready.texts.get(found.text) : undefined;
    return { row, known: row.known, texts: text === undefined ? [] : [text] };
  });
  stood.sort((a, b) => (a.known < b.known ? -1 : 1));
  return { texts: [], rows: stood };
}
function barStanding(going: Going, rows: readonly Stood[]): void {
  const stood = rows.filter(({ texts }) => texts.length > 0);
  bar(
    going,
    stood.flatMap(({ known, texts }) => texts.map(({ stated }) => ({ known, stated }))),
  );
  freezeAll(
    going,
    stood.map(({ row }) => row),
  );
}
/** Has rows looked for no more, since a document they stood in was expunged. */
export function freezeAll(going: Going, rows: readonly RowRow[]): void {
  const { state, register, at } = going;
  const held = rows.filter((row) => row.into === null && !row.frozen);
  const says = saysOf(
    state,
    held.map(({ n }) => n),
  );
  const texts = textsAt(
    state,
    [...says.values()].flat().flatMap(({ text }) => (text === null ? [] : [text])),
  );
  const ready: Ready = { says, texts, passes: new Map(), cells: new Map() };
  const m: Moving = { ...going, ctx: going.ctx as CallContext, source: false, ready, modified: new Set() };
  const world = worldFor(state, register, going.part);
  for (const row of held) freeze({ ...m, at }, row, world(row));
}
/** Leaves the rows of an expunged document to get their marks, after those of any before it. */
export function leaveBarring(
  tx: Transaction,
  standing: Standing | null,
  register: string,
  part: string,
  one: Barring,
): void {
  const before = standing?.job.job === "bar" ? standing.job.of : [];
  setJob(tx, register, part, { job: "bar", of: [...before, one] }, standing?.upto ?? "");
}
