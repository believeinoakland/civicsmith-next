// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. The lists and
// the calendar are those of Port Ellery, the made-up place of tests.
import { combine, get } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, writesSoFar } from "@civicsmith/kernel-store";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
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
import { NORM_ANSWERS_PACKAGE, type PlaceGiven, startNormAnswers } from "../../contract.ts";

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
      isSourceUnnamed: (ctx, document) => unnamed.get(w)?.(document) === true && blind.get(w) !== ctx.caller,
      offices: {
        given: (_, document) => officesOf(w).get(document) ?? null,
        mayTell: (document) => unnamed.get(w)?.(document) !== true,
        give: (ctx, document, { office, why }) => {
          if (bringers.get(w) !== ctx.caller || officesOf(w).has(document)) return;
          officesOf(w).set(document, office);
          whys.push(why);
        },
      },
      jurisdiction: () => w.jurisdiction(),
      view: () => {
        beforeEach.get(w)?.();
        return w.jurisdiction().view;
      },
      place: { shipped, corrected: () => correctedDays.get(w) ?? [] },
      whole: w.whole,
      writes: () => writesSoFar(w.store),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** The days for which the team holds a correction of the calendar, of a world whose test names some. */
export const correctedDays = new WeakMap<object, readonly string[]>();

/** Which office is said to have given a document, by world; the member who brought in all that a world holds, where its
 *  test says so; and each reason that came with a word. */
const offices = new WeakMap<object, Map<string, string>>();
export const officesOf = (w: object): Map<string, string> => {
  const held = offices.get(w) ?? new Map<string, string>();
  offices.set(w, held);
  return held;
};
export const bringers = new WeakMap<object, string>();
export const whys: string[] = [];
/** Which documents a person gave whom the team doesn't name, in a world whose test says so. */
export const unnamed = new WeakMap<object, (document: string) => boolean>();
/** The member who may not see what such a document was made from, where a test names one. */
export const blind = new WeakMap<object, string>();

/** What a test has done before each norm is worked out, as to stop the work there. */
export const beforeEach = new WeakMap<object, () => void>();

/** The package's own store, for what a package above asks within its transaction. */
export const storeOf = starter("the store of slice-norm-answers", (w) => w.holds(NORM_ANSWERS_PACKAGE).store);

/** A call that first has what was written before it stored. The platform allows one storage operation thirty seconds, and
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, given);
  answersOf(w);
  storeOf(w);
  const [ask, done, refused] = [apart(state, w.ask), apart(state, w.done), apart(state, w.refused)];
  return Object.assign(w, { ask, done, refused, settle: apart(state, w.settle), pass: apart(state, w.pass) });
}
