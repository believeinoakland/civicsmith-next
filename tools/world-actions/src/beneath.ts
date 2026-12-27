// What stands beneath the packages of actions (`slice/action-keeping`, `slice/action`, `slice/litigation-holds`,
// `slice/action-dates`) and beside them for those above, started over a world of `tools/world` and of
// `tools/world-stances`. It starts none of the four, so each of them, and whoever stands above them, begins its own world
// over it. What a package beneath still lacks of its code is stood in for by its contract, under the name its code takes
// later: the prepared cases.
import { BREACH_EFFECTS_PACKAGE, BREACH_EFFECTS_TYPES, startBreachEffects } from "@civicsmith/slice-breach-effects";
import {
  COMPARISON_WORK,
  DETERMINATIONS_ITEMS,
  DETERMINATIONS_PACKAGE,
  DETERMINATIONS_TYPES,
  type HeldCases,
  startDeterminations,
} from "@civicsmith/slice-determinations";
import { GUIDE_WORK_KINDS, GUIDES_PACKAGE, startGuides } from "@civicsmith/slice-guides";
import { SUCCESS_RECORDS_PACKAGE, SUCCESS_RECORDS_TYPES, startSuccessRecords } from "@civicsmith/slice-success-records";
import { starter, value } from "@civicsmith/world";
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

export { aboveOf, joiningOf, stancesOf } from "@civicsmith/world-stances";
export { docketOf, importingOf, reevaluatingOf, stepsOf } from "@civicsmith/world-stances/reevaluating";

/** The prepared cases, which a test changes at any moment. */
export const preparedOf = starter("the prepared cases", (): { held: HeldCases } => ({
  held: {
    findings: () => ({ held: [], untold: false }),
    stands: () => null,
    movedAfter: (_project, after) => ({ moved: [], next: after }),
  },
}));

/** The team's determinations. */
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

/** What the team's breaches did, and what cured them. */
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

/** Where the public reads an edition. */
export const editionAddress = (at: { readonly case: string; readonly edition: number }) =>
  `https://team.example/${at.case}/${at.edition}`;

/** The success records. Their slot for the team's own acts is left open, for `slice/action-keeping` to fill. */
export const successesOf = starter("slice-success-records", (w) => {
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

/** The guides of the team and of its place. Which kinds of action a member can start is told by the profile alone, until
 *  `slice/action`, which tells it, stands. */
export const guidesOf = starter("slice-guides", (w) => {
  const own = w.holds(GUIDES_PACKAGE);
  const kinds = w.jurisdiction().view.action_kinds;
  const given = Array.isArray(kinds) ? kinds.flatMap((one: { readonly kind?: unknown }) => one.kind ?? []) : [];
  return value(
    startGuides({
      store: own.store,
      ops: own.ops,
      work: own.work(GUIDE_WORK_KINDS),
      contribute: w.authority.contribute,
      jurisdiction: () => w.jurisdiction(),
      actionKinds: () => given.map(String),
      team: w.team,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
