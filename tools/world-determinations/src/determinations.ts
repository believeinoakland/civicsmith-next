// `slice/determinations` over a world of `tools/world` and of `tools/world-stances`, for the tests of every package above
// it. The prepared cases, which it asks and which stand above it, are what a test sets. It starts nothing that rests on
// determinations, since the tests of `slice/breach-effects` begin their world over it too.

import { combine, get } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, writesSoFar } from "@civicsmith/kernel-store";
import {
  COMPARISON_WORK,
  DETERMINATIONS_ITEMS,
  DETERMINATIONS_PACKAGE,
  DETERMINATIONS_TYPES,
  type HeldCases,
  startDeterminations,
} from "@civicsmith/slice-determinations";
import { NORM_ANSWERS_PACKAGE, type PlaceGiven, startNormAnswers } from "@civicsmith/slice-norm-answers";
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
import { likeCasesOf } from "@civicsmith/world-stances/like-cases";
import { importingOf, reevaluatingOf } from "@civicsmith/world-stances/reevaluating";

/** The prepared cases, which a test changes at any moment. */
export const preparedOf = starter("the prepared cases", (): { held: HeldCases } => ({
  held: {
    findings: () => ({ held: [], untold: false }),
    stands: () => null,
    movedAfter: (_project, after) => ({ moved: [], next: after }),
  },
}));

/** A place's own profile, as shipped, made once for all the cases. */
const places = new Map<string, ReturnType<PlaceGiven["shipped"]>>();
const shipped: PlaceGiven["shipped"] = (place) => {
  if (!places.has(place)) places.set(place, made(place));
  return places.get(place) ?? null;
};
const made: PlaceGiven["shipped"] = (place) => {
  const profile = get(place as never);
  const combined = profile === null ? null : combine([profile]);
  return combined?.ok === true
    ? { place: combined as never, sha256: sha256(canonicalJson(profile as unknown as JsonValue)) }
    : null;
};
/** What the evidence shows of the team's norms. */
export const answersOf = starter("slice-norm-answers", (w) => {
  const own = w.holds(NORM_ANSWERS_PACKAGE);
  const { authority } = w;
  return value(
    startNormAnswers({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      opener: openerOf(w, NORM_ANSWERS_PACKAGE.name),
      inquiries: inquiriesOf(w),
      stances: stancesOf(w),
      importing: importingOf(w),
      contents: contentsOf(w),
      text: textKeepingOf(w),
      capturing: capturingOf(w),
      norms: normsOf(w),
      bindings: bindingsOf(w),
      time: timeOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      contribute: authority.contribute,
      joined: authority.joined,
      activeMembers: () => [...w.here.members].flatMap(([name, one]) => (one.active ? [name as Actor] : [])),
      isSourceUnnamed: () => false,
      jurisdiction: () => w.jurisdiction(),
      view: () => {
        return w.jurisdiction().view;
      },
      place: { shipped, corrected: () => [] },
      whole: w.whole,
      writes: () => writesSoFar(w.store),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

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
