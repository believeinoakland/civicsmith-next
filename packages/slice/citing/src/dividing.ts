// A question divided into those it is really made of.
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type HeldLeg,
  type HeldQuestion,
  type LegKey,
  openHeld,
  type QuestionId,
  textJudged,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { judgeCarried, placeCarried } from "./accounts.ts";
import { carry } from "./carry.ts";
import type { ArgsOf } from "./declare.ts";
import { answersCarried } from "./pairings.ts";
import { course, named, owe, refuseLeg, type State, seenIn } from "./state.ts";
import { accept, atPlace, refuseOver } from "./values.ts";

/** How many questions one is divided into. */
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
const PARTS_LEAST = 2;
const PARTS_MOST = 20;

/** The legs each question to come of it takes, by their place in the basis; every live leg with one of them at least. */
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
// canon:qrbnq1 — Dividing needs an authored reason, and the parent records where every leg went
function shared(state: State, ctx: CallContext, { live: { legs } }: HeldQuestion, parts: readonly C.PartAsked[]) {
  if (parts.length < PARTS_LEAST) return refuseOver("parts_miscounted", "bound", PARTS_LEAST);
  if (parts.length > PARTS_MOST) return refuseOver("parts_miscounted", "bound", PARTS_MOST);
  const taken: (readonly HeldLeg[])[] = [];
  for (const [place, part] of parts.entries()) {
    if (part.legs.length === 0) return refuseOver("part_legless", "place", place);
    for (const key of part.legs) if (!named(state, ctx, legs, key).ok) return refuseOver("leg_unknown", "leg", key);
    taken.push(legs.filter((one) => part.legs.includes(one.leg)));
  }
  const left = legs.filter((one) => !taken.some((some) => some.includes(one)));
  // One the member can place is named before one they may not see, which alone ends the matter for them.
  const unplaced = seenIn(state, ctx, left)[0] ?? left[0];
  return unplaced === undefined ? accept(taken) : refuseLeg(state, ctx, "leg_unplaced", unplaced);
}

export async function divideRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.divideQuestion>) {
  const { question, seen, parts, acknowledged, limited = false } = args;
  const wrote = await course(
    state,
    ctx,
    { question, seen },
    {
      judge: async (before) => {
        const reason = textJudged(args.reason, "reason");
        if (!reason.ok) return reason;
        const taken = shared(state, ctx, before, parts);
        if (!taken.ok) return taken;
        const legs = await judgeCarried(state, ctx, before, before.live.legs, limited);
        return legs.ok ? accept({ reason: reason.value, legs: legs.value }) : legs;
      },
      write: (tx, before, judged) => {
        const taken = shared(state, ctx, before, parts);
        if (!taken.ok) return taken;
        // The questions to come are seen by whom this one is, so a leg may rest in each of them where it may rest here.
        const placed = placeCarried(state, tx, ctx, before, before.live.legs, judged.legs, limited);
        if (!placed.ok) return placed;
        const at = state.instant();
        const legs = new Map(
          placed.value.map(({ leg, placed: now }) => [
            leg,
            carry("into_part", leg, { by: ctx.caller, at, owed: false, placed: now }),
          ]),
        );
        const dividedInto: { readonly question: QuestionId; readonly legs: readonly LegKey[] }[] = [];
        for (const [place, part] of parts.entries()) {
          const own = (taken.value[place] ?? []).flatMap((one) => legs.get(one) ?? []);
          const opened = openHeld(state.given.writing, tx, ctx, {
            words: part.question,
            drafted: part.drafted,
            about: part.about,
            // What is asked of a requirement is asked by the question as a whole, and by none of its parts.
            requirement: null,
            acknowledged,
            project: before.askedIn,
            legs: own,
            surfaced: null,
            opened: null,
            dividedFrom: before,
          });
          if (!opened.ok) {
            const { code } = opened;
            if (code === "instance_unknown")
              throw new TypeError("citing: a part of a question was refused as surfaced");
            return atPlace({ ...opened, code }, place);
          }
          const { id } = opened.value.question;
          dividedInto.push({ question: id, legs: own.map((one) => one.leg) });
          for (const one of own) {
            owe(tx, id, one.target, at);
            answersCarried(tx, before.id, id, one.leg);
          }
        }
        return accept({
          next: { state: "divided" as const, dividedInto },
          did: "divided" as const,
          said: { reason: judged.reason },
          acknowledged,
          more: dividedInto.map((one) => one.question),
        });
      },
      passes: {
        question_aside: "question_aside",
        in_published_case: "in_published_case",
        rested_on: "rested_on",
        person_unacknowledged: "person_unacknowledged",
      },
      cites: true,
    },
  );
  if (!wrote.ok) return wrote;
  const { after, more } = wrote.value;
  return accept({ question: after.id, seen: after.seen, parts: more });
}
