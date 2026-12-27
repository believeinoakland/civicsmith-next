// A reading, or a plan's count, as it is held: how one is begun, read back, moved on and ended. Every write of one goes
// through `moved`, in the turn that holds its claim, so that no write of an earlier turn fits once it was stopped.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import { appendLook } from "@civicsmith/slice-looks";
import {
  type ColumnLeftOut,
  type DataOf,
  type FileCovers,
  type FileDate,
  type FileOnceGone,
  type FileReadFrom,
  type FileSaid,
  type FileStanding,
  keptOf,
  noteRead,
  type ReadingId,
  type RegisterId,
  type RegisterRead,
  type RowFilter,
  type RowKnown,
  type SourceFileId,
} from "@civicsmith/slice-registers";
import { addressKey } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { letGo } from "./aside.ts";
import {
  CAN_BEGIN_ANEW,
  FAILURES_MOST,
  HOLDS_PART,
  moveOf,
  type RunEvent,
  type RunState,
  UNDER_WAY,
  WAITS_AFTER_FAILURE,
} from "./moves.ts";
import type { Confirmed, FileBeside, Stated } from "./settled.ts";
import type { Given } from "./source.ts";
import { runIn, running, type State } from "./state.ts";
import { COUNT, COUNT_FILE, READING, READING_FILE, WORK } from "./tables.ts";
import { must, orNothing, parsed, textOrNull, written } from "./values.ts";

export type RunKind = "reading" | "count";
export type EndedWhy = C.ReadingCut | { readonly why: "member_gone" };
export type Figures = {
  readonly bytes: number;
  readonly rows: number;
  /** Rows the filter asks for, and how many bytes their kept cells take as delimited text. */
  readonly wanted: number;
  readonly wantedBytes: number;
  readonly undetermined: number;
  readonly unread: number;
  readonly added: number;
  readonly changed: number;
  readonly behind: number;
  readonly gone: number;
  readonly notFound: number;
  readonly held: number;
  readonly passedOver: number;
};
export type NumberAsked = NonNullable<RowFilter["identifiers"]>[number];
/** How the source gave a file: the fetch, as a receipt of the rows kept from it tells it, the host, and what is asked
 *  by whether it has changed since. */
export type ServedBy = Pick<Given, "etag" | "lastModified" | "fetch" | "servedBy">;
/** Why a member brings in a file beside a better one; and, until the file is given and tells which it is, the files of its
 *  part that they saw then. */
export type ReasonGiven = {
  readonly reason: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly beside?: readonly FileBeside[];
};
export type RunFile = {
  readonly n: number;
  readonly part: string;
  readonly address: string | null;
  readonly number: NumberAsked | null;
  readonly confirmed: Confirmed | null;
  readonly stated: Stated | null;
  readonly reason: ReasonGiven | null;
  readonly said: FileSaid | null;
  /** What it is taken to hold, once it was opened; its covers are `null` where nobody says them, as only a count goes on. */
  readonly data: { readonly covers: FileCovers | null; readonly isConfirmed: boolean } | null;
  readonly dated: FileDate | null;
  readonly standing: FileStanding | null;
  readonly got: FileReadFrom | null;
  /** What is kept of where it came from once its document is expunged; `got` is `null` then. */
  readonly gone: FileOnceGone["from"] | null;
  readonly served: ServedBy | null;
  /** The file held that its source said it still is, `null` where it came. */
  readonly unchanged: SourceFileId | null;
  /** When the rows it is to look for were all listed. */
  readonly listed: Instant | null;
  readonly wasCut: boolean;
  readonly emptied: Readonly<Record<string, number>>;
  readonly leftOut: readonly { readonly heading: string; readonly why: ColumnLeftOut }[];
  readonly comparedTo: RowKnown | null;
  readonly figures: Figures;
};
export type Run = {
  readonly kind: RunKind;
  readonly run: string;
  readonly owner: string;
  readonly register: string;
  readonly stamp: string;
  readonly filter: RowFilter;
  readonly from: C.ImportFrom;
  readonly project: string | null;
  readonly by: Actor;
  /** Since when it is theirs: from its beginning, or from when they took it over. */
  readonly since: Instant;
  readonly because: "member_asked" | "watched";
  readonly began: Instant;
  readonly ended: Instant | null;
  readonly state: RunState;
  readonly file: number;
  /** How many files of rows it has kept. */
  readonly kept: number;
  readonly cut: EndedWhy | null;
  /** The instant of the turn of its import that a reading is, `null` for none. */
  readonly counted: Instant | null;
  readonly files: readonly RunFile[];
};
/** What a run under way works with. */
export type Working = {
  readonly read: RegisterRead;
  readonly headings: HeadingsHad | null;
  readonly given: Given | null;
  readonly place: string | null;
  readonly failures: number;
  readonly reached: number;
  readonly due: Instant;
  readonly waits: Awaited | null;
  readonly claimedUntil: Instant | null;
};
/** The headings a register has at an address of their own, and every address they came by. */
export type HeadingsHad = { readonly names: readonly string[] | null; readonly addresses: readonly string[] };
/** What would have a run that waits taken up before it is due. */
export type Awaited = "runs" | "browser" | "verdict";

const RUNS = { reading: READING, count: COUNT } as const;
const RUN_FILES = { reading: READING_FILE, count: COUNT_FILE } as const;
export const KINDS: readonly RunKind[] = ["reading", "count"];

const fileFrom = (row: Row): RunFile => {
  const n = (name: string): number => Number(row[name]);
  const from = orNothing<FileReadFrom | FileOnceGone["from"]>(row.got);
  const taken = orNothing<{ covers: FileCovers | null; isConfirmed: boolean }>(row.covers);
  return {
    n: n("n"),
    part: String(row.part),
    address: textOrNull(row.address),
    number: orNothing(row.number),
    confirmed: orNothing(row.confirmed),
    stated: orNothing(row.stated),
    reason: orNothing(row.reason),
    said: orNothing(row.said),
    data: taken,
    dated: orNothing(row.dated),
    standing: orNothing(row.standing),
    got: from === null || from.sha256 === null ? null : from,
    gone: from === null || from.sha256 !== null ? null : from,
    served: orNothing(row.served),
    unchanged: textOrNull(row.unchanged) as SourceFileId | null,
    listed: textOrNull(row.listed) as Instant | null,
    wasCut: n("was_cut") === 1,
    emptied: parsed(row.emptied),
    leftOut: parsed(row.left_out),
    comparedTo: textOrNull(row.compared_to) as RowKnown | null,
    figures: {
      bytes: n("bytes"),
      rows: n("rows"),
      wanted: n("wanted"),
      wantedBytes: n("wanted_bytes"),
      undetermined: n("undetermined"),
      unread: n("unread"),
      added: n("added"),
      changed: n("changed"),
      behind: n("behind"),
      gone: n("gone"),
      notFound: n("not_found"),
      // Of the rows found as they stood, those this very reading had marked or kept before are told as what it made them.
      held: Math.max(0, n("held") - n("again")),
      passedOver: n("passed_over"),
    },
  };
};
function runFrom(state: State, kind: RunKind, row: Row): Run {
  const run = String(row.run);
  return {
    kind,
    run,
    owner: String(row.owner),
    register: String(row.register),
    stamp: String(row.stamp),
    filter: parsed(row.filter),
    from: parsed(row.source),
    project: textOrNull(row.project),
    by: String(row.by_actor) as Actor,
    since: String(row.since) as Instant,
    because: String(row.because) as Run["because"],
    began: String(row.began) as Instant,
    ended: textOrNull(row.ended) as Instant | null,
    state: String(row.state) as RunState,
    file: Number(row.file),
    kept: Number(row.kept),
    cut: orNothing(row.cut),
    counted: textOrNull(row.counted) as Instant | null,
    files: state.rows(sql`SELECT * FROM ${RUN_FILES[kind]} WHERE run = ${run} ORDER BY n`).map(fileFrom),
  };
}
export function runOf(state: State, kind: RunKind, run: string): Run | null {
  const [row] = state.rows(sql`SELECT * FROM ${RUNS[kind]} WHERE run = ${run}`);
  return row === undefined ? null : runFrom(state, kind, row);
}
/** The last run of an import or a plan, `null` for none. */
export function lastRunOf(state: State, kind: RunKind, owner: string): Run | null {
  const [row] = state.rows(
    sql`SELECT * FROM ${RUNS[kind]} WHERE owner = ${owner} ORDER BY began DESC, run DESC LIMIT 1`,
  );
  return row === undefined ? null : runFrom(state, kind, row);
}
const underWayBy = (state: State, kind: RunKind, more: (row: Row) => boolean): readonly Run[] =>
  UNDER_WAY.flatMap((at) => state.rows(sql`SELECT * FROM ${RUNS[kind]} WHERE state = ${at} ORDER BY began`))
    .filter(more)
    .map((row) => runFrom(state, kind, row));
/** Every reading and count under way that meets what is asked. */
export const underWay = (state: State, more: (row: Row) => boolean = () => true): readonly Run[] =>
  KINDS.flatMap((kind) => underWayBy(state, kind, more));
export function workOf(state: State, run: string): Working | null {
  const [row] = state.rows(sql`SELECT * FROM ${WORK} WHERE run = ${run}`);
  if (row === undefined) return null;
  return {
    read: parsed(row.read),
    headings: orNothing(row.headings),
    given: orNothing(row.given),
    place: textOrNull(row.place),
    failures: Number(row.failures),
    reached: Number(row.reached),
    due: String(row.due) as Instant,
    waits: textOrNull(row.waits) as Awaited | null,
    claimedUntil: textOrNull(row.claimed_until) as Instant | null,
  };
}
export const isUnderWay = (run: Run): boolean => run.ended === null;
/** The file in hand: a run has one for as long as it goes on. */
export function fileInHand(run: Run): RunFile {
  const file = run.files[run.file];
  if (file === undefined) throw new TypeError(`register imports: ${run.run} has no file ${run.file}`);
  return file;
}

/** Whether an address is one that a run under way reads at: the file it has in hand, or its headings' address. What a
 *  redirect leads to is the source's own way to that file. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export function readsAt(state: State, run: Run): (address: string, reached: "asked" | "by_redirect") => boolean {
  const form = workOf(state, run.run)?.read.form;
  const headings = form?.as === "delimited" && form.headings.stand === "at_address" ? form.headings.address : null;
  const covered = [fileInHand(run).address, headings].flatMap((one) => (one === null ? [] : [addressKey(one)]));
  return (address, reached) => reached === "by_redirect" || covered.includes(addressKey(address));
}

// ---- beginning one ----

export type FileToRead = Pick<RunFile, "part" | "address" | "number" | "confirmed" | "stated" | "reason">;
export function beginRun(
  tx: Transaction,
  begun: Pick<
    Run,
    "kind" | "run" | "owner" | "filter" | "from" | "project" | "by" | "because" | "began" | "counted"
  > & {
    readonly read: RegisterRead;
    readonly files: readonly FileToRead[];
  },
): void {
  const { read, from } = begun;
  runIn(
    tx,
    sql`INSERT INTO ${RUNS[begun.kind]} (run, owner, register, stamp, filter, source, document, project, by_actor, since, because, began, counted, state, file) VALUES (${begun.run}, ${begun.owner}, ${read.register}, ${read.stamp}, ${JSON.stringify(begun.filter)}, ${JSON.stringify(from)}, ${from.at === "document" ? from.document : null}, ${begun.project}, ${begun.by}, ${begun.began}, ${begun.because}, ${begun.began}, ${begun.counted}, 'to_do', 0)`,
  );
  for (const [n, file] of begun.files.entries()) {
    runIn(
      tx,
      sql`INSERT INTO ${RUN_FILES[begun.kind]} (run, n, part, address, number, confirmed, stated, reason) VALUES (${begun.run}, ${n}, ${file.part}, ${file.address}, ${written(file.number)}, ${written(file.confirmed)}, ${written(file.stated)}, ${written(file.reason)})`,
    );
  }
  runIn(
    tx,
    sql`INSERT INTO ${WORK} (run, register, read, due) VALUES (${begun.run}, ${read.register}, ${JSON.stringify(read)}, ${begun.began})`,
  );
}

// ---- its turn ----

/** After longer than the platform would let a turn run. */
// canon:amzw46 — A claim carries its time and expires by itself
const CLAIM_MS = 15 * 60_000;
/** Takes a run in hand for one turn, answering the claim, or `null` where another turn has it. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export function claim(state: State, run: string): string | null {
  const mark = state.drawn(32);
  const now = state.instant();
  const taken = state.transact(null, (tx) => ({
    ok: true as const,
    value: runIn(
      tx,
      sql`UPDATE ${WORK} SET claim = ${mark}, claimed_until = ${state.instant(CLAIM_MS)} WHERE run = ${run} AND (claim IS NULL OR claimed_until <= ${now}) RETURNING run`,
    ).length,
  }));
  return taken.value === 1 ? mark : null;
}
export const unclaim = (state: State, run: string, mark: string): void =>
  void state.transact(null, (tx) => ({
    ok: true as const,
    value: runIn(tx, sql`UPDATE ${WORK} SET claim = NULL, claimed_until = NULL WHERE run = ${run} AND claim = ${mark}`),
  }));

/** What a move writes besides the state itself. */
export type Change = {
  readonly cut?: EndedWhy;
  /** From when it is to be taken up again; now, where left out. */
  readonly due?: Instant;
  readonly waits?: Awaited;
  /** A file of so many rows was kept. */
  readonly keeps?: number;
  /** The byte that follows the last that came of the file as its source stopped, `null` where none did. */
  readonly reached?: number | null;
  readonly given?: Given | null;
  readonly place?: string | null;
  readonly file?: Partial<Omit<RunFile, "n" | "part" | "figures">> & { readonly add?: Partial<Figures> };
  /** What is written with it, in the one transaction. */
  readonly also?: (tx: Transaction) => void;
};
/** The run is no longer in the turn or the state the write was made for: nothing is written. */
export class Outdated extends Error {}

/** Moves a run on by an event, in the caller's transaction; throws `Outdated` where a later turn or a stop came between.
 *  `mark` is the claim of the turn that writes, `null` for an act that ends or begins anew whatever is under way. */
export function movedIn(
  state: State,
  tx: Transaction,
  run: Run,
  mark: string | null,
  event: RunEvent,
  change: Change = {},
): RunState {
  const { kind } = run;
  const [held] = runIn(
    tx,
    sql`SELECT r.state, r.file, r.kept, w.claim, w.failures, w.reached FROM ${RUNS[kind]} r JOIN ${WORK} w ON w.run = r.run WHERE r.run = ${run.run}`,
  );
  if (held === undefined || held.state !== run.state || Number(held.file) !== run.file) throw new Outdated();
  if (mark !== null && held.claim !== mark) throw new Outdated();
  const kept = Number(held.kept) + (change.keeps === undefined ? 0 : 1);
  const move = moveOf({ kind, state: run.state, isLast: run.file === run.files.length - 1, hasKept: kept > 0 }, event);
  if (move === null) throw new TypeError(`register imports: ${event} doesn't fit a ${kind} that is ${run.state}`);
  const now = state.instant();
  writeFile(tx, run, change.file ?? {});
  if (change.keeps !== undefined)
    runIn(
      tx,
      sql`UPDATE ${RUN_FILES[kind]} SET kept_rows = kept_rows + ${change.keeps} WHERE run = ${run.run} AND n = ${run.file}`,
    );
  // What it marked stays marked, and is told as before: of a count nothing was, and what a member settled a file to
  // hold otherwise is judged as another's.
  if (move.anew || event === "stale")
    marksStay(tx, run, move.anew, kind === "reading" && event !== "settled_otherwise");
  if (move.anew) beginFileAnew(tx, run);
  else if (event === "stale" && run.state === "keeping") {
    // Rows of it were compared to the end, and are all compared again: what was made of them is counted from nothing.
    letGo(tx, run.run, "keep");
  }
  const file = move.nextFile ? run.file + 1 : run.file;
  runIn(
    tx,
    sql`UPDATE ${RUNS[kind]} SET state = ${move.to}, file = ${file}, kept = ${kept}, cut = ${written(change.cut ?? null)}, ended = ${move.ends ? now : null} WHERE run = ${run.run}`,
  );
  if (move.ends && kind === "reading") {
    runIn(
      tx,
      sql`UPDATE ${READING} SET nth = (SELECT COALESCE(MAX(nth), 0) + 1 FROM ${READING}) WHERE run = ${run.run}`,
    );
  }
  if (move.ends) {
    // What it set aside goes with it, the piece of the file's own text among it.
    letGo(tx, run.run);
    runIn(tx, sql`DELETE FROM ${WORK} WHERE run = ${run.run}`);
    // Up to which row it had compared a file is a digest of that row, which may be expunged since.
    // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
    runIn(
      tx,
      sql`UPDATE ${RUN_FILES[kind]} SET compared_to = NULL WHERE run = ${run.run} AND compared_to IS NOT NULL`,
    );
  } else {
    // A file done with leaves nothing for the next, and neither does one that begins anew.
    const isFresh = move.anew || move.nextFile;
    if (isFresh) letGo(tx, run.run);
    const before = isFurther(change.reached, Number(held.reached)) ? 0 : Number(held.failures);
    const failures = move.failures === "add" ? before + 1 : move.failures === "clear" ? 0 : before;
    const reached = isFresh ? 0 : Math.max(Number(held.reached), change.reached ?? 0);
    const isOver = move.to !== "arriving" && move.to !== "to_do";
    runIn(
      tx,
      sql`UPDATE ${WORK} SET failures = ${failures}, reached = ${reached}, due = ${change.due ?? now}, waits = ${change.waits ?? null} WHERE run = ${run.run}`,
    );
    if (isFresh || isOver) runIn(tx, sql`UPDATE ${WORK} SET given = NULL, place = NULL WHERE run = ${run.run}`);
    else {
      if (change.given !== undefined)
        runIn(tx, sql`UPDATE ${WORK} SET given = ${written(change.given)} WHERE run = ${run.run}`);
      if (change.place !== undefined) runIn(tx, sql`UPDATE ${WORK} SET place = ${change.place} WHERE run = ${run.run}`);
    }
  }
  change.also?.(tx);
  if (kind === "reading" && move.to === "done") notesRead(state, tx, run.run, now);
  return move.to;
}
/** Moves a run on in a transaction of its own, and answers it as it then stands; `null` where the write came too late. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function moved(
  state: State,
  ctx: CallContext,
  run: Run,
  mark: string,
  event: RunEvent,
  change: Change = {},
): Run | null {
  try {
    must(
      state.transact(ctx, (tx) => ({ ok: true as const, value: movedIn(state, tx, run, mark, event, change) })),
      "moving a run on",
    );
  } catch (thrown) {
    if (thrown instanceof Outdated) return null;
    throw thrown;
  }
  return runOf(state, run.kind, run.run);
}
/** Notes with the register that a reading ended whole: how big each part it read whole proved, and what its source said
 *  is as it was. */
function notesRead(state: State, tx: Transaction, reading: string, at: Instant): void {
  const run = runOf(state, "reading", reading);
  if (run === null) throw new TypeError(`register imports: ${reading} ended and isn't held`);
  const whole = run.files.filter(
    ({ unchanged, number, data }) => unchanged === null && number === null && data !== null,
  );
  noteRead(state.given.registers, tx, {
    reading: reading as ReadingId,
    register: run.register as RegisterId,
    at,
    parts: whole.map(({ part, figures }) => ({ part, bytes: figures.bytes, rows: figures.rows })),
    unchanged: run.files.flatMap(({ unchanged }) => (unchanged === null ? [] : [unchanged])),
  });
  // Such a file counts as given again now, so by that instant it is known the next time.
  for (const { n, got, unchanged } of run.files) {
    if (unchanged === null || got === null) continue;
    runIn(
      tx,
      sql`UPDATE ${READING_FILE} SET got = ${JSON.stringify({ ...got, at })} WHERE run = ${reading} AND n = ${n}`,
    );
  }
}

function writeFile(tx: Transaction, run: Run, file: NonNullable<Change["file"]>): void {
  const table = RUN_FILES[run.kind];
  const n = run.file;
  const set = (write: Statement): void => void runIn(tx, write);
  if (file.said !== undefined)
    set(sql`UPDATE ${table} SET said = ${written(file.said)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.data !== undefined)
    set(sql`UPDATE ${table} SET covers = ${written(file.data)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.confirmed !== undefined)
    set(sql`UPDATE ${table} SET confirmed = ${written(file.confirmed)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.reason !== undefined)
    set(sql`UPDATE ${table} SET reason = ${written(file.reason)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.dated !== undefined)
    set(sql`UPDATE ${table} SET dated = ${written(file.dated)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.standing !== undefined)
    set(sql`UPDATE ${table} SET standing = ${written(file.standing)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.got !== undefined)
    set(sql`UPDATE ${table} SET got = ${written(file.got)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.served !== undefined)
    set(sql`UPDATE ${table} SET served = ${written(file.served)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.unchanged !== undefined)
    set(sql`UPDATE ${table} SET unchanged = ${file.unchanged} WHERE run = ${run.run} AND n = ${n}`);
  if (file.listed !== undefined)
    set(sql`UPDATE ${table} SET listed = ${file.listed} WHERE run = ${run.run} AND n = ${n}`);
  if (file.wasCut === true) set(sql`UPDATE ${table} SET was_cut = 1 WHERE run = ${run.run} AND n = ${n}`);
  if (file.emptied !== undefined)
    set(sql`UPDATE ${table} SET emptied = ${JSON.stringify(file.emptied)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.leftOut !== undefined)
    set(sql`UPDATE ${table} SET left_out = ${JSON.stringify(file.leftOut)} WHERE run = ${run.run} AND n = ${n}`);
  if (file.comparedTo !== undefined)
    set(sql`UPDATE ${table} SET compared_to = ${file.comparedTo} WHERE run = ${run.run} AND n = ${n}`);
  if (file.add !== undefined) {
    const a = { ...NONE, ...file.add };
    set(
      sql`UPDATE ${table} SET bytes = bytes + ${a.bytes}, rows = rows + ${a.rows}, wanted = wanted + ${a.wanted}, wanted_bytes = wanted_bytes + ${a.wantedBytes}, undetermined = undetermined + ${a.undetermined}, unread = unread + ${a.unread}, added = added + ${a.added}, changed = changed + ${a.changed}, behind = behind + ${a.behind}, gone = gone + ${a.gone}, not_found = not_found + ${a.notFound}, held = held + ${a.held}, passed_over = passed_over + ${a.passedOver} WHERE run = ${run.run} AND n = ${n}`,
    );
  }
}
export const NONE: Figures = {
  bytes: 0,
  rows: 0,
  wanted: 0,
  wantedBytes: 0,
  undetermined: 0,
  unread: 0,
  added: 0,
  changed: 0,
  behind: 0,
  gone: 0,
  notFound: 0,
  held: 0,
  passedOver: 0,
};
/** What was made of the rows of the file in hand is counted from nothing, as they are all compared again; but where the
 *  marks written by it stay, so do their counts, and how many it had marked and kept is noted, since each is found held. */
const marksStay = (tx: Transaction, run: Run, isAnew: boolean, stay: boolean): void => {
  // A stretch found stale is compared again from where it was, and nothing before it.
  if (!isAnew && run.state !== "keeping") return;
  runIn(
    tx,
    sql`UPDATE ${RUN_FILES[run.kind]} SET again = ${stay ? 1 : 0} * (gone + not_found + kept_rows), kept_rows = ${stay ? 1 : 0} * kept_rows, gone = ${stay ? 1 : 0} * gone, not_found = ${stay ? 1 : 0} * not_found, added = 0, changed = 0, behind = 0, held = 0, passed_over = 0, compared_to = NULL WHERE run = ${run.run} AND n = ${run.file}`,
  );
};
/** Whether more of a file came than had come before, by which failures in a row are counted anew: the same bytes given
 *  again bring it no nearer its end. */
export const isFurther = (reached: number | null | undefined, before: number): boolean =>
  reached !== null && reached !== undefined && reached > before;
/** Whether some of the file in hand has come, so that leaving it is a look in part. */
export const hasCome = (run: Run, work: Pick<Working, "given" | "reached"> | null): boolean =>
  work !== null && ((run.state === "arriving" && work.given !== null) || (run.state === "to_do" && work.reached > 0));
/** The file in hand is as it was before anything of it came: what a member confirmed of it stays. */
const beginFileAnew = (tx: Transaction, run: Run): void =>
  void runIn(
    tx,
    sql`UPDATE ${RUN_FILES[run.kind]} SET said = NULL, covers = NULL, dated = NULL, standing = NULL, got = NULL, served = NULL, unchanged = NULL, listed = NULL, bytes = 0, rows = 0, wanted = 0, wanted_bytes = 0, undetermined = 0, unread = 0, was_cut = 0, emptied = '{}', left_out = '[]' WHERE run = ${run.run} AND n = ${run.file}`,
  );
export const summed = (run: Run): Figures =>
  run.files.reduce<Figures>(
    (all, { figures }) =>
      Object.fromEntries(
        Object.entries(all).map(([name, value]) => [name, value + figures[name as keyof Figures]]),
      ) as unknown as Figures,
    NONE,
  );

/** Ends every run named, or begins its file in hand anew where it still can, in the open transaction of whatever act
 *  asks for it. */
export function endedIn(
  state: State,
  tx: Transaction,
  run: Run,
  cut: EndedWhy,
  also: (tx: Transaction) => void = () => undefined,
): void {
  movedIn(state, tx, run, null, "ended_early", { cut, also });
}
export function begunAnewIn(
  state: State,
  tx: Transaction,
  run: Run,
  also: (tx: Transaction) => void = () => undefined,
): void {
  if (CAN_BEGIN_ANEW.includes(run.state)) movedIn(state, tx, run, null, "begun_anew", { also });
}
/** Has the file in hand begin anew also where rows of it were being kept: they are compared again, and those held by then
 *  are found so. A file whose keeping had begun is ended by `slice/registers`, so the next is none of that number. */
export function begunAnewWhole(state: State, tx: Transaction, run: Run, also: (tx: Transaction) => void): void {
  let now: Run | null = run;
  if (run.state === "keeping") {
    movedIn(state, tx, run, null, "stale");
    const last = Math.max(0, ...keptOf(state.given.registers, run.run as ReadingId).files.map(({ file }) => file));
    runIn(tx, sql`UPDATE ${RUNS[run.kind]} SET kept = MAX(kept, ${last}) WHERE run = ${run.run}`);
    now = runOf(state, run.kind, run.run);
  }
  if (now !== null) begunAnewIn(state, tx, now, also);
}
/** Whether another run compares or keeps rows of the part now. One that is paused, or whose member left, holds nobody up,
 *  and gives way itself where it goes on and finds another at it. Nobody is told for what one waits. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:m3nb22 — A count is a disclosure
export const isPartHeld = (state: State, run: Run, part: string): boolean =>
  underWay(state, (row) => HOLDS_PART.includes(String(row.state) as RunState) && row.register === run.register).some(
    (other) =>
      other.run !== run.run &&
      fileInHand(other).part === part &&
      running(state, { by: other.by, project: other.project, unattended: other.because === "watched" }).length === 0,
  );
/** From when a run is taken up again after a failure, by how many there were in a row before it; `null` where this was
 *  the last. */
export function dueAfterFailure(state: State, failures: number): Instant | null {
  if (failures + 1 >= FAILURES_MOST) return null;
  return state.instant((WAITS_AFTER_FAILURE[Math.min(failures, WAITS_AFTER_FAILURE.length - 1)] ?? 60) * 60_000);
}

// ---- the log of looks ----

/** What asking one file of its source came to, as the log of looks has it, under the import or the plan: whole, in part,
 *  that it was the one looked at before, or that the source gave nothing. A document read is no look. */
// canon:sygewt — Every look is recorded, including one that found nothing
export function lookedIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  run: Run,
  address: string,
  came: { readonly got: "whole" | "part" | "unchanged" } | { readonly got: "nothing"; readonly code: ForeignCode },
): void {
  must(
    appendLook(state.given.looks, tx, ctx, {
      at: state.instant(),
      level: "internet",
      authority: { kind: "register", act: run.owner as Id<string> },
      subject: { kind: "address", address },
      state: came.got === "nothing" ? "looked_indeterminate" : came.got === "part" ? "partial" : "present",
      governed: false,
      condition: came.got === "nothing" ? came.code : null,
      bound: null,
      result: came.got === "nothing" ? null : { kind: "address", address },
      change: came.got === "unchanged" ? "unchanged" : null,
      detail: null,
    }),
    "a look",
  );
}

/** What a file is taken to hold, for the packages beneath: only once its covers are known. */
export const dataOf = (file: RunFile): DataOf | null =>
  file.data === null || file.data.covers === null ? null : { part: file.part, covers: file.data.covers };
/** The filter a file is asked by: narrowed to the number, where it is an answer for one. */
export const filterOf = (run: Run, file: RunFile): RowFilter =>
  file.number === null ? run.filter : { ...run.filter, identifiers: [file.number] };
