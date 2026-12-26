// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. The prepared
// cases, whose package has no code yet, are stood in for here by what a test sets.
import type { Id } from "@civicsmith/kernel-grammar";
import {
  type OpenedReader,
  PROJECT_STANCES_PACKAGE,
  PROJECT_STANCES_TYPES,
  registerLife,
  registerOpened,
  startProjectStances,
} from "@civicsmith/slice-project-stances";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value, type World } from "@civicsmith/world";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf } from "@civicsmith/world/slice-content";
import { contradictionActsOf } from "@civicsmith/world/slice-contradiction";
import { citingOf, inquiriesOf, openerOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { bindingsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { DETERMINATIONS_PACKAGE, DETERMINATIONS_TYPES, type HeldCases, startDeterminations } from "../../contract.ts";
import { importingOf, reevaluatingOf } from "./reevaluating.ts";

/** What stands in for the packages above, which a test changes at any moment: how far a published case opened each
 *  project; what tells of a source that it withholds; and the prepared cases. */
export type Above = {
  readonly opened: Map<Id<string>, "team" | "public">;
  readonly tells: Set<string>;
  held: HeldCases;
};
const stancesFamilyOf = starter("slice-project-stances", (w) => {
  const own = w.holds(PROJECT_STANCES_PACKAGE);
  const { authority } = w;
  const above: Above = {
    opened: new Map(),
    tells: new Set(),
    held: {
      findings: () => ({ held: [], untold: false }),
      stands: () => null,
      movedAfter: (_project, after) => ({ moved: [], next: after }),
    },
  };
  const made = value(
    startProjectStances({
      store: own.store,
      ops: own.ops,
      record: own.record(PROJECT_STANCES_TYPES),
      scheduler: own.scheduler,
      items: own.items([]),
      inquiries: inquiriesOf(w),
      reading: questionReadingOf(w),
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
  const opened: OpenedReader = (project) => ({
    to: above.opened.get(project) ?? "closed",
    tellsOfSource: (what) => above.tells.has(what),
  });
  value(registerOpened(made.stances, opened));
  value(registerLife(made.joining, () => "open"));
  return { ...made, above };
});
export const aboveOf = (w: World) => stancesFamilyOf(w).above;

export const determinationsOf = starter("slice-determinations", (w) => {
  const own = w.holds(DETERMINATIONS_PACKAGE);
  const { authority } = w;
  const { stances, above } = stancesFamilyOf(w);
  return value(
    startDeterminations({
      store: own.store,
      ops: own.ops,
      record: own.record(DETERMINATIONS_TYPES),
      scheduler: own.scheduler,
      work: own.work([]),
      items: own.items([]),
      opener: openerOf(w, DETERMINATIONS_PACKAGE.name),
      inquiries: inquiriesOf(w),
      contradictions: contradictionActsOf(w),
      publication: publicationOf(w),
      reevaluating: reevaluatingOf(w),
      stances,
      importing: importingOf(w),
      contents: contentsOf(w),
      norms: normsOf(w),
      bindings: bindingsOf(w),
      time: timeOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      analysis: analysisOf(w),
      money: moneyOf(w),
      held: {
        findings: (ctx, project, question) => above.held.findings(ctx, project, question),
        stands: (project, preparation) => above.held.stands(project, preparation),
        movedAfter: (project, after, limit) => above.held.movedAfter(project, after, limit),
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

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, given);
  determinationsOf(w);
  return w;
}
