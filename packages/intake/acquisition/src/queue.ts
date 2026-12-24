// The work that is owed: what the consumers take up, in what order, under what claim, and how often a step is tried.
//
// A row is taken up under a claim, which stands on the row with its end, so that a wake can see it, and which a landing
// asks for again. A turn does a bounded piece of the work and then says, in the transaction of its last write, what
// becomes of the row: it goes on, is put off, or is finished. Nothing else moves a row, and a turn that does none of
// these, as one the platform ended, is taken up again once its claim is over.
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { ConsumerRun } from "@civicsmith/kernel-scheduler";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { nothingReads, numberIn, runIn, type State, textIn } from "./state.ts";
import { TRY, WORK } from "./tables.ts";
import {
  accept,
  CLAIM_TERM,
  DAY,
  RUN_TIME,
  STEP_TRIES,
  STEP_WAITS,
  TURNS_MAX,
  WAITED_LONG,
  WEIGHED_AT_ONCE,
} from "./values.ts";

/** What a consumer does. `reading` is `text-reading`'s, `asked` `text-asked`'s. */
export type Lane = "reading" | "asked";
/** What is owed of a document, and what `about` names of it.
 *  `first`: its first reading; nothing. `clearing`: rows that no longer stand; `body:<n>`, or `names:<body>:<run>`.
 *  `leaving`: it proved to be a register's kept file, so its text goes; nothing.
 *  `bytes`: whether its stored bytes are those captured is to be judged; nothing.
 *  `agenda`: an agenda whose files were given is to be looked through again for one that came into use; its part's
 *  canonical place, or, of the document that came, `parts/`' own word for every such agenda from one on.
 *  `again`: a request to read all of it or some pages; `pictures`: one for pictures; `transcription`: one for a model;
 *  each the one request the document has; nothing.
 *  `part`: a part to be interpreted; its canonical place. `stated`: names of a stated reading to be resolved; its id.
 *  `stale`: what no reading gives any longer is to be told to who holds it; nothing. */
export type TaskKind =
  | "first"
  | "clearing"
  | "leaving"
  | "bytes"
  | "agenda"
  | "again"
  | "pictures"
  | "transcription"
  | "part"
  | "stated"
  | "stale";
const LANE_OF: Readonly<Record<TaskKind, Lane>> = {
  first: "reading",
  clearing: "reading",
  leaving: "reading",
  bytes: "reading",
  agenda: "reading",
  again: "asked",
  pictures: "asked",
  transcription: "asked",
  part: "asked",
  stated: "asked",
  stale: "asked",
};

/** Work taken up: the row, and the claim it is held under. */
export type Held = {
  readonly work: string;
  readonly kind: TaskKind;
  readonly document: Id<string>;
  readonly about: string;
  readonly since: Instant;
  readonly claim: string;
  readonly version: number;
};

const at = (milliseconds: number): Instant => instantAt(milliseconds, "millisecond");
/** An instant of another package's in the one precision that rows are compared in, as text. */
const inMilliseconds = (instant: Instant): Instant => at(Date.parse(instant));

// ---- owing ----

/** Has work done, once for whatever is asked of it before it is taken up. Asked while it is under way, it is done once
 *  more after; asked while it waits for another try, that wait stands. `asker` is given for a member's request to read
 *  again, and for nothing else. `waits` says that something else is to wake it (`wakeDocument`). After the
 *  transaction, an act awaits `arm`. */
export function owe(
  state: State,
  tx: Transaction,
  owed: {
    readonly document: Id<string>;
    readonly kind: TaskKind;
    readonly about?: string;
    readonly asker?: Actor | null;
    readonly since?: Instant;
    readonly waits?: boolean;
  },
): void {
  const { document, kind, about = "", asker = null, waits = false } = owed;
  const now = state.instant();
  const since = owed.since === undefined ? now : inMilliseconds(owed.since);
  runIn(
    tx,
    sql`INSERT INTO ${WORK} (work, document, lane, kind, about, asker, since, next) VALUES (${state.opaque()}, ${document}, ${LANE_OF[kind]}, ${kind}, ${about}, ${asker}, ${since}, ${waits ? null : now}) ON CONFLICT (document, kind, about) DO UPDATE SET version = version + 1, next = coalesce(next, excluded.next)`,
  );
}
/** Has what waits on a document taken up: as it comes into use, or its first reading ends. */
export const wakeDocument = (state: State, tx: Transaction, document: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${WORK} SET next = coalesce(next, ${state.instant()}), version = version + (claim IS NOT NULL) WHERE document = ${document}`,
  );
/** Drops work that is no longer owed, whoever holds it: a turn under way then finds that it is not its own. */
export function disown(state: State, tx: Transaction, document: string, kind: TaskKind, about = ""): void {
  const row = state.row(
    sql`SELECT work FROM ${WORK} WHERE document = ${document} AND kind = ${kind} AND about = ${about}`,
  );
  if (row !== null) remove(tx, String(row.work));
}
/** Drops all work on a document that is gone. */
export function disownAll(tx: Transaction, document: string): void {
  runIn(tx, sql`DELETE FROM ${TRY} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${WORK} WHERE document = ${document}`);
}
function remove(tx: Transaction, work: string): void {
  runIn(tx, sql`DELETE FROM ${TRY} WHERE work = ${work}`);
  runIn(tx, sql`DELETE FROM ${WORK} WHERE work = ${work}`);
}
export const isOwed = (state: State, document: string, kind: TaskKind, about = ""): boolean =>
  state.row(sql`SELECT 1 FROM ${WORK} WHERE document = ${document} AND kind = ${kind} AND about = ${about}`) !== null;
/** Why work on a document stands still, and when it is tried next; `null` while it does not, as once its turn has come
 *  again, or where it waits for what is to wake it. Which work a document's state is told by, `workOf` says. */
export function stalledOf(state: State, document: string, kind: TaskKind, about = ""): C.Stalled | null {
  const nothing = nothingReads(state);
  if (nothing !== null) return { code: nothing, next: null };
  const row = state.row(
    sql`SELECT code, next FROM ${WORK} WHERE document = ${document} AND kind = ${kind} AND about = ${about} AND code IS NOT NULL AND next > ${state.instant()}`,
  );
  return row === null ? null : { code: String(row.code) as ForeignCode, next: String(row.next) as Instant };
}

// ---- when, and in what order ----

/** The instant a lane next wants the alarm, `null` for never: a claim's end, the next try, or at once. What waits for
 *  something else wants none, nor does anything while this copy reads nothing. */
export function wakeOf(state: State, lane: Lane, now: Instant): Instant | null {
  if (nothingReads(state) !== null) return null;
  const row = state.row(
    sql`SELECT min(CASE WHEN claimed_until > ${now} THEN claimed_until ELSE next END) AS wake FROM ${WORK} WHERE lane = ${lane} AND next IS NOT NULL`,
  );
  return textIn(row?.wake) as Instant | null;
}

/** What is due in a lane now, in the order to take it up, a batch at most. What waited over a day goes first, the longest
 *  wait before the others; then what serves an objective's open gap, then an aspiration in force, then the longest wait.
 *  What each serves is asked only where more is due than a batch, and told to nobody. A row that had a turn waits from
 *  then on, and no member's second row goes before another's first, so that one long request holds up no other. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function turnsDue(state: State, lane: Lane): readonly string[] {
  const now = state.instant();
  const long = at(state.now() - WAITED_LONG);
  const all = state.row(
    sql`SELECT count(*) AS due, coalesce(sum(since < ${long}), 0) AS long FROM ${WORK} WHERE lane = ${lane} AND next <= ${now} AND (claimed_until IS NULL OR claimed_until <= ${now})`,
  );
  const isWeighed = Number(all?.due) > TURNS_MAX && Number(all?.long) < TURNS_MAX;
  // Of each member's rows of one rank, and of those nobody asked for, no more can have a turn than a batch holds.
  const first = new Map<string, Due[]>();
  for (let after = ""; ; ) {
    // By the key alone (`+` keeps the index of the lane out), so that all are passed once.
    const some = state.rows(
      sql`SELECT work, document, asker, since, coalesce(turned, since) AS waits FROM ${WORK} WHERE work > ${after} AND +lane = ${lane} AND next <= ${now} AND (claimed_until IS NULL OR claimed_until <= ${now}) ORDER BY work LIMIT ${WEIGHED_AT_ONCE}`,
    );
    for (const row of some) {
      const isLong = String(row.since) < long;
      const rank = isLong ? LONG_WAITED : isWeighed ? rankOf(state, String(row.document)) : SERVES_NOTHING;
      const asker = textIn(row.asker);
      const mine = `${rank} ${asker ?? ""}`;
      const those = first.get(mine) ?? [];
      those.push({ work: String(row.work), rank, waits: String(row.waits), isAsked: asker !== null });
      first.set(mine, those.length < 2 * TURNS_MAX ? those : longestOf(those));
    }
    const last = some.at(-1);
    if (last === undefined || some.length < WEIGHED_AT_ONCE) break;
    after = String(last.work);
  }
  return [...first.values()]
    .flatMap((those) => longestOf(those).map((one, i) => ({ ...one, turn: one.isAsked ? i : 0 })))
    .sort((a, b) => a.rank - b.rank || a.turn - b.turn || byWait(a, b))
    .slice(0, TURNS_MAX)
    .map(({ work }) => work);
}
type Due = { readonly work: string; readonly rank: number; readonly waits: string; readonly isAsked: boolean };
const byWait = (a: Due, b: Due): number => (a.waits < b.waits ? -1 : a.waits > b.waits ? 1 : a.work < b.work ? -1 : 1);
const longestOf = (those: readonly Due[]): Due[] => [...those].sort(byWait).slice(0, TURNS_MAX);
const LONG_WAITED = 0;
const SERVES_NOTHING = 3;
/** A reader that throws says nothing of what a document serves, and holds nothing up. */
function rankOf(state: State, document: string): number {
  try {
    const serves = state.workOrder?.(document as Id<string>) ?? null;
    return serves === "objective_gap" ? 1 : serves === "aspiration" ? 2 : SERVES_NOTHING;
  } catch {
    return SERVES_NOTHING;
  }
}

// ---- a claim ----

/** Takes a row up, or `null` where it is gone, not due or claimed meanwhile. */
export function claim(state: State, work: string): Held | null {
  const now = state.instant();
  const made = state.opaque();
  const until = at(state.now() + CLAIM_TERM);
  const taken = state.transact(null, (tx) =>
    accept(
      runIn(
        tx,
        sql`UPDATE ${WORK} SET claim = ${made}, claimed_until = ${until}, turned = ${now} WHERE work = ${work} AND next <= ${now} AND (claimed_until IS NULL OR claimed_until <= ${now}) RETURNING *`,
      ),
    ),
  );
  const row = taken.ok ? taken.value[0] : undefined;
  if (row === undefined) return null;
  return {
    work,
    kind: String(row.kind) as TaskKind,
    document: String(row.document) as Id<string>,
    about: String(row.about),
    since: String(row.since) as Instant,
    claim: made,
    version: Number(row.version),
  };
}
/** Whether the claim is still the turn's own. Every transaction of a turn asks it first and writes nothing where it
 *  isn't: the row was taken up by another, or went with its document. A landing asks `mayLand`, which asks this. */
export const isOurs = (state: State, held: Held): boolean =>
  state.row(sql`SELECT 1 FROM ${WORK} WHERE work = ${held.work} AND claim = ${held.claim}`) !== null;

/** The turn landed something, and there is more: the row is due again at once, behind what waits. */
export const goOn = (state: State, tx: Transaction, held: Held): void =>
  void runIn(
    tx,
    sql`UPDATE ${WORK} SET claim = NULL, claimed_until = NULL, code = NULL, next = ${state.instant()} WHERE work = ${held.work} AND claim = ${held.claim}`,
  );
/** The row waits: until an instant, with why, where a step is to be tried again; or, for `null`, until something wakes it
 *  (`wakeDocument`, `owe`), as a document out of use or not yet read. What woke it meanwhile is not lost. */
export const putOff = (
  state: State,
  tx: Transaction,
  held: Held,
  next: Instant | null,
  code: string | null = null,
): void =>
  void runIn(
    tx,
    sql`UPDATE ${WORK} SET claim = NULL, claimed_until = NULL, code = ${code}, next = CASE WHEN ${next} IS NULL AND version <> ${held.version} THEN ${state.instant()} ELSE ${next} END WHERE work = ${held.work} AND claim = ${held.claim}`,
  );
/** The work is done, or stated as what can't be done, and the row goes; unless it was owed again meanwhile. */
export function finish(state: State, tx: Transaction, held: Held): void {
  const row = state.row(sql`SELECT version FROM ${WORK} WHERE work = ${held.work} AND claim = ${held.claim}`);
  if (row === null) return;
  if (Number(row.version) === held.version) return remove(tx, held.work);
  runIn(tx, sql`DELETE FROM ${TRY} WHERE work = ${held.work}`);
  goOn(state, tx, held);
}

// ---- tries ----

/** What a step may do now: go, its try written; `spent`, tried as often as it may be, with the last failure's code and
 *  whether the platform ended the last try (`ended`); or `lost`, the claim being another's. */
export type Go =
  | { readonly go: true; readonly tries: number }
  | { readonly go: false; readonly why: "spent"; readonly code: string; readonly ended: boolean }
  | { readonly go: false; readonly why: "lost" };
/** The code of a step whose program the platform ended, or that threw. */
export const ENDED_BY_PLATFORM = "reader-ended";
/** Writes a step's try, in a transaction of its own, before the step and before the file is asked for: one the platform
 *  ends counts. The step is named by what it asks for with its parameters, never by words. One that is paid for is
 *  `once`: it is spent as soon as a try of it was cut off, since what it asked for may have been given and paid. */
export function beginTry(state: State, held: Held, step: string, once = false): Go {
  const outcome = state.transact(null, (tx) => {
    if (!isOurs(state, held)) return accept<Go>({ go: false, why: "lost" });
    const row = state.row(sql`SELECT * FROM ${TRY} WHERE work = ${held.work} AND step = ${step}`);
    const tries = numberIn(row?.tries) ?? 0;
    const wasEnded = textIn(row?.began) !== null;
    if (tries >= STEP_TRIES || (once && wasEnded)) {
      const code = wasEnded ? ENDED_BY_PLATFORM : (textIn(row?.code) ?? ENDED_BY_PLATFORM);
      return accept<Go>({ go: false, why: "spent", code, ended: wasEnded });
    }
    runIn(
      tx,
      sql`INSERT INTO ${TRY} (work, step, document, tries, began) VALUES (${held.work}, ${step}, ${held.document}, 1, ${state.instant()}) ON CONFLICT (work, step) DO UPDATE SET tries = tries + 1, began = excluded.began`,
    );
    return accept<Go>({ go: true, tries: tries + 1 });
  });
  return outcome.ok ? outcome.value : { go: false, why: "lost" };
}
/** The step failed, and trying again may pass: puts the row off, each wait longer than the last, and answers `again`; or
 *  `spent` where that was its last try, and leaves the row for the caller to state its end. */
export function failTry(state: State, tx: Transaction, held: Held, step: string, code: string): "again" | "spent" {
  const [row] = runIn(
    tx,
    sql`UPDATE ${TRY} SET began = NULL, code = ${code} WHERE work = ${held.work} AND step = ${step} RETURNING tries`,
  );
  const tries = numberIn(row?.tries) ?? STEP_TRIES;
  const wait = STEP_WAITS[tries - 1];
  if (tries >= STEP_TRIES || wait === undefined) return "spent";
  putOff(state, tx, held, at(state.now() + wait), code);
  return "again";
}
/** The step passed, in the commit that keeps what it gave. */
export const passTry = (tx: Transaction, held: Held, step: string): void =>
  void runIn(tx, sql`DELETE FROM ${TRY} WHERE work = ${held.work} AND step = ${step}`);
/** The step was no try after all: the file went out of use, or the turn stopped of itself. */
export const takeBackTry = (tx: Transaction, held: Held, step: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${TRY} SET tries = max(tries - 1, 0), began = NULL WHERE work = ${held.work} AND step = ${step}`,
  );

// ---- a consumer's run ----

/** One kind of work as its section offers it. `turn` does a bounded piece, beginning no step after `until`, and moves the
 *  row as it ends. `end` states for good, in one transaction, that the work can't be done, by the code given, and
 *  finishes the row: it is called for a turn that threw as often as a step may be tried, and by the section itself
 *  where a step is spent. */
export type Worker = {
  readonly turn: (state: State, ctx: CallContext, held: Held, until: number) => Promise<void>;
  readonly end: (state: State, ctx: CallContext, held: Held, code: string) => Promise<void>;
};
export type Workers = Readonly<Record<TaskKind, Worker>>;

const TURN = "turn";
/** Takes up what is due in a lane, each row for a turn, until the run's time is over. A turn that throws is a defect: it
 *  is counted as a try and put off, the others go on, and it is thrown on once nothing else is due, so that the
 *  scheduler's report names it. */
export async function takeTurns(state: State, ctx: CallContext, lane: Lane, workers: Workers): Promise<ConsumerRun> {
  if (nothingReads(state) !== null) return { endedRows: false };
  const until = state.now() + RUN_TIME;
  const thrown: unknown[] = [];
  let turns = 0;
  for (const work of turnsDue(state, lane)) {
    if (state.now() >= until) break;
    const held = claim(state, work);
    if (held === null) continue;
    turns += 1;
    try {
      await workers[held.kind].turn(state, ctx, held, until);
      forgetThrows(state, held);
    } catch (error) {
      thrown.push(error);
      await afterThrow(state, ctx, held, workers[held.kind]);
    }
  }
  const wake = wakeOf(state, lane, state.instant());
  if (thrown.length > 0 && (wake === null || wake > state.instant())) throw thrown[0];
  return { endedRows: turns > 0 };
}
/** A turn that went well: what threw before is no longer counted against the row. */
function forgetThrows(state: State, held: Held): void {
  if (state.row(sql`SELECT 1 FROM ${TRY} WHERE work = ${held.work} AND step = ${TURN}`) === null) return;
  state.transact(null, (tx) => {
    passTry(tx, held, TURN);
    return accept(true);
  });
}
async function afterThrow(state: State, ctx: CallContext, held: Held, worker: Worker): Promise<void> {
  const next = state.transact(null, (tx) => {
    if (!isOurs(state, held)) return accept("again" as const);
    runIn(
      tx,
      sql`INSERT INTO ${TRY} (work, step, document, tries) VALUES (${held.work}, ${TURN}, ${held.document}, 1) ON CONFLICT (work, step) DO UPDATE SET tries = tries + 1`,
    );
    return accept(failTry(state, tx, held, TURN, ENDED_BY_PLATFORM));
  });
  if (!next.ok || next.value === "again") return;
  try {
    await worker.end(state, ctx, held, ENDED_BY_PLATFORM);
  } catch {
    // Its end can't be stated either. It must not hold up the rest, which one row whose instant stays past would.
    state.transact(null, (tx) => {
      putOff(state, tx, held, at(state.now() + DAY), ENDED_BY_PLATFORM);
      return accept(true);
    });
  }
}
