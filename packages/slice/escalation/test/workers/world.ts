// The world of this package's tests: the packages of actions (`family.ts`), and this package over them.
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { timeOf } from "@civicsmith/world/substrate-time";
import { breachEffectsOf, determinationsOf, stancesOf } from "@civicsmith/world-actions";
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
      effects: breachEffectsOf(w),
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

const HOUR = 3_600_000;
/** A call that first has what was written before it stored. The platform allows one storage operation thirty seconds, and
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  escalationsOf(w);
  const [ask, done, refused, items] = [
    apart(state, w.ask),
    apart(state, w.done),
    apart(state, w.refused),
    apart(state, w.items),
  ];
  // What falls due while time passes is stored hour by hour, as each alarm is an operation of its own.
  const passHour = apart(state, w.pass);
  const pass = async (milliseconds: number) => {
    for (let left = milliseconds; left > 0; left -= HOUR) await passHour(Math.min(left, HOUR));
  };
  return Object.assign(w, { ask, done, refused, items, settle: apart(state, w.settle), pass });
}
