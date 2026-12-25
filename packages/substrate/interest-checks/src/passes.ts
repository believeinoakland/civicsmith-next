// The checks' periodic run: a pass over units of work in a fixed order, each in one segment or more, resumed where the
// last firing stopped, within a unit too. A firing works within its budget and leaves the pass due where it stops; what
// a pass raises is stamped with its number, and what no unit of it raised again is removed when it ends, so a firing
// repeated changes nothing.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { inTransaction } from "./acts.ts";
import { accept, must } from "./outcome.ts";
import { json, text } from "./shapes.ts";
import { type ChecksState, runIn } from "./state.ts";
import { RUN } from "./tables.ts";

/** How long one firing works before it stops and leaves its pass due: the scheduler's firing budget is shared by every
 *  consumer, so each stays well within it. */
// canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
export const BUDGET_MS = 1000;

/** The most segments one firing does, whatever the clock says: it stands still while a run waits on nothing. */
// canon:0c8ee4 — The clock does not move during synchronous work, only at the next await, so a Worker cannot time its own compute
const SEGMENTS_MAX = 500;

/** One segment of a unit, evaluated outside any transaction: what it writes, and where in the unit the next one
 *  begins, or `null` where the unit is done. */
export type Segment = { readonly write: (tx: Transaction) => void; readonly next: string | null };

/** One periodic run: its name, the mark of what it reads as it stands now, the number of the last pass that raised
 *  anything held, and its work: as a pass begins; the keys of its units, in the order taken, asked at each firing once
 *  the pass has begun; on each unit, segment by segment, each evaluated as it is asked for, from its start or from where
 *  a firing before stopped (`from`); and as the pass ends with every unit done. */
export type PassWork = {
  readonly name: string;
  readonly mark: () => string;
  readonly raised: () => number;
  readonly begin: (tx: Transaction, pass: number) => void;
  readonly units: () => readonly string[];
  readonly unit: (key: string, pass: number, from: string | null) => Iterable<Segment>;
  readonly end: (tx: Transaction, pass: number) => void;
};

/** The unit that a firing stopped within, and where in it the next begins. */
type Stopped = { readonly unit: string; readonly from: string };

/** Runs a pass from where it stopped, one segment per transaction, until every unit is done or the firing has done what
 *  it may before the next (at least one segment a firing); answers whether the pass ended. A unit whose key sorts before
 *  the last one done is left to the next pass. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export async function runPass(state: ChecksState, ctx: CallContext, began: number, work: PassWork): Promise<boolean> {
  const [row] = state.rows(sql`SELECT pass, cursor, within FROM ${RUN} WHERE name = ${work.name}`);
  let pass = row === undefined ? 0 : Number(row.pass);
  let cursor = row === undefined || row.cursor === null ? null : text(row.cursor);
  if (cursor === null) {
    // A copy put back holds what its runs raised and no row of them, so a pass is numbered past both.
    pass = Math.max(pass, work.raised()) + 1;
    const begun = pass;
    // The mark is kept as the pass begins: one moved from here on asks for another pass after this one.
    inTransaction(state, ctx, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${RUN} (name, last_ms, mark, pass, cursor, within, checks) VALUES (${work.name}, 0, ${work.mark()}, ${begun}, '', NULL, '{}') ON CONFLICT (name) DO UPDATE SET mark = excluded.mark, pass = excluded.pass, cursor = '', within = NULL`,
      );
      work.begin(tx, begun);
      return accept(true);
    });
    cursor = "";
  }
  const stopped = row === undefined || row.within === null ? null : json<Stopped>(row.within);
  let done = 0;
  for (const key of [...work.units()].sort()) {
    if (key <= cursor) continue;
    const segments = work.unit(key, pass, stopped?.unit === key ? stopped.from : null)[Symbol.iterator]();
    for (let isDone = false; !isDone; ) {
      // At least one segment a firing, so a pass always moves on.
      if (done > 0 && (done >= SEGMENTS_MAX || state.nowMs() - began > BUDGET_MS)) return false;
      const { value } = segments.next();
      if (value === undefined) break;
      const { write, next }: Segment = value;
      done += 1;
      isDone = next === null;
      const at = next === null ? null : JSON.stringify({ unit: key, from: next } satisfies Stopped);
      inTransaction(state, ctx, (tx) => {
        write(tx);
        runIn(
          tx,
          next === null
            ? sql`UPDATE ${RUN} SET cursor = ${key}, within = NULL WHERE name = ${work.name}`
            : sql`UPDATE ${RUN} SET within = ${at} WHERE name = ${work.name}`,
        );
        return accept(true);
      });
    }
  }
  const ended = pass;
  inTransaction(state, ctx, (tx) => {
    work.end(tx, ended);
    runIn(tx, sql`UPDATE ${RUN} SET cursor = NULL, last_ms = ${state.nowMs()} WHERE name = ${work.name}`);
    return accept(true);
  });
  return true;
}

/** The consumer of a periodic run: due at once while a pass is under way or once the mark of what it reads has moved since
 *  the last began, else an interval after its last pass ended, while anything it reads is held. */
export function periodic(
  state: ChecksState,
  name: string,
  phase: number,
  every: number,
  holds: () => boolean,
  mark: () => string,
  work: (ctx: CallContext, began: number) => Promise<unknown>,
): ConsumerSpec {
  const due = (now: Instant): Instant | null => {
    const [row] = state.rows(sql`SELECT last_ms, mark, cursor FROM ${RUN} WHERE name = ${name}`);
    if (row !== undefined && row.cursor !== null) return now;
    if (!holds()) return null;
    if (row === undefined || row.mark !== mark()) return now;
    return new Date(Number(row.last_ms) + every).toISOString() as Instant;
  };
  return {
    name,
    phase: must(parsePhase(phase), `the phase of ${name}`),
    wake: due,
    due,
    run: async (ctx, began) => {
      await work(ctx, Date.parse(began));
      return { endedRows: false };
    },
    holdsItself: false,
  };
}
