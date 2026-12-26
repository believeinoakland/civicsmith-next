// The world of this package's tests: drafts, stances and the published record for real, what stands in for the
// two packages beneath that have no code yet, and this package over them.
import { CREDENTIALS_PACKAGE, type KeyEntry, keyRoster } from "@civicsmith/kernel-credentials";
import { provideOp } from "@civicsmith/kernel-ops";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value, type World } from "@civicsmith/world";
import { credentialsOf } from "@civicsmith/world/kernel-credentials";
import { questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { caseDraftsOf, DRAFTS_FORGETTERS, reviewCopiesOf } from "@civicsmith/world-drafts";
import { leaveOpened, stancesOf } from "@civicsmith/world-stances";
import { CASE_SIGNING_ITEMS, CASE_SIGNING_PACKAGE, startCaseSigning } from "../../contract.ts";
import { Preparations, STAND_IN } from "./stand-in/case-preparation.ts";
import { Projects } from "./stand-in/projects.ts";

export const preparingOf = starter("slice-case-preparation", (w) => {
  const own = w.holds(STAND_IN);
  return new Preparations({
    store: own.store,
    ops: own.ops,
    drafts: caseDraftsOf(w),
    publication: publicationOf(w),
    position: w.authority.position,
    clock: w.clock,
  });
});
export const projectsOf = starter("slice-projects", () => new Projects());

/** The roster of keys, which `tools/world` leaves out: each member's own, as `keyOf` makes them. */
const rosterOf = starter("the roster of keys", (w) => {
  const { keys } = credentialsOf(w);
  value(
    provideOp(
      w.holds(CREDENTIALS_PACKAGE).ops,
      keyRoster,
      async (_ctx, { member }) => ({
        ok: true,
        value: [...(keys.get(member ?? "") ?? [])].map((key) => ({ key, accepted: true }) as unknown as KeyEntry),
      }),
      null,
      null,
    ),
  );
  return true;
});

export const signingOf = starter("slice-case-signing", (w) => {
  const own = w.holds(CASE_SIGNING_PACKAGE);
  rosterOf(w);
  leaveOpened(w);
  // A draft is started with the keeper of its copies.
  reviewCopiesOf(w);
  return value(
    startCaseSigning({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      items: own.items(CASE_SIGNING_ITEMS),
      record: own.record(),
      preparing: preparingOf(w) as never,
      publication: publicationOf(w),
      caseDrafts: caseDraftsOf(w),
      stances: stancesOf(w),
      projects: projectsOf(w) as never,
      reading: questionReadingOf(w),
      contribute: w.authority.contribute,
      position: w.authority.position,
      everyProject: w.authority.everyProject,
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}): World {
  const w = begin(state, env, { forgetters: DRAFTS_FORGETTERS, ...given });
  signingOf(w);
  return w;
}
