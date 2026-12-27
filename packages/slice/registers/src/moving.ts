// A row moved: the one function that writes how a row stands, with the feed and the source's status; and the jobs that
// move the rows of a part where files now stand elsewhere, or its key is another (`src/jobs.ts` does their steps).
import { recordSourceStatus } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type ExpungeGround, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { amends, isAlike, keyCells, knownBy } from "./cells.ts";
import { type FileRow, filesOf, worldOf } from "./files.ts";
import { asksNothing, type CellOf, meets } from "./filter.ts";
import { type Did, historyOf, type Say, TOLD, type Until, until, type World } from "./history.ts";
import { bump, numberOrNull, parsed, rowsIn, runIn, type State, tell, textOrNull } from "./state.ts";
import { DATA, JOB, KEPT_FILE, PASS, ROW, SAY, TEXT } from "./tables.ts";
import { cellsOf, closedFor, keptAt, type TextRow, textsAt } from "./texts.ts";
import { accept, grouped, headingForm, jsonOf, there } from "./values.ts";

export type RowRow = {
  readonly n: number;
  readonly row: C.RowId;
  readonly data: number;
  readonly known: C.RowKnown;
  readonly came: string;
  readonly standing: C.RowStanding["standing"];
  readonly since: string | null;
  readonly shown: number | null;
  readonly frozen: boolean;
  readonly into: number | null;
};
export const rowOf = (row: Row): RowRow => ({
  n: Number(row.n),
  row: String(row.row) as C.RowId,
  data: Number(row.data),
  known: String(row.known) as C.RowKnown,
  came: String(row.came),
  standing: String(row.standing) as C.RowStanding["standing"],
  since: textOrNull(row.since),
  shown: numberOrNull(row.shown),
  frozen: Number(row.frozen) === 1,
  into: numberOrNull(row.into_row),
});
/** The rows of some data that are known by one of these. */
export const rowsKnown = (state: State, data: number, known: readonly string[]): readonly RowRow[] =>
  rowsIn(
    (statement) => state.rows(statement),
    [...new Set(known)],
    (list) => sql`SELECT * FROM ${ROW} WHERE data = ${data} AND known IN (SELECT value FROM json_each(${list}))`,
  ).map(rowOf);

// ---- what is known of rows before they are moved ----

/** One reading of a file, as `pass` has it. */
export type Pass = {
  readonly file: number;
  readonly sha: string | null;
  readonly reading: string;
  readonly data: number;
  readonly open: boolean;
  readonly speaks: C.SpeaksFor;
  readonly every: boolean;
  readonly keyed: boolean;
  readonly listed: string;
  readonly upto: string;
  readonly owed: number;
};
export function passesOf(state: State, data: number): Map<number, Pass[]> {
  const shas = new Map(filesOf(state, data).map(({ n, sha256 }) => [n, sha256]));
  return grouped(
    state.rows(sql`SELECT * FROM ${PASS} WHERE data = ${data}`).map((row) => ({
      file: Number(row.file),
      sha: shas.get(Number(row.file)) ?? null,
      reading: String(row.reading),
      data: Number(row.data),
      open: Number(row.open) === 1,
      speaks: String(row.speaks) as C.SpeaksFor,
      every: Number(row.every) === 1,
      keyed: Number(row.keyed) === 1,
      listed: String(row.listed),
      upto: String(row.upto),
      owed: Number(row.owed),
    })),
    ({ file }) => file,
  );
}
/** That a file was compared to its end. */
export const ENDED = "~";
/** That a file was compared to its end and every row it brought was kept, so that what it hasn't is known. */
export const hasSaidAll = ({ upto, owed }: Pick<Pass, "upto" | "owed">): boolean => upto === ENDED && owed === 0;

/** What moving some rows rests on, read before the transaction that moves them, since cells are waited for: what each
 *  file says of them, their texts, the readings of their data, and, where some reading that every member may know asked
 *  by a filter, the cells of every version. */
export type Ready = {
  readonly says: Map<number, Say[]>;
  readonly texts: Map<number, TextRow>;
  readonly passes: ReadonlyMap<number, ReadonlyMap<number, readonly Pass[]>>;
  readonly cells: ReadonlyMap<number, readonly CellOf[] | null>;
};
export function saysOf(state: State, rows: readonly number[]): Map<number, Say[]> {
  const says = rowsIn(
    (statement) => state.rows(statement),
    rows,
    (list) => sql`SELECT * FROM ${SAY} WHERE row IN (SELECT value FROM json_each(${list}))`,
  );
  return grouped(
    says.map((say) => ({
      row: Number(say.row),
      file: Number(say.file),
      did: String(say.did) as Did,
      text: numberOrNull(say.text),
    })),
    ({ row }) => row,
  );
}
/** `forAll` reads the cells where a reading that not every member may know asked by a filter too. */
export async function readied(
  state: State,
  rows: readonly RowRow[],
  data: readonly number[],
  forAll = false,
): Promise<Ready> {
  const says = saysOf(
    state,
    rows.map(({ n }) => n),
  );
  const texts = textsAt(
    state,
    [...says.values()].flat().flatMap(({ text }) => (text === null ? [] : [text])),
  );
  const passes = new Map(data.map((one) => [one, passesOf(state, one)]));
  const isFiltered = [...passes.values()].some((all) =>
    [...all.values()].flat().some(({ open, every }) => (open || forAll) && !every),
  );
  return { says, texts, passes, cells: isFiltered ? await cellsOf(state, texts.values()) : new Map() };
}

/** Whether a reading's filter asks for a row, by any version held of it: `every` row there is, or one whose cells meet
 *  it. Of a row whose files are all out of use nothing is read. */
export function covers(state: State, ready: Ready, row: number, pass: Pass): boolean {
  if (pass.every) return true;
  const filter = state.askedOf(pass.reading, pass.sha)?.filter;
  if (filter === undefined) return false;
  if (asksNothing(filter)) return true;
  return (ready.says.get(row) ?? []).some(({ text }) => {
    const cells = text === null ? null : (ready.cells.get(text) ?? null);
    return cells !== null && meets(filter, cells) === true;
  });
}
/** Whether a file is told to have found a row as it stood, though nothing is written of it: by a reading that every
 *  member may know, which listed the row, held already then, and compared it. One that found it otherwise, though that
 *  isn't kept yet, says nothing until it is. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const spoke = (state: State, ready: Ready, row: RowRow, file: number): boolean =>
  !(ready.says.get(row.n) ?? []).some((say) => say.file === file && say.did === "unkept") &&
  (ready.passes.get(row.data)?.get(file) ?? []).some(
    (pass) => pass.open && row.came < pass.listed && row.known <= pass.upto && covers(state, ready, row.n, pass),
  );
/** What a file that has a place is told to say of a row, written or not; `null` where it says nothing. */
export function wordOf(state: State, ready: Ready, row: RowRow, file: number, world: World): Until | null {
  const says = ready.says.get(row.n) ?? [];
  const written = says.find((say) => say.file === file && say.did !== "unkept");
  if (written !== undefined) return { did: written.did, text: written.text, standing: null };
  const place = world.get(file) ?? null;
  return place !== null && spoke(state, ready, row, file) ? until(says, world, place) : null;
}
/** By which of some keys a file has a row held, but for one row, as some of its readings tell: of those it can't tell
 *  that a row is gone. Asked of readings that asked for every row there is, so that no cell need be read. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function keysMet(
  state: State,
  data: number,
  file: number,
  known: readonly string[],
  world: World,
  passes: readonly Pass[],
  but: number | null = null,
): ReadonlySet<string> {
  const rows = rowsKnown(state, data, known).filter(({ n }) => n !== but);
  const says = saysOf(
    state,
    rows.map(({ n }) => n),
  );
  const ready: Ready = {
    says,
    texts: new Map(),
    passes: new Map([[data, new Map([[file, passes]])]]),
    cells: new Map(),
  };
  const has = (row: RowRow): boolean =>
    (says.get(row.n) ?? []).some((say) => say.file === file && say.did === "unkept") ||
    wordOf(state, ready, row, file, world)?.did === "reads";
  return new Set(rows.filter(has).map((row) => row.known));
}

// ---- a row moved ----

/** A run of moves in one transaction: `source` says that what is told comes of a later file, so that the files a row
 *  stands in are modified at their source. */
export type Moving = {
  readonly state: State;
  readonly tx: Transaction;
  readonly ctx: CallContext;
  readonly register: string;
  readonly at: Instant;
  readonly source: boolean;
  readonly ready: Ready;
  readonly modified: Set<string>;
};
/** Where the files of a row's data stood and now stand; which of them moved, came or went; and what a file is found to
 *  say of the row now, `isOpen` where every member may know that reading. */
export type Move = {
  readonly before: World;
  readonly after: World;
  readonly changed: readonly number[];
  readonly finding: (Say & { readonly isOpen: boolean }) | null;
  readonly isNew: boolean;
};
export const alikeIn =
  (texts: ReadonlyMap<number, TextRow>) =>
  (a: number, b: number): boolean => {
    const [one, other] = [texts.get(a), texts.get(b)];
    return a === b || (one !== undefined && other !== undefined && isAlike(one, other));
  };

export function writeSay(m: Pick<Moving, "tx" | "ready" | "at">, row: number, say: Say): void {
  const says = (m.ready.says.get(row) ?? []).filter(({ file }) => file !== say.file);
  m.ready.says.set(row, [...says, say]);
  runIn(
    m.tx,
    sql`INSERT INTO ${SAY} (row, file, did, text, at) VALUES (${row}, ${say.file}, ${say.did}, ${say.text}, ${m.at}) ON CONFLICT (row, file) DO UPDATE SET did = excluded.did, text = excluded.text, at = excluded.at`,
  );
}

/** Writes what a file said of a row by nothing being written, where it did; whether it says anything. */
export function writeImplied(
  m: Pick<Moving, "state" | "tx" | "ready" | "at">,
  row: RowRow,
  file: number,
  world: World,
) {
  const says = m.ready.says.get(row.n) ?? [];
  if (says.some((say) => say.file === file && say.did !== "unkept")) return true;
  const was = wordOf(m.state, m.ready, row, file, world);
  if (was === null) return false;
  if (was.did !== null) writeSay(m, row.n, { file, did: was.did, text: was.did === "reads" ? was.text : null });
  return true;
}
/** Writes what the files that move said of a row by nothing being written, and what the next to speak after each did. */
function writeSaid(m: Moving, row: RowRow, { before, after, changed, finding }: Omit<Move, "isNew">): void {
  const nextAfter = (world: World, file: number): void => {
    const place = world.get(file) ?? null;
    if (place === null) return;
    const next = [...world].filter(
      ([other, at]) => at !== null && at > place && !changed.includes(other) && other !== finding?.file,
    );
    next.sort(([, a], [, b]) => (a as number) - (b as number));
    for (const [other] of next) if (writeImplied(m, row, other, before)) return;
  };
  for (const file of changed) writeImplied(m, row, file, before);
  for (const file of changed) nextAfter(before, file);
  for (const file of finding === null ? changed : [...changed, finding.file]) nextAfter(after, file);
}

/** The one function that moves a row. What files said of it stays theirs: before one comes, goes or takes another place,
 *  what it said of the row by nothing being written, and what the next to speak said so, is written. Then the row stands
 *  as all of them say in the order they have now; and where its last version or its standing is another by it, that is
 *  told, its files are modified at their source, and nothing else is. */
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
export function restate(m: Moving, row: RowRow, move: Move): readonly C.RowMoved["did"][] {
  const { state, tx, ready } = m;
  const { after, finding, isNew } = move;
  const saysNow = (): readonly Say[] => ready.says.get(row.n) ?? [];
  if (!isNew) writeSaid(m, row, move);
  const alike = alikeIn(ready.texts);
  if (finding !== null) {
    const place = after.get(finding.file) ?? null;
    const was = until(saysNow(), after, place);
    const isSame =
      place !== null &&
      was.did === finding.did &&
      (finding.did !== "reads" || (was.text !== null && finding.text !== null && alike(was.text, finding.text)));
    const isUntold = !finding.isOpen || spoke(state, ready, row, finding.file);
    const isWritten = saysNow().some((say) => say.file === finding.file && say.did !== "unkept");
    if (isWritten || !isSame || !isUntold)
      writeSay(m, row.n, { file: finding.file, did: finding.did, text: finding.text });
  }
  const history = historyOf(saysNow(), after, alike);
  const shown = history.runs[0]?.text ?? null;
  if (shown === null) return [];
  const standing = row.frozen ? "not_read" : history.standing;
  const told: C.RowMoved["did"][] = [];
  if (!isNew && row.shown !== null && !alike(row.shown, shown)) told.push("changed");
  if (!isNew && !row.frozen && row.standing !== "not_read" && standing !== "not_read") {
    const moved = TOLD[row.standing][standing];
    if (moved !== null && !(moved === "came_back" && told.length > 0)) told.push(moved);
  }
  if (standing !== row.standing || shown !== row.shown) {
    const since = standing === "stands" ? null : standing === row.standing && !isNew ? row.since : m.at;
    runIn(tx, sql`UPDATE ${ROW} SET standing = ${standing}, since = ${since}, shown = ${shown} WHERE n = ${row.n}`);
  }
  for (const did of told) tell(tx, m.register, row.row, did, m.at);
  if (m.source && told.some((did) => did !== "came_back"))
    markModified(m, row.n, after, shown, told.includes("changed"));
  return told;
}

/** Sets the documents a row stood in as modified at their source, but for the one that has what it reads as now. */
function markModified(m: Moving, row: number, world: World, shown: number, isChanged: boolean): void {
  const kept = (m.ready.says.get(row) ?? []).flatMap(({ file, did, text }) =>
    did === "reads" && text !== null && world.has(file) && !(isChanged && text === shown)
      ? [there(m.ready.texts.get(text), "a text").kept]
      : [],
  );
  const now = isChanged ? m.ready.texts.get(shown)?.kept : null;
  for (const n of new Set(kept)) {
    if (n === now) continue;
    const [file] = runIn(m.tx, sql`SELECT document FROM ${KEPT_FILE} WHERE n = ${n}`);
    const document = textOrNull(file?.document);
    if (document === null || m.modified.has(document)) continue;
    m.modified.add(document);
    // One that was expunged meanwhile has no source to tell of.
    recordSourceStatus(m.state.given.capturing, m.tx, m.ctx, document as Id<string>, "modified");
  }
}

// ---- rows of a part moved in parts ----

/** What is left to do to the rows of a part, in the order they are known in. `files`: some files stand elsewhere, so
 *  each row is moved from where they stood (`stood`, whole for each data concerned) to where they stand; `moved` is a
 *  file that covers something else since; `done` the rows moved ahead of their turn. `key`: each row is to be known by
 *  another key, the last place being a row's number; first, while `isCut`, what files whose reading was cut said of rows
 *  by nothing being written is written, since how far each came was told by the old key. `given`: files that their
 *  source gave again, each to say what the first of the same bytes said (`src/given.ts`). `bar`: documents were expunged, and the rows that stood in each,
 *  one after another, get their marks (`Barring`). */
export type Job =
  | {
      readonly job: "files";
      readonly stood: readonly (readonly [data: number, files: readonly (readonly [number, number | null])[]])[];
      readonly changed: readonly number[];
      readonly moved: { readonly file: number; readonly from: number; readonly to: number } | null;
      readonly source: boolean;
      readonly done: readonly string[];
    }
  | { readonly job: "given"; readonly of: readonly GivenAgain[] }
  | { readonly job: "key"; readonly key: readonly string[]; readonly isCut: boolean }
  | { readonly job: "bar"; readonly of: readonly Barring[] };
/** A file that its source gave again (`file`), the file of the same bytes it gave before (`as`), and by which reading. */
export type GivenAgain = {
  readonly file: number;
  readonly as: number;
  readonly reading: string;
  readonly open: boolean;
};
/** A document that was expunged: a kept file, or one that rows were read from; on what ground, by whom and when. */
export type Barring = {
  readonly kept: number | null;
  readonly file: number | null;
  readonly ground: ExpungeGround;
  readonly by: Actor;
  readonly at: Instant;
};
export type Standing = { readonly register: string; readonly part: string; readonly job: Job; readonly upto: string };
/** What is left to do to a part's rows, or of one kind; what was expunged comes first. */
export function jobOf(state: State, register: string, part: string, kind: Job["job"] | null = null): Standing | null {
  const row = state.one(
    sql`SELECT job, upto FROM ${JOB} WHERE register = ${register} AND part = ${part} AND (${kind} IS NULL OR kind = ${kind}) ORDER BY kind LIMIT 1`,
  );
  return row === null ? null : { register, part, job: parsed(row.job), upto: String(row.upto) };
}
export const setJob = (tx: Transaction, register: string, part: string, job: Job, upto: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${JOB} (register, part, kind, job, upto) VALUES (${register}, ${part}, ${job.job}, ${jsonOf(job)}, ${upto}) ON CONFLICT (register, part, kind) DO UPDATE SET job = excluded.job, upto = excluded.upto`,
  );

/** Where the files stand that a row goes by: as they stood, where files of its part were moved and its turn hasn't come,
 *  so that each row is moved whole or not at all. */
export function worldFor(state: State, register: string, part: string): (row: RowRow) => World {
  const standing = jobOf(state, register, part, "files");
  const now = new Map<number, World>();
  const current = (data: number): World => {
    const held = now.get(data) ?? worldOf(state, data);
    now.set(data, held);
    return held;
  };
  if (standing === null || standing.job.job !== "files") return ({ data }) => current(data);
  const { job, upto } = standing;
  const stood = new Map<number, World>(job.stood.map(([data, files]) => [data, new Map(files)]));
  return (row) => (isMoved(row, upto, job) ? current(row.data) : (stood.get(row.data) ?? current(row.data)));
}
const isMoved = ({ known, row }: RowRow, upto: string, { done }: Extract<Job, { job: "files" }>): boolean =>
  known <= upto || done.includes(row);
/** The data whose row has what was kept from a file: what the file covers now, but what it covered before until the
 *  row's turn has come. */
export function homeOf(state: State, { n, register, part, data }: FileRow): (row: RowRow) => number {
  const standing = jobOf(state, register, part, "files");
  if (standing === null || standing.job.job !== "files" || standing.job.moved?.file !== n) return () => data;
  const { job, upto } = standing;
  const { from } = standing.job.moved;
  return (row) => (isMoved(row, upto, job) ? data : from);
}

export const AT_A_TIME = 500;
/** Whether the job stands where it did as its rows were read. */
export const isStill = (state: State, was: Standing): boolean =>
  jsonOf(jobOf(state, was.register, was.part, was.job.job)) === jsonOf(was);
export const endJob = (tx: Transaction, { register, part, job }: Standing): void =>
  void runIn(tx, sql`DELETE FROM ${JOB} WHERE register = ${register} AND part = ${part} AND kind = ${job.job}`);
/** Leaves the rows of files that stand elsewhere to be moved. Where some are being moved already, all go on from where
 *  the files stood before either: what was written of a row on the way says the same when it is met again. */
export function leaveMoves(
  state: State,
  tx: Transaction,
  register: string,
  part: string,
  job: Extract<Job, { job: "files" }>,
): void {
  const standing = jobOf(state, register, part, "files")?.job;
  if (standing?.job !== "files") return setJob(tx, register, part, job, "");
  const stood = new Map([...job.stood, ...standing.stood].map((one) => [one[0], one]));
  const changed = [...new Set([...standing.changed, ...job.changed])];
  setJob(
    tx,
    register,
    part,
    { ...standing, stood: [...stood.values()], changed, source: standing.source || job.source, done: [] },
    "",
  );
}

export async function filesStep(
  state: State,
  ctx: CallContext,
  standing: Standing,
  job: Extract<Job, { job: "files" }>,
) {
  const { register, part, upto } = standing;
  const data = job.stood.map(([one]) => one);
  const next = state
    .rows(
      sql`SELECT DISTINCT known FROM ${ROW} WHERE data IN (SELECT value FROM json_each(${JSON.stringify(data)})) AND known > ${upto} ORDER BY known LIMIT ${AT_A_TIME}`,
    )
    .map(({ known }) => String(known));
  const rows = data.flatMap((one) => rowsKnown(state, one, next));
  const ready = await readied(state, rows, data);
  state.transact(ctx, (tx) => {
    if (!isStill(state, standing)) return accept(false);
    const m: Moving = { state, tx, ctx, register, at: state.instant(), source: job.source, ready, modified: new Set() };
    const stood = new Map<number, World>(job.stood.map(([one, files]) => [one, new Map(files)]));
    const stands = new Map(data.map((one) => [one, worldOf(state, one)]));
    const move = (row: RowRow, to = row.data): Move => ({
      before: there(stood.get(row.data), "where the files stood"),
      after: there(stands.get(to), "where the files stand"),
      changed: job.changed,
      finding: null,
      isNew: false,
    });
    for (const group of grouped(rows, ({ known }) => known).values()) {
      const left = job.moved === null ? group : recover(m, group, job.moved, move);
      for (const row of left) if (row.into === null) restate(m, row, move(row));
    }
    const last = next.at(-1);
    if (last === undefined) endJob(tx, standing);
    else setJob(tx, register, part, job, last);
    bump(tx, register, part);
    return accept(true);
  });
}

/** What was kept of rows from a file that covers something else goes to the rows of the same key in the other data, and
 *  what the file said here stays written, so that it holds again if the file is corrected back. Answers the rows that
 *  this left to be moved like any other. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
function recover(
  m: Moving,
  group: readonly RowRow[],
  { file, from, to }: { readonly file: number; readonly from: number; readonly to: number },
  move: (row: RowRow, to?: number) => Move,
): readonly RowRow[] {
  const { state, tx, ready, register, at } = m;
  const alike = alikeIn(ready.texts);
  const textOf = (row: RowRow): number | null =>
    (ready.says.get(row.n) ?? []).find((say) => say.file === file && say.did === "reads")?.text ?? null;
  /** The other files that have a row, or had it while they covered these data. */
  const othersOf = (row: RowRow): readonly number[] =>
    (ready.says.get(row.n) ?? []).flatMap((say) =>
      say.file !== file && say.did === "reads" && say.text !== null ? [say.file] : [],
    );
  const hasOthers = (row: RowRow): boolean => othersOf(row).some((one) => move(row).after.has(one));
  const likest = (rows: readonly RowRow[], text: number): RowRow | undefined =>
    rows.find((one) => textOf(one) === text) ??
    rows.find((one) => one.shown !== null && alike(one.shown, text)) ??
    (going.length === 1 && rows.length === 1 ? rows[0] : undefined);
  const other = group.filter((row) => row.data === to);
  const taken = new Set<number>();
  const settled = new Set<number>();
  const here = group.filter((row) => row.data === from && row.into === null);
  // What the files that stay said of a row by nothing being written stays theirs, and counts as they do.
  for (const row of here) writeSaid(m, row, move(row));
  // What was kept from the file goes; and a row that it alone had, by a text kept from one that left before it.
  const going = here.filter((row) => {
    const text = textOf(row);
    return text !== null && (ready.texts.get(text)?.file === file || !hasOthers(row));
  });
  for (const row of going) {
    settled.add(row.n);
    const text = textOf(row) as number;
    // One held there now has the key, before one whose id names another; one that is looked for no more only
    // where the file had it already.
    const free = other.filter((one) => !taken.has(one.n) && (!one.frozen || textOf(one) !== null));
    const target =
      likest(
        free.filter(({ into }) => into === null),
        text,
      ) ?? likest(free, text);
    const isElsewhere = hasOthers(row);
    const finding = { file, did: "reads", text, isOpen: true } as const;
    let goes: number | null = null;
    if (target !== undefined) {
      taken.add(target.n);
      settled.add(target.n);
      if (target.into !== null) runIn(tx, sql`UPDATE ${ROW} SET into_row = NULL WHERE n = ${target.n}`);
      restate(m, target, { ...move(target), finding });
      goes = target.n;
    } else if (isElsewhere) {
      const made = newRow(m, to, row.known, at);
      writeSay(m, made.n, finding);
      restate(m, made, { ...move(row, to), finding: null, isNew: true });
    } else if (othersOf(row).length > 0) {
      // A file that left before it had the row here too: the row waits here, for that one may be corrected back.
      const made = newRow(m, to, row.known, at, row.frozen);
      writeSay(m, made.n, finding);
      restate(m, made, { ...move(row, to), finding: null, isNew: true });
      if (row.frozen) runIn(tx, sql`UPDATE ${ROW} SET since = ${row.since} WHERE n = ${made.n}`);
      goes = made.n;
    }
    if (isElsewhere) restate(m, row, move(row));
    else if (goes === null) {
      runIn(tx, sql`UPDATE ${ROW} SET data = ${to} WHERE n = ${row.n}`);
      restate({ ...m, source: false }, row, { ...move(row, to), isNew: true });
    } else runIn(tx, sql`UPDATE ${ROW} SET into_row = ${goes} WHERE n = ${row.n}`);
    // Of one that stays too: a place in the file is another row's from here on.
    tell(tx, register, row.row, "period_corrected", at);
  }
  // A row of the other data that the file had, and whose id names another since, is held there again, by what the file
  // said of it then. Where its key came in there since, the row of that key has the file's word; but where the key is on
  // more than one row of either, only one that reads the same has it (`RowId`).
  const isOnlyOne = other.filter((one) => textOf(one) !== null).length === 1;
  const cameIn = (text: number): RowRow | undefined => {
    const held = other.filter((one) => !one.frozen && namedBy(state, one).length === 0);
    const reads = (one: RowRow): boolean =>
      (ready.says.get(one.n) ?? []).some((say) => say.text !== null && alike(say.text, text));
    const free = held.filter((one) => textOf(one) === null);
    return free.find(reads) ?? (isOnlyOne && held.length === 1 ? free[0] : undefined);
  };
  for (const row of other) {
    const text = textOf(row);
    const named = namedBy(state, row);
    const last = named.at(-1);
    // What went above has the file's word in these data already.
    if (text === null || last === undefined || named.some(({ n }) => going.some((went) => went.n === n))) continue;
    const inTo = named.find(({ data }) => data === to);
    const one = inTo ?? cameIn(text) ?? row;
    if (one !== row && textOf(one) !== null) continue;
    settled.add(one.n);
    runIn(tx, sql`UPDATE ${ROW} SET into_row = NULL WHERE n = ${one.n}`);
    if (one !== row && inTo === undefined) runIn(tx, sql`UPDATE ${ROW} SET into_row = ${one.n} WHERE n = ${row.n}`);
    restate(m, one, { ...move(one), finding: one === row ? null : { file, did: "reads", text, isOpen: true } });
    if (one.n !== last.n) tell(tx, register, last.row, "period_corrected", at);
  }
  return group.filter((row) => !settled.has(row.n));
}
/** The rows that a row's id names, one after another, as they are written now: none where it names its own. */
function namedBy(state: State, row: RowRow): readonly RowRow[] {
  const named: RowRow[] = [];
  for (let n: number | null = row.n; n !== null; ) {
    const next: Row | null = state.one(
      sql`SELECT * FROM ${ROW} WHERE n = (SELECT into_row FROM ${ROW} WHERE n = ${n})`,
    );
    if (next !== null) named.push(rowOf(next));
    n = next === null ? null : Number(next.n);
  }
  return named;
}
/** The row that one names now, and that any it names does (`RowId`). */
// canon:nnapet — The store is accretive
export function rootOf(state: State, row: RowRow): RowRow {
  let now = row;
  while (now.into !== null)
    now = rowOf(there(state.one(sql`SELECT * FROM ${ROW} WHERE n = ${now.into}`), "the row that an id names"));
  return now;
}
/** A row that comes in, of which nothing is said yet. */
export function newRow(
  m: Pick<Moving, "state" | "tx">,
  data: number,
  known: string,
  at: Instant,
  frozen = false,
): RowRow {
  const id = `row_${m.state.drawn().slice(0, 32)}`;
  const [made] = runIn(
    m.tx,
    sql`INSERT INTO ${ROW} (row, data, known, came, standing, frozen) VALUES (${id}, ${data}, ${known}, ${at}, 'stands', ${frozen ? 1 : 0}) RETURNING *`,
  );
  return rowOf(there(made, "the row"));
}

/** Rows known by another key from now on: each by its cells as it is shown, and one whose cells don't tell the key is
 *  looked for no more. A file that is still judged, or whose index is still made, is waited for: `false`, having done
 *  nothing, where the team's files can't be reached. */
// canon:nnapet — The store is accretive
export async function rekeyStep(
  state: State,
  ctx: CallContext,
  standing: Standing,
  job: Extract<Job, { job: "key" }>,
): Promise<boolean> {
  const { register, part } = standing;
  if (job.isCut) return await cutStep(state, ctx, standing, job);
  const rows = state
    .rows(
      sql`SELECT r.* FROM ${ROW} r JOIN ${DATA} d ON d.data = r.data WHERE d.register = ${register} AND d.part = ${part} AND r.n > ${Number(standing.upto)} ORDER BY r.n LIMIT ${AT_A_TIME}`,
    )
    .map(rowOf);
  const shown = textsAt(
    state,
    rows.flatMap((row) => (row.shown === null ? [] : [row.shown])),
  );
  const cells = await cellsOf(state, shown.values());
  const files = keptAt(
    state,
    [...shown.values()].map(({ kept }) => kept),
  );
  const isUnreached = (text: TextRow): boolean => {
    const kept = files.get(text.kept);
    return cells.get(text.n) === null && kept !== undefined && closedFor(state, kept) === null;
  };
  if (job.key.length > 0 && [...shown.values()].some(isUnreached)) return false;
  state.transact(null, (tx) => {
    if (!isStill(state, standing)) return accept(false);
    const at = state.instant();
    for (const row of rows) {
      const text = row.shown === null ? undefined : shown.get(row.shown);
      const written = text === undefined ? null : (cells.get(text.n)?.map((cell) => cell.written) ?? null);
      const columns = text === undefined ? [] : (files.get(text.kept)?.columns ?? []);
      const keyed =
        written === null
          ? [null]
          : keyCells(
              columns.map(({ heading }) => headingForm(heading)),
              written,
              job.key,
            );
      if (text !== undefined && job.key.length === 0)
        runIn(tx, sql`UPDATE ${ROW} SET known = ${knownBy(null, text.stated)} WHERE n = ${row.n}`);
      else if (written !== null && text !== undefined && !keyed.includes(null)) {
        const said = amends(columns, written, job.key);
        runIn(tx, sql`UPDATE ${ROW} SET known = ${knownBy(keyed as string[], "")} WHERE n = ${row.n}`);
        runIn(
          tx,
          sql`UPDATE ${TEXT} SET entry = ${said?.entry ?? null}, nth = ${said?.nth ?? null} WHERE n = ${text.n}`,
        );
      } else if (!row.frozen) {
        runIn(tx, sql`UPDATE ${ROW} SET frozen = 1, standing = 'not_read', since = ${at} WHERE n = ${row.n}`);
        if (row.into === null) tell(tx, register, row.row, "not_read", at);
      }
    }
    const last = rows.at(-1);
    if (last === undefined) {
      endJob(tx, standing);
      runIn(tx, sql`UPDATE ${DATA} SET keyed = ${keyText(job.key)} WHERE register = ${register} AND part = ${part}`);
    } else setJob(tx, register, part, job, String(last.n));
    bump(tx, register, part);
    return accept(true);
  });
  return true;
}
/** Writes what files whose reading was cut said of some rows by nothing being written, and in the end that such a
 *  reading tells no more of any. */
async function cutStep(state: State, ctx: CallContext, standing: Standing, job: Extract<Job, { job: "key" }>) {
  const { register, part, upto } = standing;
  const data = state
    .rows(sql`SELECT data FROM ${DATA} WHERE register = ${register} AND part = ${part}`)
    .map((row) => Number(row.data));
  const cut = new Map(
    data.map((one) => [
      one,
      [...passesOf(state, one)].flatMap(([file, all]) =>
        all.some(({ open, upto: last }) => open && last !== ENDED && last !== "") ? [file] : [],
      ),
    ]),
  );
  const isAny = [...cut.values()].some((files) => files.length > 0);
  const rows = !isAny
    ? []
    : state
        .rows(
          sql`SELECT * FROM ${ROW} WHERE data IN (SELECT value FROM json_each(${JSON.stringify(data)})) AND n > ${Number(upto)} AND into_row IS NULL AND frozen = 0 ORDER BY n LIMIT ${AT_A_TIME}`,
        )
        .map(rowOf);
  const ready = await readied(state, rows, data);
  state.transact(ctx, (tx) => {
    if (!isStill(state, standing)) return accept(false);
    const m = { state, tx, ready, at: state.instant() };
    for (const row of rows)
      for (const file of cut.get(row.data) ?? []) writeImplied(m, row, file, worldOf(state, row.data));
    const last = rows.at(-1);
    if (last !== undefined) setJob(tx, register, part, job, String(last.n));
    else {
      runIn(
        tx,
        sql`UPDATE ${PASS} SET upto = '' WHERE upto <> ${ENDED} AND data IN (SELECT value FROM json_each(${JSON.stringify(data)}))`,
      );
      setJob(tx, register, part, { ...job, isCut: false }, "0");
    }
    return accept(true);
  });
  return true;
}
/** The one form of a key, by which two are the same. */
export const keyText = (key: readonly string[]): string => jsonOf(key.map(headingForm));
