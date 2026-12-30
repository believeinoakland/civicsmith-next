// The world of this package's tests: what it rests on, started by the shared starters, `slice/determinations` over it for
// real, and itself over that. Two packages above or beside it have no code yet, and are stood in for by what a test sets:
// the prepared cases, and the team's own acts.
import type { Id } from "@civicsmith/kernel-grammar";
import { BREACH_EFFECTS_PACKAGE, BREACH_EFFECTS_TYPES, startBreachEffects } from "@civicsmith/slice-breach-effects";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { reviewingOf } from "@civicsmith/world/intake-capture";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { bindingsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { answersOf, determinationsOf } from "@civicsmith/world-determinations";
import { stancesOf } from "@civicsmith/world-stances";
import { importingOf } from "@civicsmith/world-stances/reevaluating";
import {
  registerOwnActs,
  SUCCESS_RECORDS_PACKAGE,
  SUCCESS_RECORDS_TYPES,
  startSuccessRecords,
} from "../../contract.ts";

export { determinationsOf, preparedOf } from "@civicsmith/world-determinations";

export const breachEffectsOf = starter("slice-breach-effects", (w) => {
  const own = w.holds(BREACH_EFFECTS_PACKAGE);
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
      contribute: w.authority.contribute,
      jurisdiction: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** Which things in the record are the team's own acts, or that it can't be told. */
export const ownActsOf = starter("the team's own acts", (): { own: Set<Id<string>> | null } => ({ own: new Set() }));

/** Where the public reads an edition. */
export const editionAddress = (at: { readonly case: string; readonly edition: number }) =>
  `https://team.example/${at.case}/${at.edition}`;

/** This package before anything fills its slot. */
export const unfilledOf = starter("slice-success-records", (w) => {
  const own = w.holds(SUCCESS_RECORDS_PACKAGE);
  return value(
    startSuccessRecords({
      store: own.store,
      ops: own.ops,
      record: own.record(SUCCESS_RECORDS_TYPES),
      determinations: determinationsOf(w),
      answers: answersOf(w),
      effects: breachEffectsOf(w),
      stances: stancesOf(w),
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      publication: publicationOf(w),
      editionAddress: (at) => editionAddress(at),
      importing: importingOf(w),
      contents: contentsOf(w),
      text: textKeepingOf(w),
      norms: normsOf(w),
      bindings: bindingsOf(w),
      time: timeOf(w),
      entities: entitiesOf(w),
      analysis: analysisOf(w),
      contribute: w.authority.contribute,
      demandKinds: w.demandKinds,
      jurisdiction: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
export const successesOf = starter("slice-success-records, its slot filled", (w) => {
  const successes = unfilledOf(w);
  const acts = ownActsOf(w);
  value(registerOwnActs(successes, (of) => (acts.own === null ? null : of.map((one) => acts.own?.has(one) === true))));
  return successes;
});

/** A call that first has what was written before it stored. The platform allows one storage operation thirty seconds, and
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(
  state: DurableObjectState,
  env: CasesEnv,
  given: Parameters<typeof begin>[2] = {},
  starts = successesOf,
) {
  const w = begin(state, env, given);
  starts(w);
  const [ask, done, refused] = [apart(state, w.ask), apart(state, w.done), apart(state, w.refused)];
  return Object.assign(w, { ask, done, refused, settle: apart(state, w.settle), pass: apart(state, w.pass) });
}
