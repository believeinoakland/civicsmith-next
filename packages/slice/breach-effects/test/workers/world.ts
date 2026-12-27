// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. The prepared
// cases, whose package has no code yet, are stood in for here by what a test sets.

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
import { BREACH_EFFECTS_PACKAGE, BREACH_EFFECTS_TYPES, startBreachEffects } from "../../contract.ts";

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

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, given);
  breachEffectsOf(w);
  return w;
}
