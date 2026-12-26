// The world of this package's tests: the packages of actions (`family.ts`), and this package over them.
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf, stancesOf } from "@civicsmith/world-actions";
import { ESCALATION_ITEMS, ESCALATION_PACKAGE, ESCALATION_TYPES, startEscalation } from "../../contract.ts";
import { actionsOf, datesOf } from "./family.ts";

export const escalationsOf = starter("slice-escalation", (w) => {
  const own = w.holds(ESCALATION_PACKAGE);
  const { authority } = w;
  return value(
    startEscalation({
      store: own.store,
      ops: own.ops,
      record: own.record(ESCALATION_TYPES),
      items: own.items(ESCALATION_ITEMS),
      stances: stancesOf(w),
      actions: actionsOf(w),
      dates: datesOf(w),
      determinations: determinationsOf(w),
      organisations: organisationsOf(w),
      entities: entitiesOf(w),
      time: timeOf(w),
      profiles: () => w.jurisdiction(),
      contribute: authority.contribute,
      joined: authority.joined,
      owners: authority.owners,
      counselMatter: authority.counselMatter,
      demandKinds: w.demandKinds,
      jurisdiction: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  escalationsOf(w);
  return w;
}
