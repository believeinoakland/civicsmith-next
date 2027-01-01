// `slice/determinations` over a world of `tools/world` and of `tools/world-stances`, for the tests of every package above
// it. The prepared cases, which it asks and which stand above it, are what a test sets. It starts nothing that rests on
// determinations, since the tests of `slice/breach-effects` begin their world over it too.

import {
  COMPARISON_WORK,
  DETERMINATIONS_ITEMS,
  DETERMINATIONS_PACKAGE,
  DETERMINATIONS_TYPES,
  type HeldCases,
  startDeterminations,
} from "@civicsmith/slice-determinations";
import { starter, value } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { capturingOf, reviewingOf } from "@civicsmith/world/intake-capture";
import { contentsOf } from "@civicsmith/world/slice-content";
import { contradictionActsOf } from "@civicsmith/world/slice-contradiction";
import { inquiriesOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { bindingsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { answersOf } from "@civicsmith/world-answers";
import { stancesOf } from "@civicsmith/world-stances";
import { likeCasesOf } from "@civicsmith/world-stances/like-cases";
import { importingOf, reevaluatingOf } from "@civicsmith/world-stances/reevaluating";

/** What the evidence shows of the team's norms: it stands by itself, for the tests of what determinations rest on. */
export { answersOf };

/** The prepared cases as a test gives them. Where it doesn't say by which one a finding stands now, it is its own. */
type HeldGiven = Omit<HeldCases, "now"> & Partial<Pick<HeldCases, "now">>;
/** The prepared cases, which a test changes at any moment. */
export const preparedOf = starter("the prepared cases", (): { held: HeldGiven } => ({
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
      likeCases: likeCasesOf(w),
      store: own.store,
      ops: own.ops,
      record: own.record(DETERMINATIONS_TYPES),
      scheduler: own.scheduler,
      work: own.work([COMPARISON_WORK]),
      items: own.items(DETERMINATIONS_ITEMS),
      answers: answersOf(w),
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
        now: (project, pinned) => {
          if (prepared.held.now !== undefined) return prepared.held.now(project, pinned);
          const stands = prepared.held.stands(project, pinned.preparation);
          return stands === null ? null : { finding: pinned, stands };
        },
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
