// A date as it is held: what was stated, and how it was settled last. Nothing here applies a call's sight.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { ActionId, EntryId, LawKey } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { CLOCK, DAY_READ, DEED, WORDS } from "./tables.ts";
import { jsonOf, textOf } from "./values.ts";

/** Where something a member wrote is put away: the act that wrote it, and its place among what that act wrote. */
export type Slot = { readonly act: string; readonly slot: string };
/** The slots of an act here: what a date is of; why what it precedes must come after it; why it was settled so;
 *  why words were expunged. */
export const SLOTS = { says: "says", because: "because", why: "why", reason: "reason" } as const;
/** What an act wrote in a slot, or `null` once it is expunged. */
export function wordsIn(state: State, { act, slot }: Slot): { words: string; drafted: DraftMark | null } | null {
  const [row] = state.rows(sql`SELECT words, drafted FROM ${WORDS} WHERE act = ${act} AND slot = ${slot}`);
  if (row === undefined) return null;
  return { words: String(row.words), drafted: row.drafted === null ? null : jsonOf<DraftMark>(row.drafted) };
}

export type HeldClock = {
  readonly clock: C.ClockId;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly act: string;
  readonly entry: EntryId | null;
  readonly basis: C.ClockBasis;
  /** Whether the passage its basis cites was found not to give its day, as it was stated or at a look since. */
  readonly dayMissing: boolean;
  /** The entry that states the day for the other side, or `null`. */
  readonly said: EntryId | null;
  readonly document: Id<string> | null;
  readonly event: Id<string> | null;
  readonly owedBy: C.OwedBy;
  readonly law: LawKey | null;
  readonly proposed: C.ClockShown["proposed"];
  readonly takesUp: string | null;
  readonly by: Actor;
  readonly at: Instant;
  /** How it is kept: `null` while it is open. */
  readonly settled: { readonly as: "met" | "waived"; readonly on: string | null; readonly why: Slot | null } | null;
};

/** A date's row with what was done to it: who stated it, and how it was settled last. */
function heldClock(state: State, row: Row): HeldClock {
  const deeds = state.rows(
    sql`SELECT act, did, as_what, day, by_actor, at, wrote FROM ${DEED} WHERE clock = ${row.clock as string} ORDER BY write_order`,
  );
  const stated = deeds.find((one) => one.did === "date_stated");
  const last = deeds.findLast((one) => one.did === "date_settled");
  const why = textOf(last?.wrote);
  const [since] = state.rows(sql`SELECT missing FROM ${DAY_READ} WHERE clock = ${row.clock as string}`);
  return {
    ...{ clock: row.clock, action: row.action, project: row.project, act: row.act, entry: row.entry, said: row.said },
    ...{ document: row.document, event: row.event, owedBy: row.owed_by, law: row.law, proposed: row.proposed },
    ...{ takesUp: row.takes_up, by: stated?.by_actor, at: stated?.at },
    basis: jsonOf<C.ClockBasis>(row.basis),
    dayMissing: Number(since?.missing ?? row.day_missing) === 1,
    settled:
      last === undefined || last.as_what === "open"
        ? null
        : {
            as: last.as_what,
            on: textOf(last.day),
            why: why === null ? null : { act: String(last.act), slot: why },
          },
  } as unknown as HeldClock;
}
const all = (state: State, rows: readonly Row[]): readonly HeldClock[] => rows.map((row) => heldClock(state, row));

export const clockById = (state: State, clock: string): HeldClock | null =>
  all(state, state.rows(sql`SELECT * FROM ${CLOCK} WHERE clock = ${clock}`))[0] ?? null;
/** The dates of an action, in the order stated. */
export const clocksOf = (state: State, action: string): readonly HeldClock[] =>
  all(state, state.rows(sql`SELECT * FROM ${CLOCK} WHERE action = ${action} ORDER BY write_order`));
/** The dates kept as open of which something is asked of all: each is told or shown by its own rules. */
export const clocksOpen = (state: State): readonly HeldClock[] =>
  all(
    state,
    state.rows(
      sql`SELECT * FROM ${CLOCK} c WHERE coalesce((SELECT d.as_what FROM ${DEED} d WHERE d.clock = c.clock AND d.did = 'date_settled' ORDER BY d.write_order DESC LIMIT 1), 'open') = 'open' ORDER BY clock`,
    ),
  );
/** The dates of the actions started for a step, in the order stated. */
export const clocksForStep = (state: State, step: string): readonly HeldClock[] =>
  all(state, state.rows(sql`SELECT * FROM ${CLOCK} WHERE step = ${step} ORDER BY write_order`));
/** The dates whose basis cites a document. */
export const clocksCiting = (state: State, document: string): readonly HeldClock[] =>
  all(state, state.rows(sql`SELECT * FROM ${CLOCK} WHERE document = ${document} ORDER BY write_order`));
/** The dates whose basis cites a passage, whatever became of them or of their action: the first so many after an id, by
 *  id. */
export const clocksCited = (state: State, after: string, limit: number): readonly HeldClock[] =>
  all(
    state,
    state.rows(
      sql`SELECT * FROM ${CLOCK} WHERE document IS NOT NULL AND clock > ${after} ORDER BY clock LIMIT ${limit}`,
    ),
  );
/** The actions that have a date: of a project, or, for `null`, of any. */
export const datedActions = (state: State, project: string | null): readonly string[] =>
  (project === null
    ? state.rows(sql`SELECT DISTINCT action FROM ${CLOCK}`)
    : state.rows(sql`SELECT DISTINCT action FROM ${CLOCK} WHERE project = ${project}`)
  ).map((row) => String(row.action));
