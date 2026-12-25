// The one starter of what stands beneath `slice/docket`, for the tests' world of each piece the docket is parted in. It
// starts none of those pieces, so that the tests of each can use it. A world starts its pieces over what this gives, and
// then opens it.
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { type Given, startBeneath } from "./beneath.ts";
import { using } from "./using.ts";

export { aboveOf, type Given, type Gives } from "./beneath.ts";
export { actor, at, bytesOf, type CallerName, DUES, id, MINE, TIPS, value } from "./callers.ts";
export type { Who } from "./using.ts";

/** Starts everything beneath the docket: its handles; `gives`, which the pieces are started with; the makers of their
 *  holds; `here`, what is true, which a test may change at any moment; and what a test does. */
export async function startBeneathDocket(state: DurableObjectState, env: CasesEnv, given: Given) {
  const beneath = await startBeneath(state, env, given);
  return { ...beneath, ...using(beneath) };
}

export type World = Awaited<ReturnType<typeof startBeneathDocket>>;
