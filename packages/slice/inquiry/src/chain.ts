import {
  type Basis,
  DEPTH_BOUND,
  type EvidenceSources,
  GRADING_VERSION,
  type GradingVersion,
  gradeFinding,
  independenceOf,
  independentLegs,
  type Leg,
  type LegFacts,
  type Origins,
  type Strength,
} from "@civicsmith/slice-basis";
import type { ChainAsked, GroundShown, LegKey } from "../contract.ts";
import { type LegRead, Reading } from "./earned.ts";
import { toldBy, Upstream } from "./origins.ts";
import { must } from "./outcome.ts";
import { basisOf, heldOf, legKey, type Question, standsOn } from "./question.ts";
import { stoodOf } from "./sight.ts";
import type { InquiryState } from "./state.ts";

/** One finding of a chain: the question, the version read, and each leg with what it earned and stood as. */
export type Finding = {
  readonly question: Question;
  readonly version: string | null;
  readonly basis: Basis;
  readonly legs: readonly { readonly key: LegKey; readonly leg: Leg; readonly read: LegRead }[];
};
export type Resolved = {
  readonly state: InquiryState;
  readonly root: string;
  readonly findings: ReadonlyMap<string, Finding>;
  readonly facts: ReadonlyMap<string, readonly LegFacts[]>;
  readonly origins: ReadonlyMap<string, readonly Origins[]>;
  /** How deep each finding first lies, the root at 1. */
  readonly depth: ReadonlyMap<string, number>;
};

/** The most findings one reading takes in. What lies past it is not given, and reads as unread. */
const FINDINGS = 300;

export type ChainOf = Pick<ChainAsked, "stands" | "audience" | "credits">;
export const FOR_TEAM: ChainOf = Object.freeze({ stands: new Map(), audience: "team", credits: [] });

/** Which basis a finding is read in, in place of one it holds: exploration, or one not written yet. */
export type Instead = { readonly version: string | null; readonly basis: Basis };

/** Resolves a question read at a version of it, or at a basis given in its place, with all it comes to rest on. */
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
export async function resolveChain(
  state: InquiryState,
  root: Question,
  version: string | null,
  asked: ChainOf = FOR_TEAM,
  instead: Basis | null = null,
): Promise<Resolved> {
  const reading = new Reading(state);
  const credits = new Map(asked.credits.map(({ piece, level }) => [`${piece.document} ${piece.address}`, level]));
  const ask = {
    audience: asked.audience,
    credit: (target: { readonly document: string; readonly address: string }) =>
      credits.get(`${target.document} ${target.address}`) ?? null,
    versionOf: (question: Question) => {
      const stands = asked.stands.get(question.id);
      return stands !== undefined && basisOf(question, stands) !== null ? stands : standsOn(question);
    },
  };
  const findings = new Map<string, Finding>();
  const depth = new Map<string, number>([[root.id, 1]]);
  const waiting: { question: Question; version: string | null; basis: Basis | null }[] = [
    { question: root, version, basis: instead },
  ];
  for (let next = waiting.shift(); next !== undefined; next = waiting.shift()) {
    const { question } = next;
    // A version expunged since is read no longer, and leaves whatever stands on it unread.
    const basis = next.basis ?? basisOf(question, next.version);
    if (basis === null) continue;
    const at = depth.get(question.id) ?? 1;
    const stood = stoodOf(state, question.id);
    const about = question.extras.about.map((one) => one.subject);
    const legs = [];
    for (const leg of basis.legs) {
      const key = legKey(leg);
      const read = await reading.leg(leg, about, stood(next.version, key), ask);
      legs.push({ key, leg, read });
      const { beneath } = read;
      // Past the bound a finding is read one level more, and no further: a circle is refused at every write.
      if (beneath === null || depth.has(beneath.question) || at > DEPTH_BOUND || depth.size >= FINDINGS) continue;
      const below = reading.question(beneath.question);
      if (below === null) continue;
      depth.set(beneath.question, at + 1);
      waiting.push({ question: below, version: beneath.version, basis: null });
    }
    findings.set(question.id, { question, version: next.version, basis, legs });
  }
  const upstream = new Upstream(reading);
  const origins = originsOf(findings, upstream);
  const isAsked = asked.audience === "public" || asked.credits.length > 0;
  const facts = new Map(
    [...findings].map(([id, { legs }]): [string, readonly LegFacts[]] => {
      const beside = independentLegs(
        isAsked
          ? upstream.sources(legs.map(({ leg, read }) => ({ target: leg.target, read })))
          : legs.map((): EvidenceSources => ({ found: [], complete: false })),
      );
      return [id, legs.map(({ leg, read }, i) => factsOf(leg, read, beside[i] ?? []))];
    }),
  );
  return { state, root: root.id, findings, facts, origins, depth };
}

const factsOf = (leg: Leg, read: LegRead, independentOf: readonly number[]): LegFacts => ({
  kind: leg.target.kind,
  role: leg.role,
  ground: leg.ground,
  hunch: leg.hunch,
  own: { capture: read.capture, connection: read.connection },
  testimony: read.testimony,
  inherits: read.inherits,
  credit: read.credit,
  sourceWithheld: read.sourceWithheld,
  independentOf,
  applied: leg.applied,
});

/** Each leg's origins, a question's being those of every leg that supports it. */
function originsOf(
  findings: ReadonlyMap<string, Finding>,
  upstream: Upstream,
): ReadonlyMap<string, readonly Origins[]> {
  const known = new Map<string, readonly Origins[]>();
  const under = new Set<string>();
  const of = (id: string): readonly Origins[] => {
    const had = known.get(id);
    if (had !== undefined) return had;
    under.add(id);
    const made = (findings.get(id)?.legs ?? []).map(({ leg, read }) => upstream.of(leg.target, read, beneath));
    under.delete(id);
    known.set(id, made);
    return made;
  };
  const beneath = (id: string): Origins => {
    const finding = findings.get(id);
    if (finding === undefined || under.has(id)) return { found: [], complete: false };
    const all = of(id).filter((_, i) => finding.legs[i]?.leg.role === "supports");
    return { found: all.flatMap((one) => one.found), complete: all.every((one) => one.complete) };
  };
  for (const id of findings.keys()) of(id);
  return known;
}

export const METHOD: GradingVersion = GRADING_VERSION;

export const strengthIn = (
  { facts }: Pick<Resolved, "facts">,
  id: string,
  instead: readonly LegFacts[] | null = null,
): Strength =>
  must(gradeFinding(METHOD, instead === null ? facts : new Map([...facts, [id, instead]]), id), "a finding's strength");

/** Whether the sets of reasons of a finding share an origin, as a caller may be told: `sees` says which legs they see,
 *  `hides` which thing of the record is hidden from them. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export function originsShown(
  resolved: Resolved,
  id: string,
  sees: (leg: number) => boolean,
  hides: (thing: string) => boolean,
) {
  const legs = resolved.findings.get(id)?.legs ?? [];
  const origins = resolved.origins.get(id) ?? [];
  const given = legs
    .map(({ leg }, i) => ({ i, role: leg.role, ground: leg.ground, origins: origins[i] ?? NONE_TOLD }))
    .filter((one) => one.role === "supports" && one.ground !== null);
  const whole = independenceOf(given);
  const seen = given.filter(({ i }) => sees(i));
  const told = new Map(independenceOf(seen).shared.map((one) => [`${one.first}\u0000${one.second}`, one.through]));
  const shared = whole.shared.flatMap(({ first, second, through }) => {
    if (![first, second].every((label) => seen.some((one) => one.ground === label))) return [];
    const open = (told.get(`${first}\u0000${second}`) ?? told.get(`${second}\u0000${first}`) ?? []).filter((one) => {
      const thing = toldBy(one);
      return thing === null || !hides(thing);
    });
    const kinds: Set<(typeof through)[number]["kind"] | "not_told"> = new Set(open.map((one) => one.kind));
    if (open.length < through.length) kinds.add("not_told");
    return [{ first, second, through: [...kinds].sort() }];
  });
  return { state: whole.state, shared };
}
const NONE_TOLD: Origins = { found: [], complete: false };

/** A basis' sets of reasons, with the mark of a machine's draft of each statement. */
export const groundsShown = (question: Question, version: string | null, basis: Basis): readonly GroundShown[] => {
  const drafts = (version === null ? question.extras.grounds : heldOf(question, version)?.grounds) ?? {};
  return basis.grounds.map((ground) => ({ ...ground, drafted: drafts[ground.label] ?? null }));
};
