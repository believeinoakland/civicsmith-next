// How an escalation stands: read off its acts, in their order, by the tables of `effects.ts`, and kept nowhere else.
// The record's own state of it is written from the same table in the same commit (`bundles.ts`).

import type { PortionPath } from "@civicsmith/found-passages";
import type { ListPart } from "@civicsmith/found-rule-questions";
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { DeterminationActId, DeterminationId, NormShown } from "@civicsmith/slice-determinations";
import type { NormId } from "@civicsmith/substrate-norms";
import type {
  EscalationActId,
  EscalationEnding,
  EscalationListed,
  EscalationSeen,
  EscalationState,
  ShownNoBreach,
  Stage,
} from "../contract.ts";
import { type Did, moves, PURSUIT } from "./effects.ts";
import { keyOf } from "./line.ts";
import type { State } from "./state.ts";
import { ACT, ANSWERED, ENDED } from "./tables.ts";
import { parsed } from "./values.ts";

/** How a norm read as the escalation ended, on which part of it, and what settled it, by the ids of what did: the cure, with its kind; or since when there was
 *  no breach, and by which changes. All are `null` where the row says nothing of it. */
export type NormEnded = {
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly now: NormShown["reads"];
  readonly part: ListPart | null;
  readonly cured: { readonly cure: DeterminationActId; readonly by: "followed" | "undone" } | null;
  readonly noBreach: ShownNoBreach | null;
};
/** A row of an escalation that ended before what settled each norm was kept so says nothing of it. */
const endedOf = (row: unknown): ReadonlyMap<string, NormEnded> =>
  new Map(
    parsed<readonly (NormEnded & { readonly shownBy?: unknown })[]>(row).map(({ shownBy, ...one }) => [
      keyOf(one),
      shownBy === undefined ? one : { ...one, now: null, part: null, cured: null, noBreach: null },
    ]),
  );
export type Stands = {
  readonly state: EscalationState;
  readonly stage: Stage;
  readonly opened: Instant;
  /** When, and by which act, that stage was entered, and that act's place among all acts. */
  readonly since: Instant;
  readonly entered: EscalationActId;
  readonly enteredAs: number;
  /** Every stage and state it came to, in order. */
  readonly reached: EscalationListed["reached"];
  /** The evaluation in force (rule: the evaluation in force). */
  readonly inForce: EscalationActId | null;
  readonly ended: {
    readonly on: DeterminationId;
    readonly ending: EscalationEnding;
    readonly act: EscalationActId;
    readonly norms: ReadonlyMap<string, NormEnded>;
  } | null;
};

export function standsOf(state: State, escalation: string): Stands {
  let stands: Omit<Stands, "ended"> | null = null;
  const acts = state.rows(
    sql`SELECT a.n, a.act, a.did, a.at, m.to_stage FROM ${ACT} a LEFT JOIN ${ANSWERED} m ON m.act = a.act WHERE a.over_bundle = ${escalation} ORDER BY a.n`,
  );
  for (const row of acts) {
    const did = String(row.did) as Did;
    const at = String(row.at) as Instant;
    const by = String(row.act) as EscalationActId;
    const entering = { since: at, entered: by, enteredAs: Number(row.n) };
    if (did === "opened") {
      const reached = [
        { is: "open", at },
        { is: "documentation", at },
      ] as const;
      stands = { state: "open", stage: "documentation", opened: at, ...entering, reached, inForce: null };
      continue;
    }
    if (stands === null) continue;
    const { reached }: Pick<Stands, "reached"> = stands;
    if (moves(did)) {
      const { to } = PURSUIT[did];
      stands = { ...stands, state: to, reached: [...reached, { is: to, at }] };
    }
    if (did === "evaluated") stands = { ...stands, inForce: by };
    if (did === "advanced") {
      const stage = String(row.to_stage) as Stage;
      const inForce: Stands["inForce"] = stage === "response_evaluation" ? null : stands.inForce;
      stands = { ...stands, stage, ...entering, reached: [...reached, { is: stage, at }], inForce };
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
          act: String(end.act) as EscalationActId,
          norms: endedOf(end.norms),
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
