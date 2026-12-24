// The work on the scheduler's alarm: it reads what moved in the published record, in imported cases and in each
// project's held cases, asks which held cases can't be read, and notes once which determinations that moved. One thing that moved is noted in one commit with
// how far its feed was read, so that a run stopped at any instant goes on from what it had done.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { movesAfter, type PublishedPosition } from "@civicsmith/slice-publication";
import type { DeterminationsConsumer } from "../contract.ts";
import { type Determination, determinationRead } from "./held.ts";
import { must } from "./outcome.ts";
import { causeOf, HEARD_IMPORTS, importsAfterHeard, unsettledBy } from "./standing.ts";
import { type DeterminationsState, runIn, setReached } from "./state.ts";
import { DETERMINATION, IMPORT_MOVED, RESTED } from "./tables.ts";
import { idOf } from "./values.ts";
import { markWhatRestsOn, noteRepublished, tell } from "./write.ts";

/** After the packages whose editions, imports and questions it follows. */
const PHASE = must(parsePhase(7), "the phase of determinations' consumer");
/** The most things one run notes before it leaves the rest to the next. Nothing here awaits, and the platform's clock
 *  stands still meanwhile, so it is their number that bounds a run. */
const PIECES = 200;

/** One thing that moved and nobody has noted: when, which determinations it may have moved, and how far it brings its
 *  feed, `null` for what no feed tells. */
type Moved = {
  readonly at: Instant;
  readonly reach: { readonly name: string; readonly to: string } | null;
  readonly keep?: (tx: Transaction) => void;
  readonly under: () => readonly Determination[];
};

const restingOn = (state: DeterminationsState, column: "in_case" | "preparation" | "imported", id: string) =>
  state
    .rows(
      column === "in_case"
        ? sql`SELECT DISTINCT d.* FROM ${DETERMINATION} d JOIN ${RESTED} r ON r.determination = d.determination WHERE r.in_case = ${id} AND d.superseded_by IS NULL ORDER BY d.n`
        : column === "preparation"
          ? sql`SELECT DISTINCT d.* FROM ${DETERMINATION} d JOIN ${RESTED} r ON r.determination = d.determination WHERE r.preparation = ${id} AND d.superseded_by IS NULL ORDER BY d.n`
          : sql`SELECT DISTINCT d.* FROM ${DETERMINATION} d JOIN ${RESTED} r ON r.determination = d.determination WHERE r.imported = ${id} AND d.superseded_by IS NULL ORDER BY d.n`,
    )
    .map(determinationRead);

function published(state: DeterminationsState): Moved | null {
  const reached = state.reached("published") as PublishedPosition | null;
  const { items, next } = movesAfter(state.given.publication, reached, 1);
  const [move] = items;
  if (move === undefined || next === null) return null;
  return {
    at: move.at,
    reach: { name: "published", to: next },
    under: () => restingOn(state, "in_case", move.case),
  };
}
function imported(state: DeterminationsState): Moved | null {
  const { items, next } = importsAfterHeard(state, 1);
  const [change] = items;
  if (change === undefined || next === null) return null;
  const cause = causeOf(change);
  return {
    at: change.when,
    reach: { name: HEARD_IMPORTS, to: String(next) },
    keep: (tx) => {
      if (cause === null) return;
      for (const finding of change.findings ?? [""])
        runIn(
          tx,
          sql`INSERT OR IGNORE INTO ${IMPORT_MOVED} (position, imported, finding, cause) VALUES (${Number(change.position)}, ${change.edition}, ${finding}, ${cause})`,
        );
    },
    under: () => (cause === null ? [] : restingOn(state, "imported", change.edition)),
  };
}
function* held(state: DeterminationsState): Generator<Moved> {
  const projects = state.rows(
    sql`SELECT DISTINCT d.project FROM ${DETERMINATION} d JOIN ${RESTED} r ON r.determination = d.determination WHERE r.preparation IS NOT NULL AND d.superseded_by IS NULL ORDER BY d.project`,
  );
  for (const { project } of projects) {
    const name = `held ${project}`;
    const reached = state.reached(name);
    const { moved, next } = state.given.held.movedAfter(
      String(project) as Id<string>,
      reached === null ? null : Number(reached),
      1,
    );
    const [one] = moved;
    if (one !== undefined && next !== null)
      yield {
        at: one.at,
        reach: { name, to: String(next) },
        under: () => restingOn(state, "preparation", one.preparation),
      };
  }
}

/** The held cases whose check can't be read, under a determination not yet noted. No feed tells of one, so each is
 *  asked of; once noted, it is asked of no more until a member has looked. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function* unread(state: DeterminationsState): Generator<Moved> {
  const resting = state.rows(
    sql`SELECT DISTINCT d.project, r.preparation FROM ${DETERMINATION} d JOIN ${RESTED} r ON r.determination = d.determination WHERE r.kind = 'held' AND r.republished = 0 AND d.superseded_by IS NULL AND d.unsettled_at IS NULL ORDER BY d.project, r.preparation`,
  );
  for (const { project, preparation } of resting)
    if (state.given.held.stands(idOf(project), idOf(preparation))?.is === "undetermined")
      yield { at: state.instant(), reach: null, under: () => restingOn(state, "preparation", String(preparation)) };
}

/** What moved first of all that nobody has noted; `null` where nothing did, or where no determination rests on
 *  anything. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
function next(state: DeterminationsState): Moved | null {
  if (state.row(sql`SELECT 1 AS held FROM ${DETERMINATION} WHERE superseded_by IS NULL LIMIT 1`) === null) return null;
  const waiting = [published(state), imported(state), ...held(state), ...unread(state)].filter((one) => one !== null);
  return waiting.reduce<Moved | null>((first, one) => (first === null || one.at < first.at ? one : first), null);
}

/** Notes what became of one determination, once: that a held case it rests on was published, and that it came to read
 *  undetermined. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
function noteOne(state: DeterminationsState, tx: Transaction, ctx: CallContext, determination: Determination): void {
  noteRepublished(state, tx, determination);
  const because = determination.unsettledAt === null ? unsettledBy(state, determination) : [];
  if (because.length === 0) return;
  const { id } = determination;
  const at = state.instant();
  const unread = because.includes("check_unread") ? 1 : 0;
  runIn(
    tx,
    sql`UPDATE ${DETERMINATION} SET unsettled_at = ${at}, unsettled = unsettled + 1, unread = ${unread} WHERE determination = ${id}`,
  );
  tell(state, tx, determination, "unsettled", at);
  markWhatRestsOn(state, tx, ctx, id);
}

// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
function takeOne(state: DeterminationsState, ctx: CallContext): boolean {
  const moved = next(state);
  if (moved === null) return false;
  state.write(ctx, (tx) => {
    moved.keep?.(tx);
    for (const determination of moved.under()) noteOne(state, tx, ctx, determination);
    if (moved.reach !== null) setReached(tx, moved.reach.name, moved.reach.to);
  });
  return true;
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function standingConsumer(state: DeterminationsState): ConsumerSpec {
  const dueAt = (): Instant | null => (next(state) === null ? null : state.instant());
  const name: DeterminationsConsumer = "determination-standing";
  return {
    name,
    phase: PHASE,
    holdsItself: false,
    wake: dueAt,
    due: dueAt,
    run: async (ctx) => {
      let done = 0;
      while (done < PIECES && takeOne(state, ctx)) done += 1;
      return { endedRows: done > 0 };
    },
  };
}
