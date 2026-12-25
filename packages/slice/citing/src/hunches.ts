// Clearing a hunch: by what the record earns the leg now, or by the claim holding without it.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type HeldLeg, type HeldQuestion, textJudged } from "@civicsmith/slice-question-keeping";
import { judgeLeg, lettersJudged } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { carry } from "./carry.ts";
import type { ArgsOf } from "./declare.ts";
import { sameThing } from "./legs.ts";
import { course, named, refuseLeg, regrounded, type State, stillHeld } from "./state.ts";
import { accept, must, refuse, refuseOver } from "./values.ts";

/** Whether the record earns a leg a connection to its question: asked as the strongest letter that could be stated on
 *  it, of which the refusal tells what is earned in its place, `null` for nothing. */
// canon:wg4kft — A hunch or bias is graded as true only when the evidence supports it through solid reasoning
async function isEvidenced(state: State, ctx: CallContext, before: HeldQuestion, leg: HeldLeg): Promise<boolean> {
  const judged = must(
    await judgeLeg(state.given.reading, ctx, before, { as: "standing", leg }, false),
    "a leg that stands",
  );
  const letters = lettersJudged(judged, { capture: null, connection: "A" }, false, leg.note);
  if (letters.ok) return true;
  const earned = letters.facts?.find((one) => one.name === "earned");
  return letters.code === "letter_unearned" && earned?.value != null;
}

export async function clearRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.clearHunch>) {
  const { question, seen, how } = args;
  const hunch = (before: HeldQuestion) => {
    const found = named(state, ctx, before.live.legs, args.leg);
    return !found.ok || found.value.hunch ? found : refuseLeg(state, ctx, "not_a_hunch", found.value);
  };
  const wrote = await course(
    state,
    ctx,
    { question, seen },
    {
      judge: async (before) => {
        const found = hunch(before);
        if (!found.ok) return found;
        const reason = textJudged(args.reason, "reason");
        if (!reason.ok) return reason;
        if (how === "evidenced" && !(await isEvidenced(state, ctx, before, found.value)))
          return refuseLeg(state, ctx, "hunch_unevidenced", found.value);
        return accept(reason.value);
      },
      write: (_tx, before, reason) => {
        const found = hunch(before);
        if (!found.ok) return found;
        const [by, at] = [ctx.caller, state.instant()];
        const isCleared = (one: HeldLeg) => one.hunch && sameThing(one, found.value.target);
        const unmarked = (one: HeldLeg) => (isCleared(one) ? carry("evidenced", one, { by, at, owed: false }) : one);
        const gone = before.live.legs.filter(isCleared);
        const cleared = [...before.cleared, ...gone.map((leg) => ({ leg, how, by, at, reason }))];
        // The mark goes from the thing, so a leg withdrawn on it is put back from now on as any other is.
        const withdrawn = before.withdrawn.map((one) => ({ ...one, leg: unmarked(one.leg) }));
        const shared = { cleared, withdrawn };
        const act = { did: "hunch_cleared", said: { reason, on: found.value }, more: null } as const;
        if (how === "evidenced")
          return accept({
            next: { ...shared, live: { ...before.live, legs: before.live.legs.map(unmarked) } },
            ...act,
          });

        // canon:crekvg — Clearing a hunch means the case still holds without it
        const legs = before.live.legs.filter((one) => !isCleared(one));
        const lost = [...new Set(gone.flatMap(({ ground }) => ground ?? []))];
        const empty = lost.find((one) => !stillHeld(legs, one));
        if (empty !== undefined) return refuseOver("needs_the_hunch", "ground", empty);
        if (!legs.some((one) => one.role === "supports")) return refuse("needs_the_hunch");
        const grounds = regrounded(before.live.grounds, lost, by, at);
        const grouping = lost.length === 0 ? {} : { structure: { by, at } };
        return accept({ next: { ...shared, live: { legs, grounds }, ...grouping }, ...act });
      },
      passes: { in_published_case: "in_published_case" },
    },
  );
  return wrote.ok ? accept({ question: wrote.value.after.id, seen: wrote.value.after.seen }) : wrote;
}
