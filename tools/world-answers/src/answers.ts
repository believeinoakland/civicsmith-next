// `slice/norm-answers` over a world of `tools/world` and of `tools/world-stances`, for the tests of every package above it.
// It stands apart from `tools/world-determinations` because `slice/determinations` rests on the prepared cases: the tests
// of those, and of what is beneath them, start this alone.

import { combine, get } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, writesSoFar } from "@civicsmith/kernel-store";
import { NORM_ANSWERS_PACKAGE, type PlaceGiven, startNormAnswers } from "@civicsmith/slice-norm-answers";
import { starter, value } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { capturingOf } from "@civicsmith/world/intake-capture";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf, openerOf } from "@civicsmith/world/slice-inquiry";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { bindingsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { stancesOf } from "@civicsmith/world-stances";
import { importingOf } from "@civicsmith/world-stances/reevaluating";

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
