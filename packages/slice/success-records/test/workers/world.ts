// The world of this package's tests: what it rests on, started by the shared starters, `slice/determinations` over it for
// real, and itself over that. Two packages above or beside it have no code yet, and are stood in for by what a test sets:
// the prepared cases, and the team's own acts.
import type { Id } from "@civicsmith/kernel-grammar";
import { BREACH_EFFECTS_PACKAGE, BREACH_EFFECTS_TYPES, startBreachEffects } from "@civicsmith/slice-breach-effects";
import {
  COMPARISON_WORK,
  DETERMINATIONS_ITEMS,
  DETERMINATIONS_PACKAGE,
  DETERMINATIONS_TYPES,
  type HeldCases,
  startDeterminations,
} from "@civicsmith/slice-determinations";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { capturingOf, reviewingOf } from "@civicsmith/world/intake-capture";
import { contentsOf } from "@civicsmith/world/slice-content";
import { contradictionActsOf } from "@civicsmith/world/slice-contradiction";
import { inquiriesOf, openerOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { bindingsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { stancesOf } from "@civicsmith/world-stances";
import { importingOf, reevaluatingOf } from "@civicsmith/world-stances/reevaluating";
import {
  registerOwnActs,
  SUCCESS_RECORDS_PACKAGE,
  SUCCESS_RECORDS_TYPES,
  startSuccessRecords,
} from "../../contract.ts";

/** The prepared cases, which a test changes at any moment. */
export const preparedOf = starter("the prepared cases", (): { held: HeldCases } => ({
  held: {
    findings: () => ({ held: [], untold: false }),
    stands: () => null,
    movedAfter: (_project, after) => ({ moved: [], next: after }),
  },
}));

export const determinationsOf = starter("slice-determinations", (w) => {
  const own = w.holds(DETERMINATIONS_PACKAGE);
  const { authority } = w;
  const prepared = preparedOf(w);
  return value(
    startDeterminations({
      store: own.store,
      ops: own.ops,
      record: own.record(DETERMINATIONS_TYPES),
      scheduler: own.scheduler,
      work: own.work([COMPARISON_WORK]),
      items: own.items(DETERMINATIONS_ITEMS),
      opener: openerOf(w, DETERMINATIONS_PACKAGE.name),
      inquiries: inquiriesOf(w),
      contradictions: contradictionActsOf(w),
      publication: publicationOf(w),
      reevaluating: reevaluatingOf(w),
      reading: questionReadingOf(w),
      stances: stancesOf(w),
      importing: importingOf(w),
      contents: contentsOf(w),
      reviewing: reviewingOf(w),
      text: textKeepingOf(w),
      norms: normsOf(w),
      bindings: bindingsOf(w),
      time: timeOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      analysis: analysisOf(w),
      money: moneyOf(w),
      capturing: capturingOf(w),
      held: {
        findings: (ctx, project, question) => prepared.held.findings(ctx, project, question),
        stands: (project, preparation) => prepared.held.stands(project, preparation),
        movedAfter: (project, after, limit) => prepared.held.movedAfter(project, after, limit),
      },
      contribute: authority.contribute,
      joined: authority.joined,
      owners: authority.owners,
      demandKinds: w.demandKinds,
      jurisdiction: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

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
      effects: breachEffectsOf(w),
      stances: stancesOf(w),
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
      publication: publicationOf(w),
      editionAddress: (at) => editionAddress(at),
      importing: importingOf(w),
      contents: contentsOf(w),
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

export function world(
  state: DurableObjectState,
  env: CasesEnv,
  given: Parameters<typeof begin>[2] = {},
  starts = successesOf,
) {
  const w = begin(state, env, given);
  starts(w);
  return w;
}
