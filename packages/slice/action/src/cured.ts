// What goes beside Civicsmith's statement that a rule was not followed, wherever that stands outside the team: what put the
// breach right, as far as it may be told there, or why the statement isn't given. Which cure counts is judged by
// `curesBeside` of `slice/success-records` alone, as for a case.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { mayStandOutside } from "@civicsmith/slice-action-keeping";
import { type CureShown, statementOf } from "@civicsmith/slice-determinations";
import { curesBeside } from "@civicsmith/slice-success-records";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

type Of = Parameters<typeof C.curesOutside>[2];
const reasonIs = (facts: readonly object[], why: string): boolean =>
  facts.some((one) => "code" in one && one.code === why);

/** One cure as it may be told outside, or which documents stand in its way, and whether that is withheld from the call. */
function told(state: State, ctx: CallContext, { norm, portion }: Of, { by }: CureShown) {
  const inTheWay = new Set<Id<string>>();
  const mayGo = (document: Id<string>): boolean => {
    const may = mayStandOutside(state.handle, document);
    if (!may) inTheWay.add(document);
    return may;
  };
  if ("undone" in by) {
    const beside: C.CureBeside | null = mayGo(by.undone.document as Id<string>) ? by : null;
    return { beside, inTheWay, isWithheld: false };
  }
  const later = statementOf(state.given.determinations, ctx, by.followed, { norm, portion }, mayGo);
  const beside: C.CureBeside | null = later.ok ? { followed: later.value } : null;
  return { beside, inTheWay, isWithheld: !later.ok && reasonIs(later.facts ?? [], "withheld") };
}
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export function curesOutside(state: State, ctx: CallContext, of: Of): C.CuresOutside {
  const { stand, withdrawn, isTold } = curesBeside(state.given.successes, ctx, of);
  if (!isTold) return { none: "withheld", inTheWay: [] };
  if (withdrawn) return { none: "cure_withdrawn", inTheWay: [] };
  const each = stand.map((one) => told(state, ctx, of, one));
  const cures = each.flatMap(({ beside }) => beside ?? []);
  if (cures.length > 0 || each.length === 0) return { cures };
  if (each.some(({ isWithheld }) => isWithheld)) return { none: "withheld", inTheWay: [] };
  return { none: "not_publishable", inTheWay: [...new Set(each.flatMap(({ inTheWay }) => [...inTheWay]))] };
}
/** Whether the call sees a cure of a breach that not all the project sees, or that nothing shows any more, and nothing that goes
 *  out says of any. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isCuredApart(state: State, ctx: CallContext, of: Of): boolean {
  const { stand, apart } = curesBeside(state.given.successes, ctx, of);
  return stand.length === 0 && apart.length > 0;
}
