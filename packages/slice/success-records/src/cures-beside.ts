// What put a breach right, for where Civicsmith states that breach outside the team and outside a case: a letter, and a
// packet for counsel (rule: what goes with a breach outside a case). Which link counts, and which event was withdrawn, is
// judged by `withdrawn.ts` alone, as for a case; here it is only told apart whom it may be told.
import type { Id } from "@civicsmith/kernel-grammar";
import { cureOf } from "@civicsmith/slice-breach-effects";
import { type CureShown, type DeterminationId, determinationSight } from "@civicsmith/slice-determinations";
import { eventWithdrawn } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { countsIn } from "./held.ts";
import { ownSight } from "./own-acts.ts";
import { State } from "./state.ts";
import { cureIs, eventIs, inLine, isCureGone, linkedTo, mayTellWithdrawn } from "./withdrawn.ts";

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const curesBeside: typeof C.curesBeside = (handle, ctx, { determination, norm, portion }) => {
  const state = State.of(handle).during(ctx);
  const { determinations, effects, time, whole } = state.given;
  const project: Id<string> | undefined = inLine(state, determination)?.project;
  if (project === undefined) return { stand: [], withdrawn: false, isTold: true, apart: [] };
  const own = ownSight(state, project);
  const isSeen = (cure: CureShown["cure"]): boolean => cureOf(effects, ctx, cure).ok;
  // One by a later act whose event not all the project sees, or knew before that was joined to one that all see, isn't told
  // to all either: who didn't know it would else be refused the breach for a cure that nothing tells them of.
  const isLaterOfAll = ({ by }: CureShown): boolean =>
    "undone" in by || determinationSight(determinations, own, by.followed)?.seesAct === true;
  const stand: CureShown[] = [];
  const gone: { readonly cure: CureShown["cure"]; readonly event: string }[] = [];
  const apart: CureShown[] = [];
  for (const one of linkedTo(state, project, determination as DeterminationId, { norm, portion })) {
    const read = cureOf(effects, whole(), one.cure);
    if (!read.ok) continue;
    const { value } = read;
    const isGone = isCureGone(state, project, one);
    const isShown = one.document?.isOwnStill ?? eventIs(state, project, one.event) === "counts";
    // Who linked it once the event was withdrawn for the project sees that event by another paper, of which this would tell.
    const withdrawn = eventWithdrawn(time, own, one.event);
    const isSince = withdrawn.length > 0 && withdrawn.every((its) => value.at >= its.at);
    // A later act judged in another project isn't told to all of this one, as `cureIs` has it.
    const isSeenByAll = one.document === null ? one.project === project : countsIn(state, project, one.document.id);
    const isOfAll = isSeenByAll && !isSince;
    if (isOfAll && isGone && cureIs(state, project, one) === "withdrawn") gone.push(one);
    else if (isOfAll && !isGone && value.stands && isShown && isLaterOfAll(value)) stand.push(value);
    else if ((isGone || value.stands) && isSeen(one.cure)) apart.push(value);
  }
  const isWithdrawn = stand.length === 0 && gone.length > 0;
  return {
    stand,
    withdrawn: isWithdrawn,
    isTold: isWithdrawn
      ? gone.some(({ cure, event }) => isSeen(cure) && mayTellWithdrawn(state, ctx, event))
      : stand.every(({ cure }) => isSeen(cure)),
    apart,
  };
};
