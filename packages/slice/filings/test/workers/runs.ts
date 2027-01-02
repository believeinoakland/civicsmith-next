// What the assistant's runs had read, which a case says: the work this package asks for goes by a kernel of its own here,
// told by whoever may see all of that. As far as a case says nothing, everybody may.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHold, type ExpungeGround } from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  leftWordsTakers,
  registerRoute,
  registerRunReads,
  type WorkKernel,
  wordsForgetters,
} from "@civicsmith/kernel-work";
import { actor, value, type World } from "@civicsmith/world";
import { FILINGS_PACKAGE, FILINGS_WORK } from "../../contract.ts";

type Runs = { readonly work: WorkKernel; seesAll: (caller: CallContext["caller"]) => boolean };
const held = new WeakMap<World, Runs>();
export function runsOf(w: World): Runs {
  const known = held.get(w);
  if (known !== undefined) return known;
  const runs: Runs = { work: createWork(w.randomness), seesAll: () => true };
  held.set(w, runs);
  value(
    registerRunReads(runs.work, {
      seen:
        ({ caller }) =>
        () =>
          runs.seesAll(caller) || "gone",
    }),
  );
  value(
    registerRoute(runs.work, {
      route: "member",
      registered: () => undefined,
      take: async (_ctx, request) => {
        w.requests.push(request);
        return { ok: true, value: true };
      },
    }),
  );
  return runs;
}
export const workOf = (w: World) => value(bindWorkPackage(runsOf(w).work, FILINGS_PACKAGE.name, [FILINGS_WORK]));
/** Has this package forget the words of what a run proposed from an instant on, since something it had read went. */
export function forgets(
  w: World,
  from: Instant,
  ground: Exclude<ExpungeGround["ground"], "court_order" | "lawful_demand">,
) {
  const given = wordsForgetters(runsOf(w).work).find(({ owner }) => owner === FILINGS_PACKAGE.name);
  if (given === undefined) throw new TypeError("no forgetter was given");
  return given.forget({ by: "ai-1", from }, { ground: { ground }, by: actor("ann") });
}
/** Has this package take for good what a hold kept of a machine's words before locks were registered, by the hold's
 *  answer; and answers how many. */
export function takesLeft(w: World): Promise<number> {
  const given = leftWordsTakers(runsOf(w).work).find(({ owner }) => owner === FILINGS_PACKAGE.name);
  if (given === undefined) throw new TypeError("no taker was given");
  return askHold(w.holds(FILINGS_PACKAGE).store, { form: "whole" }, (hold) => given.take(hold, 20));
}
