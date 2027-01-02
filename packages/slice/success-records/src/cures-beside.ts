// What put a breach right, for where Civicsmith states that breach outside the team and outside a case: a letter, and a
// packet for counsel (rule: what goes with a breach outside a case). Which link counts, and which event was withdrawn, is
// judged by `withdrawn.ts` alone, as for a case; here it is only told apart whom it may be told.
import type { Id } from "@civicsmith/kernel-grammar";
import { type CureLinked, cureOf, isUndoingBefore } from "@civicsmith/slice-breach-effects";
import { type CureShown, type DeterminationId, determinationSight } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { countsIn } from "./held.ts";
import { heldSeen } from "./once.ts";
import { ownSight } from "./own-acts.ts";
import { State } from "./state.ts";
import {
  cureEventIs,
  cureIs,
  cureWithdrawnAt,
  inLine,
  isCureGone,
  linkedTo,
  mayTellCureWithdrawn,
} from "./withdrawn.ts";

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const curesBeside: typeof C.curesBeside = (handle, ctx, { determination, norm, portion }) => {
  const state = State.of(handle).during(ctx);
  const { determinations, effects, whole } = state.given;
  const project: Id<string> | undefined = inLine(state, determination)?.project;
  if (project === undefined) return { stand: [], withdrawn: false, isTold: true, apart: [] };
  const own = ownSight(state, project);
  const seenAs = (cure: CureShown["cure"]): CureShown | null => {
    const seen = cureOf(effects, ctx, cure);
    return seen.ok ? seen.value : null;
  };
  const isSeen = (cure: CureShown["cure"]): boolean => seenAs(cure) !== null;
  /** Whether a cure that stands no more may have put the breach right still: what it went by was withdrawn or is gone for the
   *  call, or doesn't tell it now, and the later act isn't shown not to have followed the rule, nor either to have come
   *  before the breach by days that the call sees. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:25jh66 — Comparison is three-valued: before, after or undetermined
  const isLeftOpen = ({ cure, because, by, withheld }: CureShown): boolean => {
    if (because === null || because === "breach_reads_otherwise") return false;
    if (because === "order_untold") return withheld || !("followed" in by || isUndoingBefore(effects, whole(), cure));
    if (because !== "act_reads_otherwise" || !("followed" in by)) return true;
    const later = heldSeen(state, ctx, by.followed);
    const reads = later?.norms.find((one) => one.norm === norm && one.portion === portion)?.reads;
    return later?.standing.is === "undetermined" || (reads !== "not_followed" && reads !== "asked_nothing");
  };
  // One by a later act whose event not all the project sees, or knew before that was joined to one that all see, isn't told
  // to all either: who didn't know it would else be refused the breach for a cure that nothing tells them of.
  const isLaterOfAll = ({ by }: CureShown): boolean =>
    "undone" in by || determinationSight(determinations, own, by.followed)?.seesAct === true;
  const stand: CureShown[] = [];
  const gone: CureLinked[] = [];
  const apart: CureShown[] = [];
  for (const one of linkedTo(state, project, determination as DeterminationId, { norm, portion })) {
    const read = cureOf(effects, whole(), one.cure);
    if (!read.ok) continue;
    const { value } = read;
    const isGone = isCureGone(state, project, one);
    const isShown = one.document?.isOwnStill ?? cureEventIs(state, project, one) === "counts";
    // Who linked a later act once its event was withdrawn for the project sees that by another paper, of which this would tell.
    // Of the office's own document no other paper tells anybody.
    const withdrawn = cureWithdrawnAt(state, project, one);
    const isSince = one.document === null && withdrawn !== null && value.at >= withdrawn;
    // A later act judged in another project isn't told to all of this one, as `cureIs` has it.
    const isSeenByAll = one.document === null ? one.project === project : countsIn(state, project, one.document.id);
    const isOfAll = isSeenByAll && !isSince;
    if (isOfAll && isGone && cureIs(state, project, one) === "withdrawn") gone.push(one);
    else if (isOfAll && !isGone && value.stands && isShown && isLaterOfAll(value)) stand.push(value);
    else {
      const seen = seenAs(one.cure);
      if (seen !== null && (isGone || value.stands || isLeftOpen(seen))) apart.push(seen);
    }
  }
  const isWithdrawn = stand.length === 0 && gone.length > 0;
  return {
    stand,
    withdrawn: isWithdrawn,
    isTold: isWithdrawn
      ? gone.some((one) => isSeen(one.cure) && mayTellCureWithdrawn(state, ctx, one))
      : stand.every(({ cure }) => isSeen(cure)),
    apart,
  };
};
