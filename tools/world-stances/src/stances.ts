// `slice/project-stances` in a world of `tools/world`, for the packages above it, and what stands in for them there. It
// can't stand in `tools/world` itself, on which the tests of what it rests on rest; nor can its own tests take it from
// here, so its `test/workers/world.ts` starts it by hand, as this does.
import type { Id } from "@civicsmith/kernel-grammar";
import {
  type OpenedReader,
  PROJECT_STANCES_ITEMS,
  PROJECT_STANCES_PACKAGE,
  PROJECT_STANCES_TYPES,
  registerLife,
  registerOpened,
  startProjectStances,
} from "@civicsmith/slice-project-stances";
import { starter, value, type World } from "@civicsmith/world";
import { biasOf } from "@civicsmith/world/slice-bias";
import { citingOf, inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { timeOf } from "@civicsmith/world/substrate-time";
import { reevaluatingOf } from "./reevaluating.ts";

/** What stands in for the packages above, which a test changes at any moment: how far a published case opened each
 *  project, what tells of a source it withholds, and whether each project is open. */
export type Above = {
  readonly opened: Map<Id<string>, "team" | "public">;
  readonly tells: Set<string>;
  readonly closed: Set<Id<string>>;
};
/** The worlds in which the package under test says itself whether a project is open. */
const saysItself = new WeakSet<World>();
/** For the tests of `slice/projects`, which fills `registerLife` as it starts: leaves the slot to it. Said before
 *  anything else here is asked for; `aboveOf`'s `closed` then changes nothing. */
export const leaveLife = (w: World): void => void saysItself.add(w);
/** The worlds in which the package under test says itself how far a published case opened each project. */
const opensItself = new WeakSet<World>();
/** For the tests of `slice/case-signing`, which fills `registerOpened` as it starts: leaves the slot to it, as
 *  `leaveLife` does the other. `aboveOf`'s `opened` and `tells` then change nothing. */
export const leaveOpened = (w: World): void => void opensItself.add(w);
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
  const above: Above = { opened: new Map(), tells: new Set(), closed: new Set() };
  const opened: OpenedReader = (project) => ({
    to: above.opened.get(project) ?? "closed",
    tellsOfSource: (what) => above.tells.has(what),
  });
  if (!opensItself.has(w)) value(registerOpened(made.stances, opened));
  if (!saysItself.has(w))
    value(registerLife(made.joining, (project) => (above.closed.has(project) ? "closed" : "open")));
  return { ...made, above };
});
export const stancesOf = (w: World) => started(w).stances;
export const joiningOf = (w: World) => started(w).joining;
export const aboveOf = (w: World) => started(w).above;
