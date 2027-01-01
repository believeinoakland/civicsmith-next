// Settling a case that reads undetermined: whether what moved bears on it is worked out in the session of whoever
// prepared it, by judging it whole over its own text.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type CaseFault,
  type CaseWant,
  CHECK_VOIDS,
  FORESEEN_VOIDS,
  type MovedCause,
  type RuleMovement,
  WANTED_AS,
} from "@civicsmith/slice-case-check-forms";
import {
  type CaseKept,
  type CaseMoved,
  judgeCase,
  judgeCaseNow,
  type MovedMark,
  whatMoved,
} from "@civicsmith/slice-case-checks";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type Held, isOpen, keptOf } from "./held.ts";
import { looksOf } from "./owners.ts";
import { type Named, reached, shownOf } from "./shown.ts";
import { runIn, type State } from "./state.ts";
import { DEALT } from "./tables.ts";
import { accept, json } from "./values.ts";
import { toldOf, writeVoid } from "./voiding.ts";

/** What stands against a case judged again: why it is void and which findings it is of; and whether something could not
 *  be read or told, which alone voids nothing. */
export type Against = {
  readonly why: readonly MovedCause[];
  readonly findings: readonly QuestionId[];
  readonly rules: readonly RuleMovement[];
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
    if (fault.unmade) {
      unread = true;
      continue;
    }
    if (fault.check === "not_publishable") {
      const cause = fault.why === null ? null : FORESEEN_VOIDS[fault.why];
      if (cause === null) unread = true;
      else why.add(cause);
      continue;
    }
    for (const cause of causesOf(fault.check, moved.causes)) why.add(cause);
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
  // Of what a check finds to differ nobody knows here whether whoever reads it may see why.
  return { why: [...why], findings: [...findings], rules: moved.rules ?? [], unread };
}

/** Notes how far what moved was dealt with. */
export const deal = (tx: Transaction, { draft: { project }, preparation }: Held, mark: MovedMark, at: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${DEALT} SET mark = ${json(mark)}, looked = ${at} WHERE project = ${project} AND preparation = ${preparation}`,
  );

/** What stands against a case by the record at this instant, asked with nothing waited for; one that can't be asked is
 *  told as such and never as a fault. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function judgedNow(state: State, ctx: CallContext, kept: CaseKept, after: MovedMark | null) {
  try {
    return judgeCaseNow(state.given.checking, ctx, kept, after);
  } catch {
    const moved: CaseMoved = { causes: [], findings: [], untold: true, expunged: false, mark: after as MovedMark };
    return { faults: [], moved };
  }
}
/** How far what moved up to now goes, `null` where that can't be asked. */
function markOf(state: State, kept: CaseKept, after: MovedMark | null): MovedMark | null {
  try {
    return whatMoved(state.given.checking, kept, after).mark;
  } catch {
    return null;
  }
}
const alike = <T>(values: readonly T[]): readonly T[] => [...new Map(values.map((one) => [json(one), one])).values()];

/** A case judged again whole over its own text: how it stands once judging has waited; what stands against it, `null`
 *  where it could not be judged at all or has its check no more; and what was found. */
export type Weighed = {
  readonly held: Held;
  readonly stands: C.HeldState;
  readonly against: (Against & { readonly moved: CaseMoved }) | null;
  readonly faults: readonly CaseFault[];
  readonly wants: readonly CaseWant[];
};
/** Judges a prepared case again, whole, in the session of whoever prepared it; `door` lets them in again once that has
 *  waited. It writes nothing but a void it finds. */
// canon:8ghvb1 — Undetermined is a first-class answer
export async function weigh<R extends { readonly ok: false }>(
  state: State,
  ctx: CallContext,
  asked: Held,
  door: () => { readonly ok: true; readonly value: Held } | R,
) {
  const { checking } = state.given;
  const kept = keptOf(asked);
  // Taken before the judging begins: what it finds whole deals with everything up to here.
  const before = kept === null ? null : markOf(state, kept, asked.mark);
  const judged = kept === null || before === null ? null : await judgeCase(checking, ctx, kept);
  const again = door();
  if (!again.ok) return again;
  const held = again.value;
  const { stands } = toldOf(state, held);
  if (kept === null || before === null || judged === null || !judged.ok || !isOpen(stands))
    return accept<Weighed>({ held, stands, against: null, faults: [], wants: [] });
  // What judging waited for may have moved meanwhile, and what may be told of a source is asked last.
  const { moved, faults: lapsed } = judgedNow(state, ctx, kept, before);
  const faults = alike([...judged.value.faults, ...lapsed]);
  const { wants, foreseen } = judged.value;
  const { why, findings, rules, unread } = againstOf(held, { faults, wants }, moved);
  const against = { why, findings, rules, unread: unread || !foreseen, moved };
  return accept<Weighed>({ held, stands, against, faults, wants });
}
/** Notes, once judging found a case whole, that nothing which had moved bears on it. */
export const settled = (state: State, ctx: CallContext, held: Held, mark: MovedMark): void =>
  void state.transact(ctx, held.draft.project, (tx) => {
    deal(tx, held, mark, state.instant());
    return accept(true);
  });

// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export async function settleRun(state: State, ctx: CallContext, named: Named) {
  const door = () => reached(state, ctx, named, "preparer");
  const entered = door();
  if (!entered.ok) return entered;
  const looks = await looksOf(state, named.project);
  const first = door();
  if (!first.ok) return first;
  if (toldOf(state, first.value).stands.is !== "undetermined") return accept(shownOf(state, ctx, first.value, looks));
  const weighed = await weigh(state, ctx, first.value, door);
  if (!weighed.ok) return weighed;
  const { held, stands, against } = weighed.value;
  if (stands.is === "undetermined" && against !== null) {
    const { why, findings, rules, unread, moved } = against;
    if (why.length > 0)
      state.transact(ctx, named.project, (tx) => {
        writeVoid(state, tx, held, { why, findings, rules }, null, moved);
        return accept(true);
      });
    else if (!unread) settled(state, ctx, held, moved.mark);
  }
  // Judging took its time, and where the owners stand is told by what they may see now.
  const looksNow = await looksOf(state, named.project);
  const last = door();
  return last.ok ? accept(shownOf(state, ctx, last.value, looksNow)) : last;
}
