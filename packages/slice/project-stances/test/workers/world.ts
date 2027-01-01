// The world of this package's tests: what it rests on, started by the shared starters, and itself over it by hand.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value, type World } from "@civicsmith/world";
import { biasOf } from "@civicsmith/world/slice-bias";
import { citingOf, inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { timeOf } from "@civicsmith/world/substrate-time";
import {
  type OpenedReader,
  PROJECT_STANCES_ITEMS,
  PROJECT_STANCES_PACKAGE,
  PROJECT_STANCES_TYPES,
  registerLife,
  registerOpened,
  startProjectStances,
} from "../../contract.ts";
import { reevaluatingOf } from "./reevaluating.ts";

/** What stands in for the packages above, which a test changes at any moment: how far a published case opened each
 *  project, what tells of a source it withholds, and whether each project is open. */
export type Above = {
  readonly opened: Map<Id<string>, "team" | "public">;
  readonly tells: Set<string>;
  readonly closed: Set<Id<string>>;
  /** Each project it was asked how far a case opened, which opens that project's scope in the whole program. */
  readonly asked: Set<Id<string>>;
};
const started = starter("slice-project-stances", (w) => {
  const own = w.holds(PROJECT_STANCES_PACKAGE);
  const { authority } = w;
  const made = value(
    startProjectStances({
      store: own.store,
      ops: own.ops,
      record: own.record(PROJECT_STANCES_TYPES),
      scheduler: own.scheduler,
      items: own.items(PROJECT_STANCES_ITEMS),
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      time: timeOf(w),
      citing: citingOf(w),
      reevaluating: reevaluatingOf(w),
      bias: biasOf(w),
      publication: publicationOf(w),
      contribute: authority.contribute,
      position: authority.position,
      joined: authority.joined,
      owners: authority.owners,
      activeMember: authority.activeMember,
      everyProject: authority.everyProject,
      defaultBar: () => ({ capture: "B", connection: null }),
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: w.randomness,
      whole: w.whole,
    }),
  );
  const above: Above = { opened: new Map(), tells: new Set(), closed: new Set(), asked: new Set() };
  const opened: OpenedReader = (project) => {
    above.asked.add(project);
    return { to: above.opened.get(project) ?? "closed", tellsOfSource: (what) => above.tells.has(what) };
  };
  value(registerOpened(made.stances, opened));
  value(registerLife(made.joining, (project) => (above.closed.has(project) ? "closed" : "open")));
  return { ...made, above };
});
export const stancesOf = (w: World) => started(w).stances;
export const joiningOf = (w: World) => started(w).joining;
export const aboveOf = (w: World) => started(w).above;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, given);
  started(w);
  return w;
}
