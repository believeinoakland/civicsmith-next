// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. The prepared
// cases, whose package has no code yet, are stood in for here by what a test sets.

import { combine, get } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, writesSoFar } from "@civicsmith/kernel-store";
import { NORM_ANSWERS_PACKAGE, type PlaceGiven, startNormAnswers } from "@civicsmith/slice-norm-answers";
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
import { likeCasesOf } from "@civicsmith/world-stances/like-cases";
import { importingOf, reevaluatingOf } from "@civicsmith/world-stances/reevaluating";
import {
  DETERMINATIONS_ITEMS,
  DETERMINATIONS_PACKAGE,
  DETERMINATIONS_TYPES,
  type HeldCases,
  startDeterminations,
} from "../../contract.ts";
import { workOf } from "./runs.ts";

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
      offices: { given: () => null, mayTell: () => true, give: () => undefined },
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
      work: workOf(w),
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

/** A call that first has what was written before it stored. The platform allows one storage operation thirty seconds, and
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, given);
  determinationsOf(w);
  const [ask, done, refused] = [apart(state, w.ask), apart(state, w.done), apart(state, w.refused)];
  return Object.assign(w, { ask, done, refused, settle: apart(state, w.settle), pass: apart(state, w.pass) });
}
