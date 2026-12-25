// Citing, and changing a leg: a leg cited, withdrawn, put back and changed where it stands.
import type { CallContext } from "@civicsmith/kernel-ops";
import { statementInForce } from "@civicsmith/slice-bias";
import type { AppliedHere, HeldBasis, HeldLeg, HeldQuestion } from "@civicsmith/slice-question-keeping";
import { hunchOwed, legKeyOf, textJudged } from "@civicsmith/slice-question-keeping";
import { citableStill, judgeLeg, type LettersStated, legRead, lettersJudged } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { carry, statedOf } from "./carry.ts";
import type { ArgsOf } from "./declare.ts";
import { LEGS_MAX } from "./declare.ts";
import {
  atOnce,
  course,
  named,
  owe,
  refuseLeg,
  regrounded,
  rekeyed,
  type State,
  stillHeld,
  withdrawnFrom,
} from "./state.ts";
import { accept, must, refuseOver } from "./values.ts";

/** A text or `null`, as a document holds it. */
const noteJudged = (note: string | null) => (note === null ? accept(null) : textJudged(note, "note"));
/** Whether a leg rests on this very thing, in whichever role. */
export const sameThing = (one: HeldLeg, target: HeldLeg["target"]): boolean =>
  legKeyOf(one.target, "supports") === legKeyOf(target, "supports");

/** Why a leg may not stand beside others of its basis: the same leg is there, or one on the same thing in its other role,
 *  and of the two one is a hunch and the other none. */
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
export function clashing(
  state: State,
  ctx: CallContext,
  others: readonly HeldLeg[],
  leg: Pick<HeldLeg, "leg" | "target" | "hunch">,
) {
  const same = others.find((one) => one.leg === leg.leg);
  if (same !== undefined) return refuseLeg(state, ctx, "leg_held", same);
  const unlike = others.find((one) => one.hunch !== leg.hunch && sameThing(one, leg.target));
  return unlike === undefined ? null : refuseLeg(state, ctx, "held_unmarked", unlike);
}
/** Why a leg may not stand in the live basis beside the others as it is marked: the same leg is there; the question owes
 *  a hunch on the thing, and it would be none; or it would be one beside a leg on the thing that is none. `but` is the
 *  leg's own key, where it is there already. */
export function besideRefused(
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
  leg: Pick<HeldLeg, "leg" | "target" | "hunch">,
  but: string | null,
) {
  const others = question.live.legs.filter((one) => one.leg !== but);
  const refused = clashing(state, ctx, others, leg);
  if (refused?.code === "leg_held") return refused;
  if (!leg.hunch && hunchOwed(question, leg.target)) {
    const all = [...question.live.legs, ...question.withdrawn.map((one) => one.leg)];
    const owed = all.find((one) => one.hunch && sameThing(one, leg.target));
    if (owed === undefined) throw new TypeError("citing: a hunch is owed that no leg has the mark of");
    return refuseLeg(state, ctx, "hunch_uncleared", owed);
  }
  return refused;
}

/** The live basis with one leg more, or why there is no room. */
const withLeg = (live: HeldBasis, leg: HeldLeg) =>
  live.legs.length >= LEGS_MAX
    ? refuseOver("legs_over", "bound", LEGS_MAX)
    : accept({ ...live, legs: [...live.legs, leg] });

/** What an act on one leg answers: the question, and the leg as it now reads. */
async function answered(state: State, ctx: CallContext, after: HeldQuestion, leg: HeldLeg) {
  return accept({ question: after.id, leg: await legRead(state.given.reading, ctx, after, null, leg.leg) });
}

export async function citeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.citeLeg>) {
  const { question, rests, role, stated, hunch, drafted, limited } = args;
  const wrote = await course(
    state,
    ctx,
    { question },
    {
      judge: async (before) => {
        const note = noteJudged(args.note);
        if (!note.ok) return note;
        const judged = await judgeLeg(state.given.reading, ctx, before, { as: "cited", rests, role }, limited);
        if (!judged.ok) return judged;
        const letters = lettersJudged(judged.value, stated, hunch, note.value);
        return letters.ok ? accept({ leg: judged.value, note: note.value }) : letters;
      },
      write: (tx, before, judged) => {
        const placed = citableStill(state.given.reading, tx, ctx, before, judged.leg);
        if (!placed.ok) return placed;
        const at = state.instant();
        const given = { by: ctx.caller, at, owed: false, placed: placed.value, stated, hunch, drafted };
        const leg = carry("cited", null, { ...given, note: judged.note });
        const refused = besideRefused(state, ctx, before, leg, null);
        if (refused !== null) return refused;
        const live = withLeg(before.live, leg);
        if (!live.ok) return live;
        return accept({
          next: { live: live.value, withdrawn: withdrawnFrom(live.value.legs, before.withdrawn) },
          did: "leg_cited",
          said: { on: leg },
          also: () => owe(tx, before.id, leg.target, at),
          more: leg,
        });
      },
      passes: { question_over: "legs_over" },
      cites: true,
    },
  );
  return wrote.ok ? answered(state, ctx, wrote.value.after, wrote.value.more) : wrote;
}

export async function withdrawRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.withdrawLeg>) {
  const wrote = await course(
    state,
    ctx,
    { question: args.question },
    {
      judge: atOnce,
      write: (_tx, before) => {
        const found = named(state, ctx, before.live.legs, args.leg);
        if (!found.ok) return found;
        const reason = textJudged(args.reason, "reason");
        if (!reason.ok) return reason;
        const leg = found.value;
        const legs = before.live.legs.filter((one) => one !== leg);
        if (leg.ground !== null && !stillHeld(legs, leg.ground))
          return refuseOver("ground_left_empty", "ground", leg.ground);
        const [by, at] = [ctx.caller, state.instant()];
        const grouping =
          leg.ground === null
            ? { live: { ...before.live, legs } }
            : { live: { legs, grounds: regrounded(before.live.grounds, [leg.ground], by, at) }, structure: { by, at } };
        return accept({
          next: { ...grouping, withdrawn: withdrawnFrom(legs, [...before.withdrawn, { leg, by, at }]) },
          did: "leg_withdrawn",
          said: { reason: reason.value, on: leg },
          more: null,
        });
      },
      passes: { in_published_case: "in_published_case" },
    },
  );
  return wrote.ok ? accept({ question: wrote.value.after.id }) : wrote;
}

/** Whether a statement recorded with a leg is in force in the lens it was applied under. One of which that can't be
 *  told stays, since a leg must not read stronger for being put back. */
// canon:6k525y — Whether one statement is in force can be asked, and asking writes nothing
const inForce =
  (state: State, ctx: CallContext) =>
  ({ project, statement }: AppliedHere): boolean =>
    statementInForce(state.given.bias, ctx, project, statement).inForce !== false;

export async function restoreRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.restoreLeg>) {
  const { question, role, limited } = args;
  /** The leg withdrawn, and the letters it may have: none, where the question owes a hunch on the thing. */
  const withdrawn = (before: HeldQuestion) => {
    const legs = before.withdrawn.map(({ leg }) => leg);
    const found = named(state, ctx, legs, args.leg);
    if (!found.ok) return found;
    const owed = hunchOwed(before, found.value.target);
    const stated: LettersStated = owed ? { capture: null, connection: null } : statedOf(found.value);
    return accept({ leg: found.value, owed, stated });
  };
  const wrote = await course(
    state,
    ctx,
    { question },
    {
      judge: async (before) => {
        const reason = textJudged(args.reason, "reason");
        if (!reason.ok) return reason;
        const found = withdrawn(before);
        if (!found.ok) return found;
        const rests = { target: found.value.leg.target };
        const judged = await judgeLeg(state.given.reading, ctx, before, { as: "cited", rests, role }, limited);
        return judged.ok ? accept({ leg: judged.value, reason: reason.value }) : judged;
      },
      write: (tx, before, judged) => {
        const found = withdrawn(before);
        if (!found.ok) return found;
        const { leg: from, owed, stated } = found.value;
        const letters = lettersJudged(judged.leg, stated, owed, from.note);
        if (!letters.ok) return letters;
        const placed = citableStill(state.given.reading, tx, ctx, before, judged.leg);
        if (!placed.ok) return placed;
        const at = state.instant();
        const given = { by: ctx.caller, at, owed, placed: placed.value, inForce: inForce(state, ctx) };
        const leg = carry("restored", from, given);
        const same = before.live.legs.find((one) => one.leg === leg.leg);
        if (same !== undefined) return refuseLeg(state, ctx, "leg_held", same);
        const live = withLeg(before.live, leg);
        if (!live.ok) return live;
        const others = before.withdrawn.filter((one) => one.leg.leg !== from.leg);
        return accept({
          next: { live: live.value, withdrawn: withdrawnFrom(live.value.legs, others) },
          did: "leg_restored",
          said: { reason: judged.reason, on: leg },
          also: (after) => {
            rekeyed(tx, after, from.leg, leg.leg);
            owe(tx, before.id, leg.target, at);
          },
          more: leg,
        });
      },
      passes: { question_over: "legs_over" },
      cites: true,
    },
  );
  return wrote.ok ? answered(state, ctx, wrote.value.after, wrote.value.more) : wrote;
}

export async function changeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.changeLeg>) {
  const { question, role, stated, hunch, drafted } = args;
  /** The leg as the member read it, or why it is not that any more. */
  const asRead = (before: HeldQuestion) => {
    const found = named(state, ctx, before.live.legs, args.leg);
    if (!found.ok) return found;
    const isMoved = found.value.at !== args.was || found.value.at === state.instant();
    return isMoved ? refuseLeg(state, ctx, "leg_moved", found.value) : found;
  };
  const wrote = await course(
    state,
    ctx,
    { question },
    {
      judge: async (before) => {
        const found = asRead(before);
        if (!found.ok) return found;
        const reason = textJudged(args.reason, "reason");
        if (!reason.ok) return reason;
        const note = noteJudged(args.note);
        if (!note.ok) return note;
        // It cites nothing new, so it is asked for its letters alone, and what became of the thing is no bar.
        const standing = { as: "standing", leg: found.value } as const;
        const judged = must(await judgeLeg(state.given.reading, ctx, before, standing, false), "a leg that stands");
        const letters = lettersJudged(judged, stated, hunch, note.value);
        return letters.ok ? accept({ reason: reason.value, note: note.value }) : letters;
      },
      write: (tx, before, judged) => {
        const found = asRead(before);
        if (!found.ok) return found;
        const from = found.value;
        const [by, at] = [ctx.caller, state.instant()];
        const given = { by, at, owed: false, role, stated, hunch, note: judged.note, drafted };
        const leg = carry("changed", from, given);
        const refused = besideRefused(state, ctx, before, leg, from.leg);
        if (refused !== null) return refused;
        const legs = before.live.legs.map((one) => (one === from ? leg : one));
        const lost = from.ground !== null && leg.ground === null ? from.ground : null;
        if (lost !== null && !stillHeld(legs, lost)) return refuseOver("ground_left_empty", "ground", lost);
        const grouping =
          lost === null
            ? { live: { ...before.live, legs } }
            : { live: { legs, grounds: regrounded(before.live.grounds, [lost], by, at) }, structure: { by, at } };
        return accept({
          next: { ...grouping, withdrawn: withdrawnFrom(legs, before.withdrawn) },
          did: "leg_changed",
          said: { reason: judged.reason, on: leg },
          also: (after) => rekeyed(tx, after, from.leg, leg.leg),
          more: leg,
        });
      },
      passes: { in_published_case: "in_published_case" },
    },
  );
  return wrote.ok ? answered(state, ctx, wrote.value.after, wrote.value.more) : wrote;
}
