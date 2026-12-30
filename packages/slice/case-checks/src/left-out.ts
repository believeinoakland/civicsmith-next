// What the record holds against the claims of a case and the case leaves out: evidence that somebody connected as cutting
// against one of them, and each suggestion against one that was set aside. All of it is worked out in the sight of the
// project itself (`ownSight`), so that it comes out alike whoever asks, and of what isn't open to all the project not even
// a word is said. What may not be named stands behind one sentence for evidence and one for suggestions.

import { heldDocument } from "@civicsmith/intake-review";
import { canonicalJson, type Id, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument, LeftOutOfCase, LeftOutThing, RulesLeftOut } from "@civicsmith/slice-case-document";
import { cannotCarry, type MaterialHere, materialBehind, materialOf } from "@civicsmith/slice-case-evidence";
import type { CaseLeg } from "@civicsmith/slice-case-facts";
import { checkCaseDocument, checkStated } from "@civicsmith/slice-case-judging";
import { type SuggestionsAgainst, suggestionsAgainst, type WholeSuggestion } from "@civicsmith/slice-citing";
import { contentNamed } from "@civicsmith/slice-content";
import { unlawfulOver } from "@civicsmith/slice-public-docket";
import { type EvidenceHeld, evidenceOn } from "@civicsmith/slice-question-reading";
import { normOf } from "@civicsmith/substrate-norms";
import type { ChainMade } from "./chain.ts";
import { addressOf } from "./legs.ts";
import type { Making } from "./making.ts";
import { contactsTold } from "./person-facts.ts";
import { namedWithoutBasis } from "./persons.ts";
import { addressGiven } from "./quoted.ts";
import type { State } from "./state.ts";
import { statedParts } from "./stated.ts";
import { asJson } from "./values.ts";

/** The sight of a project itself: what is limited to nobody, or to this project, and nothing that an administrator or a
 *  member of others sees besides. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const ownSight = (ctx: CallContext, project: Id<string>): CallContext =>
  ({ ...ctx, sight: { projects: [project], skeleton: [], administers: false } }) as unknown as CallContext;

type Claim = { readonly question: string; readonly version: string };
/** What stands against a claim, by the leg or the suggestion that brought it: a leg names a thing whole, of a suggestion
 *  the thing it opens by and the place there are told. */
type Thing = LegTarget | Pick<WholeSuggestion["legs"][number], "opens" | "place">;
type Against = {
  readonly claim: Claim;
  readonly says: string | null;
  /** Each leg against the claim, wherever it stands, and what supported another answer said to speak against it. */
  readonly legs: readonly EvidenceHeld[];
  readonly taken: readonly Pick<WholeSuggestion["legs"][number], "opens" | "place">[];
  /** What the version of the case rests on itself. */
  readonly rests: readonly EvidenceHeld[];
  readonly suggested: SuggestionsAgainst;
};
/** What stands against each claim of a case that the project's own sight reaches. A version counts where it makes the very
 *  claim, or none: what cuts against another says nothing of this one. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function againstEach(
  { given }: State,
  own: CallContext,
  project: Id<string>,
  claims: readonly Claim[],
): readonly Against[] {
  const asked = new Map(claims.map((one) => [JSON.stringify([one.question, one.version]), one]));
  return [...asked.values()].flatMap((claim): readonly Against[] => {
    const held = evidenceOn(given.reading, own, claim.question as Id<string>);
    const [suggested] = suggestionsAgainst(given.citing, own, project, [claim]);
    if (!held.ok || suggested === undefined) return [];
    const rests = held.value.filter(({ version }) => version === claim.version);
    const says = rests[0]?.claim ?? null;
    const legs = held.value.filter(
      (one) =>
        one.seen && one.role === "cuts_against" && (one.version === null || one.claim === null || one.claim === says),
    );
    const taken = suggested.takenUp.flatMap((one) =>
      one.legs.filter(({ role, connected }) => role === "supports" && !connected),
    );
    return [{ claim, says, legs, taken, rests, suggested }];
  });
}
/** How what stands against each claim stood: the mark of what is suggested, and one over the evidence, by what it names,
 *  under the project's secret. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export type AgainstMark = Claim & { readonly suggested: Sha256Hex; readonly evidence: Sha256Hex | null };
const inOrder = (one: unknown, other: unknown): number =>
  canonicalJson(asJson(one)) < canonicalJson(asJson(other)) ? -1 : 1;
const marksOf = (state: State, project: string, all: readonly Against[]): readonly AgainstMark[] =>
  all.map(({ claim, legs, suggested }) => ({
    question: claim.question,
    version: claim.version,
    suggested: suggested.mark,
    // Which things they are, and not in how many accounts each stands: a version made of the same legs changes nothing.
    evidence: state.under(
      project,
      canonicalJson(asJson(["against", claim.question, byKey(legs.map(({ target }) => target)).toSorted(inOrder)])),
    ),
  }));
export const againstMarks = (
  state: State,
  ctx: CallContext,
  project: Id<string>,
  claims: readonly Claim[],
): readonly AgainstMark[] => marksOf(state, project, againstEach(state, ownSight(ctx, project), project, claims));

// ---- whether a case has it ----

/** Whether two places of one document touch: one is all of it, or nothing that both say of where they are tells them
 *  apart. A label, which another wrote, tells nothing. */
function touches(one: unknown, other: unknown): boolean {
  const [a, b] = [one, other] as readonly Readonly<Record<string, unknown>>[];
  if (a === undefined || b === undefined || a.kind === "document" || b.kind === "document") return true;
  return Object.keys(a).every((field) => {
    if (field === "ref" || !(field in b)) return true;
    if (field !== "rect") return canonicalJson(asJson(a[field])) === canonicalJson(asJson(b[field]));
    const [[x0 = 0, y0 = 0, x1 = 0, y1 = 0], [u0 = 0, v0 = 0, u1 = 0, v1 = 0]] = [a.rect, b.rect] as [
      number[],
      number[],
    ];
    return x0 < u1 && u0 < x1 && y0 < v1 && v0 < y1;
  });
}
const placeOf = (making: Making, own: CallContext, document: string, address: unknown): unknown => {
  if (address === null) return undefined;
  const [piece] = contentNamed(making.state.given.contents, own, [{ document, address } as never]);
  return piece?.place;
};
const documentIn = (thing: Thing): { readonly document: Id<string>; readonly address: unknown } | null =>
  "opens" in thing
    ? thing.place === null
      ? null
      : { document: thing.opens, address: thing.place }
    : thing.kind === "content"
      ? thing
      : null;
/** The id of what a thing's own page opens by. */
function opensBy(thing: Thing): Id<string> {
  if ("opens" in thing) return thing.opens;
  switch (thing.kind) {
    case "content":
      return thing.document;
    case "inquiry":
      return thing.inquiry;
    case "published_case":
      return thing.case;
    case "imported_finding":
      return thing.imported;
    case "standard":
      return thing.norm;
    case "calculation":
      return thing.calculation;
    case "occurrence":
      return thing.obligation;
    case "derived_connection":
      return thing.from;
  }
}
/** Whether what the case rests on for a claim is this very thing, or touches it. */
function isRested(making: Making, own: CallContext, thing: Thing, { rests }: Against): boolean {
  const passage = documentIn(thing);
  return rests.some(({ target }) => {
    if (passage !== null)
      return (
        target.kind === "content" &&
        target.document === passage.document &&
        touches(
          placeOf(making, own, target.document, target.address),
          placeOf(making, own, passage.document, passage.address),
        )
      );
    if ("opens" in thing) return Object.values(target).includes(thing.opens);
    return canonicalJson(asJson(target)) === canonicalJson(asJson(thing));
  });
}
/** The same by what the case states, since two documents may be one file. */
const isStatedBy = (thing: LeftOutThing, legs: readonly CaseLeg[]): boolean =>
  thing.is === "document" &&
  legs.some((leg) => {
    if (!("passages" in leg)) return false;
    const { passages, version } = leg;
    if (passages.length === 0) return version !== "undetermined" && version.capture === thing.sha256;
    return passages.some(
      ({ capture, extent }) => capture === thing.sha256 && (thing.place === null || touches(extent, thing.place)),
    );
  });

// ---- whether it may be named ----

/** What of a case tells whether something may be named in it. */
class Naming {
  readonly #making: Making;
  readonly #own: CallContext;
  readonly #whole: CaseDocument;
  readonly #questions: ReadonlySet<string>;
  readonly #here = new Map<string, MaterialHere | null>();
  #sound: number | null = null;
  constructor(making: Making, own: CallContext, whole: CaseDocument, questions: readonly string[]) {
    [this.#making, this.#own, this.#whole, this.#questions] = [making, own, whole, new Set(questions)];
  }
  /** A document as the case tells it, or would if it carried it; `null` for one of which only that something was left out
   *  may be said. */
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  async #document(document: Id<string>) {
    const { state, reach, materials } = this.#making;
    const { evidencing, docket } = state.given;
    let here = materials.get(document) ?? this.#here.get(document);
    if (here === undefined) {
      const behind = materialBehind(evidencing, document);
      const one = { material: document, by: ["determination"], reliedOn: false, seen: true, behind } as const;
      const told = await materialOf(evidencing, this.#making.ctx, { ...reach, materials: [...reach.materials, one] }, [
        document,
      ]);
      here = told.materials.find(({ material }) => material === document);
      this.#here.set(document, here ?? null);
    }
    if (here == null || !("travels" in here)) return null;
    const isApart = ["waiting", "cannot", "held", "private_list"].includes(here.travels.as);
    const isUnlawful = [document, ...materialBehind(evidencing, document)].some(
      (one) => unlawfulOver(docket, one) !== null,
    );
    return isApart || isUnlawful || here.source.withheld || cannotCarry(here) !== null ? null : here;
  }
  /** Whether what somebody wrote may tell of these ids in a case: each is a document that may be named, a rule that is
   *  public, a published case, or a finding that the case states. */
  async mayTellOf(names: readonly Id<string>[]): Promise<boolean> {
    for (const id of names) {
      if (this.#questions.has(id) || id.startsWith("CASE-")) continue;
      if (this.#rule(id, null) === null && (await this.#document(id).catch(() => null)) === null) return false;
    }
    return true;
  }
  #rule(id: string, portion: string | null): LeftOutThing | null {
    const read = normOf(this.#making.state.given.norms, this.#own, id as Parameters<typeof normOf>[2]);
    if (!read.ok || read.value.notPublic !== null) return null;
    const { citation } = read.value;
    const citedAs = portion === null ? citation : `${citation}, ${portion}`;
    return { is: "rule", norm: id as Id<string>, title: citation, citedAs, portion } as LeftOutThing;
  }
  /** What the case calls it, or `null`. */
  async thing(thing: Thing): Promise<LeftOutThing | null> {
    if (!("opens" in thing) && thing.kind === "published_case") {
      const { case: of, edition, finding } = thing;
      const address = addressOf(this.#making, { at: "case", case: of, edition });
      return address === null ? null : { is: "published_finding", case: of, edition, finding, address };
    }
    if (!("opens" in thing) && thing.kind === "standard") return this.#rule(thing.norm, thing.portion);
    const id = "opens" in thing ? thing.opens : thing.kind === "content" ? thing.document : null;
    if (id === null) return null;
    const rule = this.#rule(id, null);
    if (rule !== null) return rule;
    const here = await this.#document(id).catch(() => null);
    const read = await call(this.#making.state.given.ops, this.#making.ctx, heldDocument, { document: id });
    if (here === null || !read.ok) return null;
    // It is called by its title, or by the address its site served it from, and never by a fingerprint alone.
    const { name, address } = read.value;
    const title = name ?? (here.source.rests === "no_source" && address !== null ? addressGiven(here, address) : null);
    if (title === null) return null;
    const passage = documentIn(thing);
    const place = passage === null ? null : placeOf(this.#making, this.#own, id, passage.address);
    if (place === undefined) return null;
    const isWhole = place === null || (place as { readonly kind: string }).kind === "document";
    const extent = isWhole ? null : (place as Extract<LeftOutThing, { readonly is: "document" }>["place"]);
    return { is: "document", title, sha256: here.stated, place: extent };
  }
  /** How much the case's checks find that would keep words out of it, were these among the publisher's own: a person with
   *  no basis, a home's details, that somebody broke a rule, or an hour that would tell of a source. */
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  #found(words: readonly string[]): number {
    const { state, asked } = this.#making;
    const { leftOut: _, ...rest } = this.#whole;
    const document: CaseDocument = { ...rest, exclusions: words.map((what) => ({ what, why: what })) };
    const offices = asked.draft.parts.offices.words ?? [];
    return (
      checkStated(document, statedParts(document)).filter(({ check }) => check === "words_accuse").length +
      checkCaseDocument(document).filter(({ check }) => check === "hour_told").length +
      namedWithoutBasis(state, this.#making.ctx, document).length +
      contactsTold(state.given.jurisdiction().view, document, offices).length
    );
  }
  mayStand(words: readonly string[]): boolean {
    this.#sound ??= this.#found([]);
    return this.#found(words) === this.#sound;
  }
}

// ---- the whole ----

/** What an owner is told of one thing that the case leaves out. */
type Told = Omit<Extract<CaseNotice, { readonly notice: "evidence_left_out" }>, "notice">;
/** What a case leaves out: what it says of it, `null` for nothing; the finding, by its key, of each conclusion that stands
 *  in a conflict not resolved with something left out; what the owners are told; and how it all stood. */
export type LeftOutMade = {
  readonly stated: LeftOutOfCase | null;
  readonly contradicted: readonly string[];
  readonly told: readonly Told[];
  /** The ids that what it says names, or may quote. */
  readonly names: readonly Id<string>[];
  readonly marks: readonly AgainstMark[];
};
/** Whether the other side of a conflict is a thing that was left out. */
function isSide(making: Making, own: CallContext, side: Making["standing"][number]["other"], thing: Thing): boolean {
  if ("passage" in side) {
    const passage = documentIn(thing);
    const { document, address } = side.passage;
    return (
      passage?.document === document &&
      touches(placeOf(making, own, String(document), address), placeOf(making, own, passage.document, passage.address))
    );
  }
  if ("opens" in thing) return "rule" in side && String(side.rule.norm) === String(thing.opens);
  if ("rule" in side)
    return (
      thing.kind === "standard" && String(thing.norm) === String(side.rule.norm) && thing.portion === side.rule.portion
    );
  return "claim" in side && thing.kind === "inquiry" && thing.inquiry === side.claim.question;
}
/** Each of these once. */
function byKey<T>(all: readonly T[]): readonly T[] {
  return [...new Map(all.map((one) => [canonicalJson(asJson(one)), one])).values()];
}
/** What a composed case leaves out, by the document as it stands without it. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
export async function leftOutStated(
  making: Making,
  chain: ChainMade,
  whole: CaseDocument,
  ofRules: RulesLeftOut | null,
): Promise<LeftOutMade> {
  const { state, ctx, project } = making;
  const own = ownSight(ctx, project);
  const all = againstEach(state, own, project, chain.pins);
  const naming = new Naming(
    making,
    own,
    whole,
    chain.pins.map(({ question }) => question),
  );
  const evidence: LeftOutOfCase["evidence"][number][] = [];
  const suggestions: LeftOutOfCase["suggestions"][number][] = [];
  const contradicted = new Set<string>();
  const told: Told[] = [];
  const names = new Set<Id<string>>();
  let [others, othersAside] = [ofRules?.others === true, false];
  for (const against of all) {
    const { claim, says, legs, taken, suggested } = against;
    const pin = chain.pins.find((one) => one.question === claim.question && one.version === claim.version);
    if (pin === undefined) continue;
    const { key: finding } = pin;
    const stated = whole.chain.find(({ key }) => key === finding)?.legs ?? [];
    const out = [
      ...legs.map(({ target, from }) => ({ thing: target as Thing, from })),
      ...taken.map(({ opens, place }) => ({ thing: { opens, place }, from: "version" as const })),
    ].filter(({ thing }) => !isRested(making, own, thing, against));
    for (const { thing, from } of out) {
      const named = await naming.thing(thing);
      if (named !== null && isStatedBy(named, stated)) continue;
      const isNamed = named !== null && naming.mayStand(named.is === "document" ? [named.title] : []);
      if (isNamed) names.add(opensBy(thing));
      if (isNamed) evidence.push({ finding, thing: named });
      else others = true;
      told.push({
        finding: pin.question as Told["finding"],
        of: opensBy(thing),
        thing: named as Told["thing"],
        from,
        named: isNamed,
      });
      if (making.standing.some((one) => one.finding === pin.question && isSide(making, own, one.other, thing)))
        contradicted.add(finding);
    }
    for (const one of suggested.suggestions) {
      // Of one that something is missing of, whether all it rests on is open to the project can't be told: only owners are.
      if (!one.against || one.aside === null || one.cut) continue;
      const isElse = one.from === "suggested_version" && (one.claim === null ? one.machine : one.claim !== says);
      const things: LeftOutOfCase["suggestions"][number]["things"][number][] = [];
      let isTold = await naming.mayTellOf(one.names);
      for (const { opens, place, role, note, connected } of isTold ? one.legs : []) {
        if (connected || role !== (isElse ? "supports" : "cuts_against")) continue;
        const thing = await naming.thing({ opens, place });
        if (thing === null) isTold = false;
        else things.push({ thing, says: note });
      }
      const { reason } = one.aside;
      const its = isElse ? one.claim : null;
      const titles = things.map(({ thing }) => (thing.is === "document" ? thing.title : null));
      const words = [its, reason, ...titles, ...things.map(({ says: note }) => note)].filter((text) => text !== null);
      if (!isTold || things.length === 0 || words.some((text) => text.trim() === "") || !naming.mayStand(words))
        othersAside = true;
      else {
        for (const id of one.names) names.add(id);
        suggestions.push({ finding, by: one.machine ? "ai" : "member", claim: its, things: byKey(things), reason });
      }
    }
  }
  const rules = ofRules?.named ?? [];
  const isAny = rules.length + evidence.length + suggestions.length > 0 || others || othersAside;
  return {
    stated: isAny ? { rules, evidence: byKey(evidence), suggestions, others, othersAside } : null,
    contradicted: [...contradicted],
    told: byKey(told),
    names: [...names],
    marks: marksOf(state, project, all),
  };
}
