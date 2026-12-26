// How an escalation stands: read off its acts, in their order, by the tables of `effects.ts`, and kept nowhere else.
// The record's own state of it is written from the same table in the same commit (`bundles.ts`).
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { DeterminationId } from "@civicsmith/slice-determinations";
import type { EscalationActId, EscalationEnding, EscalationSeen, EscalationState, Stage } from "../contract.ts";
import { type Did, moves, PURSUIT } from "./effects.ts";
import type { State } from "./state.ts";
import { ACT, ANSWERED, ENDED } from "./tables.ts";
import { parsed } from "./values.ts";

/** What showed a norm restored as the escalation ended, by which of the two and by whose finding; both `null` where
 *  nothing did. */
export type NormEnded = {
  readonly norm: string;
  readonly portion: string | null;
  readonly now: string;
  readonly shownBy: "determination" | "cure" | null;
  readonly determination: string | null;
};
export type Stands = {
  readonly state: EscalationState;
  readonly stage: Stage;
  /** When, and by which act, that stage was entered, and that act's place among all acts. */
  readonly since: Instant;
  readonly entered: EscalationActId;
  readonly enteredAs: number;
  /** The evaluation in force (rule: the evaluation in force). */
  readonly inForce: EscalationActId | null;
  readonly ended: {
    readonly on: DeterminationId;
    readonly ending: EscalationEnding;
    readonly norms: readonly NormEnded[];
  } | null;
};

export function standsOf(state: State, escalation: string): Stands {
  let stands: Omit<Stands, "ended"> | null = null;
  const acts = state.rows(
    sql`SELECT a.n, a.act, a.did, a.at, m.to_stage FROM ${ACT} a LEFT JOIN ${ANSWERED} m ON m.act = a.act WHERE a.over_bundle = ${escalation} ORDER BY a.n`,
  );
  for (const row of acts) {
    const did = String(row.did) as Did;
    const by = String(row.act) as EscalationActId;
    const entering = { since: String(row.at) as Instant, entered: by, enteredAs: Number(row.n) };
    if (did === "opened") stands = { state: "open", stage: "documentation", ...entering, inForce: null };
    if (stands === null) continue;
    if (moves(did)) stands = { ...stands, state: PURSUIT[did].to };
    if (did === "evaluated") stands = { ...stands, inForce: by };
    if (did === "advanced") {
      const stage = String(row.to_stage) as Stage;
      const inForce: Stands["inForce"] = stage === "response_evaluation" ? null : stands.inForce;
      stands = { ...stands, stage, ...entering, inForce };
    }
  }
  if (stands === null) throw new TypeError("escalation: one is held that no act opened");
  const end = state.row(sql`SELECT * FROM ${ENDED} WHERE over_bundle = ${escalation}`);
  const ended =
    end === null
      ? null
      : {
          on: String(end.determination) as DeterminationId,
          ending: String(end.ending) as EscalationEnding,
          norms: parsed<readonly NormEnded[]>(end.norms),
        };
  return { ...stands, ended };
}

// ---- how it read ----

/** `EscalationSeen`: the first half covers what every act minds, and the second the replies that waited, as the call saw
 *  them, which an evaluation alone minds. */
// canon:343836 — A write over a stale base is never silently applied
const HALF = 32;
const half = (state: State, what: string, parts: readonly string[]) => state.sealed(what, ...parts).slice(0, HALF);
export function seenOf(state: State, escalation: string, stands: Stands, waiting: readonly string[]): EscalationSeen {
  const { entered, inForce } = stands;
  const main = half(state, "stands", [escalation, entered, stands.state, inForce ?? ""]);
  return `${main}${half(state, "waiting", [escalation, ...[...waiting].sort()])}` as EscalationSeen;
}
/** Whether what a member read still stands: all of it, or but for the replies that wait. */
export const readsStill = (given: string, now: EscalationSeen, of: "all" | "but_replies"): boolean =>
  of === "all" ? given === now : given.length === now.length && given.slice(0, HALF) === now.slice(0, HALF);
