// What a plan reads of the packages of actions and of those above them, started once for a world over what
// `tools/world-actions` starts beneath them.
import { ACTION_ITEMS, ACTION_PACKAGE, startActions } from "@civicsmith/slice-action";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TYPES,
  ownActsReader,
  startActionKeeping,
} from "@civicsmith/slice-action-keeping";
import { registerOwnActs } from "@civicsmith/slice-success-records";
import { starter, value, type World } from "@civicsmith/world";
import { citingOf, inquiriesOf, openerOf } from "@civicsmith/world/slice-inquiry";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { determinationsOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";

/** A handle of a package this world doesn't start yet: whoever asks anything of it is told so. */
export const absent = <T>(what: string): T =>
  new Proxy({}, { get: () => assertAbsent(what), has: () => assertAbsent(what) }) as T;
const assertAbsent = (what: string): never => {
  throw new Error(`this world starts no ${what}`);
};

/** The team's actions. */
export const actionsOf = starter("slice-action", (w: World) => {
  const keeping = w.holds(ACTION_KEEPING_PACKAGE);
  const own = w.holds(ACTION_PACKAGE);
  const { authority } = w;
  const beneath = {
    determinations: determinationsOf(w),
    successes: successesOf(w),
    steps: stepsOf(w),
    entities: entitiesOf(w),
    organisations: organisationsOf(w),
    stances: stancesOf(w),
    activeMember: authority.activeMember,
    profiles: () => w.jurisdiction(),
    whole: w.whole,
    clock: w.clock,
    randomness: w.randomness,
  };
  const holds = value(
    startActionKeeping({
      ...beneath,
      store: keeping.store,
      ops: keeping.ops,
      record: keeping.record(ACTION_TYPES),
      obligations: obligationsOf(w),
      joined: authority.joined,
      owners: authority.owners,
      counselMatter: authority.counselMatter,
    }),
  );
  value(registerOwnActs(successesOf(w), ownActsReader(holds.held)));
  return value(
    startActions({
      ...beneath,
      ...holds,
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      items: own.items(ACTION_ITEMS),
      opener: openerOf(w, ACTION_PACKAGE.name),
      citing: citingOf(w),
      inquiries: inquiriesOf(w),
      norms: normsOf(w),
      calendar: calendarOf(w),
      contribute: authority.contribute,
      lastDeparture: () => null,
      jurisdiction: () => w.jurisdiction(),
    }),
  );
});
