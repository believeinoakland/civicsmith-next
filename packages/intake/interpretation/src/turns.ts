// The two consumers that interpret parts: `part-asked`, for what somebody waits for, and `part-again`, for what waits
// again by itself. Both read what is due anew from the tables each time, so a run that died is taken up like any other.
import type { Extent } from "@civicsmith/found-passages";
import { type SafetyFeedPosition, useChangesAfter } from "@civicsmith/intake-file-safety";
import { passageParts } from "@civicsmith/intake-text";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { cellsAt } from "./cells.ts";
import { drawDates, drawNames } from "./drawing.ts";
import { drawFiles, partsLinking } from "./filing.ts";
import { foundHeld, orNull } from "./found.ts";
import { FileNotHad } from "./kinds.ts";
import { waitAgain } from "./landing.ts";
import { isGrid } from "./parts.ts";
import { resolveStated } from "./resolving.ts";
import { NotHeld, Run, Unanswered } from "./running.ts";
import { keep, runIn, type State, textStands } from "./state.ts";
import { releaseOwed } from "./stated.ts";
import { PART, PART_KIND, PART_REASON, STATED, STATED_OWED } from "./tables.ts";
import { accept, must } from "./values.ts";

type Turn = "asked" | "again";
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const DAY = 24 * 60 * MINUTE;
/** How long a run holds a kind of a part: longer than the platform lets one call run. */
// canon:amzw46 — A claim carries its time and expires by itself
const CLAIM = 20 * MINUTE;
/** How often a kind of a part is tried before that is told, or, of what is done, before it is tried once a day alone. */
const TRIES = 3;
/** The most parts one run of a consumer takes, and how long it goes on taking them. */
const BATCH = 20;
const LASTS = 30 * SECOND;

// ---- what is due ----

/** What waits for a consumer: what waits its turn, unless its document was out of use or not read when that came; and,
 *  of what is done, the dates that a request or a finding made since is owed, which waits since that was made. */
const waiting = (turn: Turn) =>
  sql`SELECT k.part AS n, k.kind, k.document, k.stands, k.tries, k.taken_until, p.place, CASE k.stands WHEN 'done' THEN (SELECT min(s.at) FROM ${PART_REASON} s WHERE s.part = k.part AND s.dates_given = 0) ELSE k.since END AS since, (SELECT r.by_actor FROM ${PART_REASON} r WHERE r.part = k.part AND r.how = 'asked' AND (k.stands <> 'done' OR r.dates_given = 0) ORDER BY r.at, r.reason LIMIT 1) AS asker FROM ${PART_KIND} k JOIN ${PART} p ON p.part = k.part WHERE k.parked = 0 AND ((k.stands = 'waiting' AND k.turn = ${turn}) OR (${turn} = 'asked' AND k.stands = 'done' AND k.kind = 'dates' AND EXISTS (SELECT 1 FROM ${PART_REASON} o WHERE o.part = k.part AND o.dates_given = 0)))`;
/** Something that waits, free or held by a run: one kind of a part; or the names of a stated reading, which are its
 *  member's as a part is that of whoever asked for it. `n` tells it from any other of its sort. */
type Waiting = {
  readonly n: number;
  readonly document: Id<string>;
  readonly since: string;
  readonly tries: number;
  readonly takenUntil: string | null;
  readonly asker: string | null;
} & (
  | { readonly of: "part"; readonly kind: C.InterpretKind; readonly place: Extent; readonly isDone: boolean }
  | { readonly of: "stated"; readonly stated: string }
);
type PartWaiting = Extract<Waiting, { readonly of: "part" }>;
const waitingBase = (row: Row) => ({
  n: Number(row.n),
  document: String(row.document) as Id<string>,
  since: String(row.since),
  tries: Number(row.tries),
  takenUntil: orNull(row.taken_until),
  asker: orNull(row.asker),
});
const partsWaiting = (state: State, turn: Turn): readonly Waiting[] =>
  state.rows(waiting(turn)).map((row) => ({
    ...waitingBase(row),
    of: "part",
    kind: String(row.kind) as C.InterpretKind,
    place: JSON.parse(String(row.place)),
    isDone: row.stands === "done",
  }));
const statedWaiting = (state: State): readonly Waiting[] =>
  state
    .rows(
      sql`SELECT s.n, s.stated, s.by_actor AS asker, o.document, o.since, o.tries, o.taken_until FROM ${STATED_OWED} o JOIN ${STATED} s ON s.stated = o.stated WHERE o.parked = 0`,
    )
    .map((row) => ({ ...waitingBase(row), of: "stated", stated: String(row.stated) }));
const waitingFor = (state: State, turn: Turn): readonly Waiting[] => [
  ...partsWaiting(state, turn),
  ...(turn === "asked" ? statedWaiting(state) : []),
];
const isFree = ({ takenUntil }: Waiting, now: Instant): boolean => takenUntil === null || takenUntil <= now;

/** The next part to take, or the names of a stated reading, all that is due of it: what has waited longer than a day first, then what serves an objective's
 *  open gap, then an aspiration, then what has waited longest; and of what one member asked for a part at a time, each
 *  of the others who wait having one first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function nextPart(state: State, turn: Turn, served: Set<string>): readonly Waiting[] {
  const now = state.instant();
  const due = waitingFor(state, turn).filter((one) => isFree(one, now));
  const serves = new Map<string, number>();
  const rankOf = ({ document, since }: Waiting): readonly [number, number] => {
    if (state.given.clock.now() - Date.parse(since) > DAY) return [0, 0];
    let rank = serves.get(document);
    if (rank === undefined) {
      const what = state.above?.serves(document) ?? null;
      rank = what === "objective_gap" ? 0 : what === "aspiration" ? 1 : 2;
      serves.set(document, rank);
    }
    return [1, rank];
  };
  const whose = ({ asker, of, n }: Waiting): string => (asker === null ? `${of} ${n}` : `member ${asker}`);
  const ranked = due.map((one) => ({ one, rank: rankOf(one) }));
  ranked.sort(
    (a, b) =>
      a.rank[0] - b.rank[0] ||
      a.rank[1] - b.rank[1] ||
      (a.one.since < b.one.since ? -1 : a.one.since > b.one.since ? 1 : a.one.n - b.one.n),
  );
  let next = ranked.find(({ one }) => !served.has(whose(one)))?.one;
  if (next === undefined) {
    served.clear();
    next = ranked[0]?.one;
  }
  if (next === undefined) return [];
  served.add(whose(next));
  return due.filter(({ of, n }) => of === next.of && n === next.n);
}

// ---- a run ----

/** Whether a kind of a part can be interpreted now: its document is in use and its text is read, and, but for its cells,
 *  to its end, with no pages of it being read again. */
function readingOf(state: State, ctx: CallContext, { document, kind }: PartWaiting): string | null {
  const text = textStands(state, ctx, document);
  if (!text.ok) return null;
  const isRead = kind === "cells" || (text.value.stands === "read" && foundHeld(state, document) !== null);
  return isRead ? text.value.reading.reading : null;
}
const change = (state: State, work: (tx: Transaction) => void): void =>
  void state.transact(null, (tx) => {
    work(tx);
    return accept(true);
  });

/** Changes the row of a kind of a part, unless another run took it, or it was moved on, since what is due was looked up;
 *  and says whether it did. */
function changeDue(
  state: State,
  { n, kind, tries, takenUntil, isDone }: PartWaiting,
  work: (tx: Transaction) => void,
): boolean {
  let isDue = false;
  change(state, (tx) => {
    const [row] = runIn(
      tx,
      sql`SELECT stands, tries, taken_until FROM ${PART_KIND} WHERE part = ${n} AND kind = ${kind}`,
    );
    isDue =
      row?.stands === (isDone ? "done" : "waiting") &&
      Number(row.tries) === tries &&
      orNull(row.taken_until) === takenUntil;
    if (isDue) work(tx);
  });
  return isDue;
}
/** Takes a kind of a part under a claim, its try counted, since a run that dies can't count its own; or answers whether
 *  anything became of it, where nothing can be done now, it was tried as often as anything is, or it is due no more. The
 *  dates owed to a new reason of a part that is done leave it done, and are tried once a day after that. */
function taken(state: State, ctx: CallContext, one: PartWaiting): Run | boolean {
  const reading = readingOf(state, ctx, one);
  const { n: part, kind, document, place, tries, isDone } = one;
  if (reading === null)
    // Whoever puts the document in use, or lands its text, has it looked at again.
    return changeDue(
      state,
      one,
      (tx) => void runIn(tx, sql`UPDATE ${PART_KIND} SET parked = 1 WHERE part = ${part} AND kind = ${kind}`),
    );
  if (tries >= TRIES && !isDone)
    return changeDue(state, one, (tx) => endsUndone(tx, state.instant(), one, "reader-ended"));
  const lasts = isDone && tries + 1 >= TRIES ? DAY : CLAIM;
  const until = instantAt(state.given.clock.now() + lasts, "millisecond");
  const isTaken = changeDue(
    state,
    one,
    (tx) =>
      void runIn(
        tx,
        sql`UPDATE ${PART_KIND} SET taken_until = ${until}, tries = ${tries + 1} WHERE part = ${part} AND kind = ${kind}`,
      ),
  );
  return isTaken && new Run({ state, ctx, part, kind, document, place, reading, until });
}
const endsUndone = (
  tx: Transaction,
  at: Instant,
  { n: part, kind }: Pick<PartWaiting, "n" | "kind">,
  why: string,
): void =>
  void runIn(
    tx,
    sql`UPDATE ${PART_KIND} SET stands = 'not_done', since = ${at}, tries = 0, taken_until = NULL, found = NULL, resolved = NULL, why = ${why} WHERE part = ${part} AND kind = ${kind}`,
  );

/** Counts the cells of a range or a table, which are read anew each time they are shown. */
async function countCells(run: Run): Promise<boolean> {
  const { state, ctx, document, place } = run;
  if (!isGrid(place)) throw new TypeError("interpretation: a part that is no range has no cells");
  const text = run.text();
  // Until a first reading has ended, nothing says that a table isn't still to come.
  const there = text.stands === "read" ? passageParts(state.given.text, ctx, document, place) : null;
  if (there?.ok === false && there.code === "place_outside") return run.end({ why: "place_gone" });
  const read = await cellsAt(state, ctx, document, text, place);
  if (read.ok) return run.end({ found: read.value.length, resolved: null });
  if (read.code !== "cells_unreadable") throw new Unanswered(read.code);
  return run.end({ why: (read.reason ?? read.code) as never });
}
const DRAWS: Readonly<Record<C.InterpretKind, (run: Run) => Promise<boolean>>> = {
  cells: countCells,
  names: drawNames,
  dates: drawDates,
  agenda_files: drawFiles,
};

/** Interprets one kind of a part, and says whether that ended, or is free again to be begun anew: its wake is then the
 *  instant it was, which is no sign that nothing moves. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function interpret(run: Run, { tries, isDone }: PartWaiting): Promise<boolean> {
  const { state, part, kind, until } = run;
  /** Changes the row as long as it is this run's. */
  const mine = (work: (tx: Transaction) => void) =>
    change(state, (tx) => {
      const [row] = runIn(tx, sql`SELECT taken_until FROM ${PART_KIND} WHERE part = ${part} AND kind = ${kind}`);
      if (row?.taken_until === until) work(tx);
    });
  try {
    while (!(await DRAWS[kind](run)));
    return true;
  } catch (failure) {
    // It is no try where the document went out of use, or its text is another now, whatever that made the run meet.
    if (!run.isTextHeld()) {
      let isFreed = false;
      mine((tx) => {
        isFreed = true;
        runIn(
          tx,
          sql`UPDATE ${PART_KIND} SET taken_until = NULL, tries = max(tries - 1, 0) WHERE part = ${part} AND kind = ${kind}`,
        );
      });
      return isFreed;
    }
    // Whatever else ended it, it stays taken until its claim runs out, and is then tried again. Where another run has
    // taken it since, nothing of this one is kept; and what is done stays done, whatever a new reason of it meets.
    if (failure instanceof NotHeld || isDone || tries + 1 < TRIES) return false;
    const code =
      failure instanceof Unanswered ? failure.code : failure instanceof FileNotHad ? "files_unavailable" : null;
    mine((tx) => endsUndone(tx, state.instant(), { n: part, kind }, code ?? "reader-ended"));
    return true;
  }
}

async function runParts(state: State, ctx: CallContext, turn: Turn): Promise<boolean> {
  const begun = state.given.clock.now();
  const served = new Set<string>();
  let hasEnded = false;
  for (let n = 0; n < BATCH && state.given.clock.now() - begun < LASTS; n += 1) {
    const due = nextPart(state, turn, served);
    if (due.length === 0) break;
    for (const one of due) {
      if (one.of === "stated") {
        if (await resolveStated(state, ctx, one, { claim: CLAIM, tries: TRIES })) hasEnded = true;
        continue;
      }
      const run = taken(state, ctx, one);
      if (typeof run === "boolean" ? run : await interpret(run, one)) hasEnded = true;
    }
  }
  return hasEnded;
}

// ---- what comes into use ----

const FEED = "use";
const CHANGES = 500;
const positionOf = (state: State): SafetyFeedPosition | null => {
  const held = state.kept(FEED);
  return held === null ? null : (Number(held) as SafetyFeedPosition);
};
/** Follows what comes into use: what waited for a document is looked at again, and so are the agendas with a link to
 *  one of its addresses. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function followUse(state: State): boolean {
  const { changes, next } = useChangesAfter(state.given.safety, positionOf(state), CHANGES);
  if (changes.length === 0 || next === null) return false;
  change(state, (tx) => {
    const released = new Set(
      changes.flatMap(({ use, own, document }) => (use === "released" && own ? [document] : [])),
    );
    for (const document of released) {
      runIn(tx, sql`UPDATE ${PART_KIND} SET parked = 0 WHERE document = ${document}`);
      releaseOwed(tx, document);
      for (const part of partsLinking(state, tx, document)) waitAgain(state, tx, part, "agenda_files");
    }
    keep(tx, FEED, String(next));
  });
  return true;
}

// ---- the consumers ----

/** When a consumer has something to do: `null` for never, as things stand. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function wakeOf(state: State, turn: Turn, now: Instant): Instant | null {
  if (turn === "again" && useChangesAfter(state.given.safety, positionOf(state), 1).changes.length > 0) return now;
  const [row] = state.rows(
    sql`SELECT min(coalesce(k.taken_until, k.since)) AS first FROM ${PART_KIND} k WHERE k.parked = 0 AND ((k.stands = 'waiting' AND k.turn = ${turn}) OR (${turn} = 'asked' AND k.stands = 'done' AND k.kind = 'dates' AND EXISTS (SELECT 1 FROM ${PART_REASON} o WHERE o.part = k.part AND o.dates_given = 0)))`,
  );
  const [owed] =
    turn === "again"
      ? []
      : state.rows(sql`SELECT min(coalesce(taken_until, since)) AS first FROM ${STATED_OWED} WHERE parked = 0`);
  const firsts = [orNull(row?.first), orNull(owed?.first)].filter((first) => first !== null);
  return (firsts.sort()[0] ?? null) as Instant | null;
}
const consumer = (state: State, name: string, turn: Turn, phase: number): ConsumerSpec => ({
  name,
  phase: must(parsePhase(phase), "a phase"),
  wake: (now) => wakeOf(state, turn, now),
  due: (now) => wakeOf(state, turn, now),
  async run(ctx) {
    const hasFollowed = turn === "again" && followUse(state);
    const hasEnded = await runParts(state, ctx, turn);
    return { endedRows: hasFollowed || hasEnded };
  },
  holdsItself: false,
});
export const partConsumers = (state: State): readonly ConsumerSpec[] => [
  consumer(state, "part-asked", "asked", 1),
  consumer(state, "part-again", "again", 2),
];
