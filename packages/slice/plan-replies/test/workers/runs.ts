// What the assistant's runs had read, which a case says: the work this package asks for goes by a kernel of its own here,
// told by whoever may see all of that. As far as a case says nothing, everybody may.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  bindWorkPackage,
  createWork,
  type MadeBy,
  registerRoute,
  registerRunReads,
  type WorkKernel,
  wordsForgetters,
} from "@civicsmith/kernel-work";
import { actor, value, type World } from "@civicsmith/world";
import { PLAN_REPLIES_PACKAGE, PLAN_WORK } from "../../contract.ts";

type Runs = {
  readonly work: WorkKernel;
  seesAll: (caller: CallContext["caller"], made: Pick<MadeBy, "at">) => boolean;
};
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
        (made) =>
          runs.seesAll(caller, made),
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
export const workOf = (w: World) => value(bindWorkPackage(runsOf(w).work, PLAN_REPLIES_PACKAGE.name, [PLAN_WORK]));
/** Has this package forget the words of what the run RUN-1 proposed from an instant on, since something it had read went:
 *  as `slice/assistant` asks, once by the name of its calls and once by its own id. Answers whether anything went, or by
 *  what it was kept. */
export async function forgets(w: World, from: Instant, ground: "unlawful_to_hold" | "confidential") {
  const given = wordsForgetters(runsOf(w).work).find(({ owner }) => owner === PLAN_REPLIES_PACKAGE.name);
  if (given === undefined) throw new TypeError("no forgetter was given");
  let went = false;
  for (const by of ["ai-1", "RUN-1"]) {
    const done = await given.forget({ by, from }, { ground: { ground }, by: actor("ann") });
    if (!done.ok) return done.code;
    went ||= done.value;
  }
  return went;
}
