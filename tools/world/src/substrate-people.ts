import type { Instant } from "@civicsmith/kernel-grammar";
import { PEOPLE_PACKAGE, startPeople } from "@civicsmith/substrate-people";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { organisationsOf } from "./substrate-organisations.ts";
import { timeOf } from "./substrate-time.ts";
import { starter, value } from "./world.ts";

export const peopleOf = starter("substrate-people", (w) => {
  const own = w.holds(PEOPLE_PACKAGE);
  return value(
    startPeople({
      store: own.store,
      ops: own.ops,
      dimension: dimensionOf(w, PEOPLE_PACKAGE),
      record: own.record(),
      entities: entitiesOf(w),
      time: timeOf(w),
      organisations: organisationsOf(w),
      jurisdiction: w.jurisdiction,
      clock: w.clock,
      activeMember: w.authority.activeMember,
      memberSince: () => "2000-01-01T00:00:00.000Z" as Instant,
      linkKey: "a key removed links are marked under, of these tests",
    }),
  );
});
