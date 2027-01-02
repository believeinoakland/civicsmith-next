// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. The prepared
// cases are stood in for by what a test sets.

import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import { reviewingOf } from "@civicsmith/world/intake-capture";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf } from "@civicsmith/world-determinations";
import { stancesOf } from "@civicsmith/world-stances";
import { BREACH_EFFECTS_PACKAGE, BREACH_EFFECTS_TYPES, type NamesReader, startBreachEffects } from "../../contract.ts";

export { determinationsOf, preparedOf } from "@civicsmith/world-determinations";

/** What the words at each passage are told to have of the names asked for, as a case sets it, with the names asked for last;
 *  until one does, it can be told of none. */
export const namesReadOf = starter(
  "the names in a text",
  (): { has: ReturnType<NamesReader>; asked: readonly string[] } => ({
    has: null,
    asked: [],
  }),
);

export const breachEffectsOf = starter("slice-breach-effects", (w) => {
  const own = w.holds(BREACH_EFFECTS_PACKAGE);
  const names = namesReadOf(w);
  return value(
    startBreachEffects({
      store: own.store,
      ops: own.ops,
      record: own.record(BREACH_EFFECTS_TYPES),
      determinations: determinationsOf(w),
      inquiries: inquiriesOf(w),
      stances: stancesOf(w),
      contents: contentsOf(w),
      reviewing: reviewingOf(w),
      time: timeOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      named: (_ctx, _passage, asked) => {
        names.asked = asked;
        return names.has;
      },
      contribute: w.authority.contribute,
      jurisdiction: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** A call that first has what was written before it stored. The platform allows one storage operation thirty seconds, and
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, given);
  breachEffectsOf(w);
  const [ask, done, refused] = [apart(state, w.ask), apart(state, w.done), apart(state, w.refused)];
  return Object.assign(w, { ask, done, refused, settle: apart(state, w.settle), pass: apart(state, w.pass) });
}
