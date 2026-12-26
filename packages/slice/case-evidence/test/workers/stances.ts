// `slice/project-stances` in this package's world, by which a project draws on a question and concludes.
import {
  PROJECT_STANCES_ITEMS,
  PROJECT_STANCES_PACKAGE,
  PROJECT_STANCES_TYPES,
  registerLife,
  registerOpened,
  startProjectStances,
} from "@civicsmith/slice-project-stances";
import { starter, value } from "@civicsmith/world";
import { biasOf } from "@civicsmith/world/slice-bias";
import { citingOf, inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";

export const stancesOf = starter("slice-project-stances", (w) => {
  const own = w.holds(PROJECT_STANCES_PACKAGE);
  const { authority } = w;
  const { stances, joining } = value(
    startProjectStances({
      store: own.store,
      ops: own.ops,
      record: own.record(PROJECT_STANCES_TYPES),
      scheduler: own.scheduler,
      items: own.items(PROJECT_STANCES_ITEMS),
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      citing: citingOf(w),
      // No question of these tests is to be looked at again.
      reevaluating: {} as never,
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
  value(registerOpened(stances, () => ({ to: "closed", tellsOfSource: () => false })));
  value(registerLife(joining, () => "open"));
  return stances;
});
