// Settling a case that reads undetermined: whether what moved bears on it is worked out in the session of whoever
// prepared it, by judging it whole over its own text.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type CaseFault,
  type CaseMoved,
  type CaseWant,
  CHECK_VOIDS,
  FORESEEN_VOIDS,
  judgeCase,
  judgeCaseNow,
  type MovedCause,
  type MovedMark,
  WANTED_AS,
  whatMoved,
} from "@civicsmith/slice-case-checks";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { writeVoid } from "./ending.ts";
import { type Held, keptOf, stateOf } from "./held.ts";
import { type Named, reached, shownAgain, shownOf } from "./shown.ts";
import { runIn, type State } from "./state.ts";
import { DEALT } from "./tables.ts";
import { accept, json } from "./values.ts";

/** What stands against a case judged again: why it is void and which findings it is of; and whether something could not
 *  be read or told, which alone voids nothing. */
export type Against = {
  readonly why: readonly MovedCause[];
  readonly findings: readonly QuestionId[];
  readonly unread: boolean;
};
const VOIDS: Readonly<Record<string, readonly MovedCause[]>> = CHECK_VOIDS;
/** The cause of a check that fails: the one the table gives it; of several, those that were told of; else, that it
 *  fails. */
const causesOf = (check: string, told: readonly MovedCause[]): readonly MovedCause[] => {
  const voids = VOIDS[check] ?? [];
  if (voids.length === 1) return voids;
  const known = voids.filter((cause) => told.includes(cause));
  return known.length > 0 ? known : ["check_fails"];
};
/** Whether a fault may be of a check that could not be made: it says nothing of where it is or of whom, as one that
 *  threw does. That a withdrawal waits is said so of itself. */
const isPlaceless = (fault: CaseFault): boolean =>
  fault.check !== "withdrawal_waiting" &&
  Object.entries(fault).every(([field, value]) => ["check", "told", "why"].includes(field) || value === null);

/** What stands against a case by what judging it found and what moved. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export function againstOf(
  held: Held,
  { faults, wants }: { readonly faults: readonly CaseFault[]; readonly wants: readonly CaseWant[] },
  moved: CaseMoved,
): Against {
  const why = new Set<MovedCause>(moved.causes);
  const findings = new Set<QuestionId>(moved.findings);
  let unread = moved.untold;
  for (const fault of faults) {
    if (fault.check === "not_publishable") {
      const cause = FORESEEN_VOIDS[fault.why];
      if (cause === null) unread = true;
      else why.add(cause);
      continue;
    }
    const causes = causesOf(fault.check, moved.causes);
    if (isPlaceless(fault) && !(VOIDS[fault.check] ?? []).some((cause) => moved.causes.includes(cause))) unread = true;
    else for (const cause of causes) why.add(cause);
    const of = held.findings.find(({ key }) => key === fault.finding);
    if (of !== undefined) findings.add(of.finding);
  }
  for (const want of wants) {
    if (want.want === "readable") {
      unread = true;
      continue;
    }
    for (const cause of causesOf(WANTED_AS[want.want], moved.causes)) why.add(cause);
    if ("finding" in want) findings.add(want.finding);
  }
  return { why: [...why], findings: [...findings], unread };
}

/** Notes how far what moved was dealt with. */
export const deal = (tx: Transaction, { draft: { project }, preparation }: Held, mark: MovedMark, at: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${DEALT} SET mark = ${json(mark)}, looked = ${at} WHERE project = ${project} AND preparation = ${preparation}`,
  );

// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export async function settleRun(state: State, ctx: CallContext, named: Named) {
  const { checking } = state.given;
  const door = reached(state, ctx, named, "preparer");
  if (!door.ok) return door;
  const kept = keptOf(door.value);
  if (stateOf(state, door.value).stands.is !== "undetermined" || kept === null)
    return accept(shownOf(state, ctx, door.value));
  // Taken before the judging begins: what it finds whole deals with everything up to here.
  const before = whatMoved(checking, kept, door.value.mark);
  const judged = await judgeCase(checking, ctx, kept);
  const again = reached(state, ctx, named, "preparer");
  if (!again.ok) return again;
  const held = again.value;
  if (judged.ok && stateOf(state, held).stands.is === "undetermined") {
    // What judging waited for may have moved meanwhile, and what may be told of a source is asked last.
    const last = judgeCaseNow(checking, ctx, kept, before.mark);
    const { faults, wants, foreseen } = judged.value;
    const { why, findings, unread } = againstOf(held, { faults: [...faults, ...last.faults], wants }, last.moved);
    state.transact(ctx, named.project, (tx) => {
      if (why.length > 0) writeVoid(state, tx, held, { why, findings }, null);
      else if (!unread && foreseen) deal(tx, held, last.moved.mark, state.instant());
      return accept(true);
    });
  }
  return accept(shownAgain(state, ctx, named.project, held.preparation));
}
