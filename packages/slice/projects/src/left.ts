// What a closing keeps and answers: what is still missing, and what goes on.
import type { Id } from "@civicsmith/kernel-grammar";
import { waitsOf } from "@civicsmith/slice-inquiry";
import { stancesNow } from "@civicsmith/slice-project-stances";
import { workLeft } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import type { LeftHeld } from "./acts.ts";
import type { Eyes } from "./eyes.ts";
import { needsHeld } from "./objective.ts";

/** The gaps as `gapsOf` gives them to this reader now, with the ids of all that the condition was read from. */
export async function leftNow(eyes: Eyes): Promise<LeftHeld> {
  const { state, project } = eyes;
  if (needsHeld(state, project).length > 0) throw new TypeError("projects: the gaps of a condition can't be read yet");
  // canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
  return { state: "cannot_be_computed", gaps: [], more: false, withheld: false, from: [] };
}

/** What goes on in the project, as this reader may see it. */
export async function workNow(eyes: Eyes): Promise<C.WorkGoesOn> {
  const { state, ctx, project } = eyes;
  const { stances, steps, inquiries } = state.given;
  const drawn: readonly Id<string>[] = stancesNow(stances, project, null)
    .filter((stance) => stance.state !== "left")
    .map(({ question }) => question);
  const seen = drawn.filter((question) => eyes.shows([question]));
  const left = await workLeft(steps, ctx, project, seen);
  const waits = seen.some((question) => {
    const held = waitsOf(inquiries, ctx, question);
    return held.ok && held.value.some(({ ended }) => ended === null);
  });
  return {
    open: left.open,
    awaited: left.awaited || waits,
    fetches: null,
    quietSince: null,
    withheld: seen.length < drawn.length,
  };
}
