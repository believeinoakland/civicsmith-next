// What the record holds against the claims of a case and the case leaves out: evidence that somebody connected as cutting
// against one of them, and each suggestion against one that was set aside. All of it is worked out in the sight of the
// project itself (`ownSight`), so that it comes out alike whoever asks, and of what isn't open to all the project not even
// a word is said. What may not be named stands behind one sentence for evidence and one for suggestions. What somebody
// connected in support of a claim and the case leaves out is shown to the owners, and the case says nothing of it. With
// these stand what shows that the law behind a cited duty ended, where the case doesn't carry it, and each event left out
// of the timeline that bears on a claim (`timeline-out.ts`).

import { type Extent, extentRelation } from "@civicsmith/found-passages";
import { heldDocument } from "@civicsmith/intake-review";
import { canonicalJson, type Id, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { LegRole, LegTarget } from "@civicsmith/slice-basis";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument, LeftOutOfCase, LeftOutThing, RulesLeftOut } from "@civicsmith/slice-case-document";
import { cannotCarry, type MaterialHere, materialBehind, materialOf } from "@civicsmith/slice-case-evidence";
import type { CaseLeg } from "@civicsmith/slice-case-facts";
import { checkCaseDocument, checkStated } from "@civicsmith/slice-case-judging";
import { type SuggestionsAgainst, suggestionsAgainst, type WholeSuggestion } from "@civicsmith/slice-citing";
import { contentNamed } from "@civicsmith/slice-content";
import { conflictsToDisclose, type SideShown } from "@civicsmith/slice-contradiction";
import { unlawfulOver } from "@civicsmith/slice-public-docket";
import { type EvidenceHeld, evidenceOn } from "@civicsmith/slice-question-reading";
import { factOf } from "@civicsmith/substrate-money";
import { normOf } from "@civicsmith/substrate-norms";
import { type ChainMade, findingKey } from "./chain.ts";
import type { EndFound, withEnds } from "./ended.ts";
import { addressOf } from "./legs.ts";
import type { Making } from "./making.ts";
import { contactsTold, nameTold, originTold } from "./person-facts.ts";
import { hasNameInside, namedWithoutBasis } from "./persons.ts";
import { standsCarried } from "./quoted.ts";
import { ownSight } from "./seen.ts";
import type { State } from "./state.ts";
import { statedParts } from "./stated.ts";
import { accessOf, tellsUnfree } from "./unfree.ts";
import { asJson } from "./values.ts";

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
  /** Each leg in support of the claim, likewise. */
  readonly support: readonly EvidenceHeld[];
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
    const on = (side: LegRole): readonly EvidenceHeld[] =>
      held.value.filter(
        (one) => one.seen && one.role === side && (one.version === null || one.claim === null || one.claim === says),
      );
    const taken = suggested.takenUp.flatMap((one) =>
      one.legs.filter(({ role, connected }) => role === "supports" && !connected),
    );
    return [{ claim, says, legs: on("cuts_against"), taken, support: on("supports"), rests, suggested }];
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
export const againstMarks = (state: State, project: Id<string>, claims: readonly Claim[]): readonly AgainstMark[] =>
  marksOf(state, project, againstEach(state, ownSight(state, project), project, claims));

/** A suggestion whose words a case gives, and a mark of them, under the project's secret. */
export type SaidMark = { readonly id: string; readonly as: Sha256Hex | null };
const saidMark = (state: State, project: string, { id, claim, legs, aside }: WholeSuggestion): SaidMark => ({
  id,
  as: state.under(
    project,
    canonicalJson(asJson(["said", id, claim, legs.map(({ note }) => note), aside?.reason ?? null])),
  ),
});
/** Whether the words of each suggestion that a case gives are held still. One that was connected since is told of no
 *  more, as one expunged is, so of either they count as gone. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function saidHeld(
  state: State,
  project: Id<string>,
  { findings, said }: { readonly findings: readonly Claim[]; readonly said: readonly SaidMark[] },
): boolean {
  if (said.length === 0) return true;
  const all = suggestionsAgainst(state.given.citing, ownSight(state, project), project, findings);
  const held = all.flatMap(({ suggestions, takenUp }) => [...suggestions, ...takenUp]);
  const marks = new Set(held.filter(({ cut }) => !cut).map((one) => saidMark(state, project, one).as));
  return said.every(({ as }) => as !== null && marks.has(as));
}

/** What a case names only as left out, or gives a suggestion's words of, with what stands behind each. */
export const outReached = ({ given }: State, { out }: { readonly out: readonly string[] }): ReadonlySet<string> =>
  new Set(out.flatMap((one) => [one, ...materialBehind(given.evidencing, one as Id<string>)]));

// ---- whether a case has it ----

const placeOf = (making: Making, own: CallContext, document: string, address: unknown): Extent | null => {
  if (address === null) return null;
  const [piece] = contentNamed(making.state.given.contents, own, [{ document, address } as never]);
  return (piece?.place as Extent | undefined) ?? null;
};
/** Whether a leg at a place of a document has in the case what stands at another: it holds all of that; or it holds a
 *  part of it on the same `side`, since a part cited as support leaves unsaid what the rest says against the claim. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
function hasAt(side: LegRole, role: LegRole, held: Extent, out: Extent): boolean {
  const stands = extentRelation(held, out);
  return stands === "same" || stands === "narrower" || (stands === "wider" && role === side);
}
/** Whether two places touch, or nothing tells that they don't. */
const touches = (one: Extent | null, other: Extent | null): boolean =>
  one === null || other === null || extentRelation(one, other) !== "disjoint";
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
/** Whether what the case rests on for a claim is this very thing, which speaks on this `side` of it, or has it. */
function isRested(making: Making, own: CallContext, thing: Thing, side: LegRole, { rests }: Against): boolean {
  const passage = documentIn(thing);
  return rests.some(({ target, role }) => {
    if (passage !== null) {
      if (target.kind !== "content" || target.document !== passage.document) return false;
      if (target.address === passage.address) return true;
      const held = placeOf(making, own, target.document, target.address);
      const out = placeOf(making, own, passage.document, passage.address);
      return held !== null && out !== null && hasAt(side, role, held, out);
    }
    // Which portion of a rule a suggestion names isn't told, so one portion cited as support doesn't stand for the rule.
    if ("opens" in thing)
      return (
        Object.values(target).includes(thing.opens) &&
        (target.kind !== "standard" || target.portion === null || role === side)
      );
    if (thing.kind === "standard" && target.kind === "standard" && target.norm === thing.norm)
      return [null, thing.portion].includes(target.portion) || (thing.portion === null && role === side);
    return canonicalJson(asJson(target)) === canonicalJson(asJson(thing));
  });
}
/** The same by what the case states, since two documents may be one file. */
const isStatedBy = (thing: LeftOutThing, side: LegRole, legs: readonly CaseLeg[]): boolean =>
  thing.is === "document" &&
  legs.some((leg) => {
    if (!("passages" in leg)) return false;
    const { passages, version, role } = leg;
    if (passages.length === 0) return version !== "undetermined" && version.capture === thing.sha256;
    const place = thing.place ?? WHOLE;
    return passages.some(({ capture, extent }) => capture === thing.sha256 && hasAt(side, role, extent, place));
  });
const WHOLE: Extent = { kind: "document", ref: "document" };

// ---- whether it may be named ----

/** Whether no words may be given of what a document says: something in it is covered, and nothing tells whether that is
 *  what they repeat; or it wasn't public, and nobody looked through it. Its name alone may be. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
function isUnquoted({ travels, covers }: Extract<MaterialHere, { readonly travels: unknown }>): boolean {
  if (travels.as === "photo_copy") return travels.copy.covered;
  return travels.as === "covered_copy" || (travels.as === "unchecked" && covers.publicBy === null);
}

/** What of a case tells whether something may be named in it. */
class Naming {
  readonly #making: Making;
  readonly #own: CallContext;
  readonly #whole: CaseDocument;
  readonly #questions: ReadonlySet<string>;
  readonly #here = new Map<string, MaterialHere | null>();
  readonly #standing = new Map<string, boolean>();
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
  /** Whether what somebody wrote may tell of these ids in a case: each is a document that may be named and whose words may
   *  be given, a rule that is public and whose text is free, a published case, or a finding that the case states. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  async mayTellOf(names: readonly Id<string>[]): Promise<boolean> {
    for (const id of names) {
      if (this.isOwn(id)) continue;
      if (this.#rule(id, null) !== null) {
        const read = await accessOf(this.#making, { id: id as Id<"STD">, notPublic: false }).catch(() => null);
        if (read?.access !== "free") return false;
        continue;
      }
      const here = await this.#document(id).catch(() => null);
      if (here === null || isUnquoted(here) || tellsUnfree(this.#making.state, id)) return false;
    }
    return true;
  }
  /** Whether an id is a finding's that the case states, or a published case's. */
  isOwn(id: string): boolean {
    return this.#questions.has(id) || id.startsWith("CASE-");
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
    const { address } = here.source.called;
    const name = nameTold(this.#making, here);
    const title = name ?? (address !== null ? originTold(this.#making, here, address) : null);
    if (title === null) return null;
    const passage = documentIn(thing);
    const place = passage === null ? null : placeOf(this.#making, this.#own, id, passage.address);
    // Of one whose place can't be told, all of the document would be named in its stead.
    if (passage !== null && passage.address !== null && place === null) return null;
    const isWhole = place === null || (place as { readonly kind: string }).kind === "document";
    const extent = isWhole ? null : (place as Extract<LeftOutThing, { readonly is: "document" }>["place"]);
    return { is: "document", title, sha256: here.stated, place: extent };
  }
  /** What shows that the law behind a duty ended, as the case would name it, or `null` where it may not: the rule that
   *  ended it, or the paper that gives its end. Of each paper that shows it the day may be told, by a document of the case
   *  that somebody looked through and in what travels of it, or by one that could be named and whose words could be given:
   *  a copy for review may be read before that look. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  async end({ by, from }: EndFound): Promise<LeftOutThing | null> {
    for (const { document, extent } of from) {
      const one = this.#making.stated(document);
      if (one !== null && one.travels.as !== "unchecked" && standsCarried(this.#making, one, extent)) continue;
      const here = one === null ? await this.#document(document).catch(() => null) : null;
      if (here === null || isUnquoted(here)) return null;
    }
    const outside = from.find(({ document }) => this.#making.stated(document) === null);
    const thing =
      by !== null
        ? this.#rule(by, null)
        : outside === undefined
          ? null
          : await this.thing({ opens: outside.document, place: null });
    if (thing === null || !this.mayName(thing)) return null;
    const isListed = thing.is === "document" && this.#whole.materials.some(({ sha256 }) => sha256 === thing.sha256);
    return isListed ? null : thing;
  }
  /** Whether what the case would call a thing it leaves out may stand there: a document by the same as the publisher's own
   *  words, and a rule unless its name has a word of a name that is kept inside. */
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  mayName(thing: LeftOutThing): boolean {
    if (thing.is === "rule") return this.mayCite(thing);
    return this.mayStand(thing.is === "document" ? [thing.title] : []);
  }
  mayCite = ({ title, citedAs }: Pick<LeftOutOfCase["rules"][number], "title" | "citedAs">): boolean =>
    !hasNameInside(this.#making.telling, [title, citedAs]);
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
      namedWithoutBasis(state, this.#making.ctx, document, this.#making.telling, []).length +
      contactsTold(state.given.jurisdiction().view, document, offices).length
    );
  }
  /** Asked once of the same words: one thing may be connected in every version of a question. Of a name that the owners
   *  keep inside no word goes in, since nobody but Civicsmith writes this and no owner can write it otherwise. */
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  mayStand(words: readonly string[]): boolean {
    if (hasNameInside(this.#making.telling, words)) return false;
    this.#sound ??= this.#found([]);
    const key = JSON.stringify(words);
    const known = this.#standing.get(key) ?? this.#found(words) === this.#sound;
    this.#standing.set(key, known);
    return known;
  }
}

type NumberFrom = NonNullable<CaseDocument["determinations"][number]["act"]["numbersFrom"]>[number];
/** The acts of a composed case, by the document as it stands without this, each with the document that every number of it
 *  was read in, called as anything else that a case names and may not carry, and `null` where that may not be named. One
 *  that the case lists stands there by its title already. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:2scjq0 — A document's name or web address in which a street address or a telephone number stands isn't given outside the team, unless it was itself public
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export async function numbersFrom(
  making: Making,
  { pins }: Pick<ChainMade, "pins">,
  whole: CaseDocument,
): Promise<CaseDocument["determinations"]> {
  const own = ownSight(making.state, making.project);
  const questions = pins.map(({ question }) => question);
  const naming = new Naming(making, own, whole, questions);
  const listed = new Set<string>(whole.materials.map(({ sha256 }) => sha256));
  const papers = new Map<Id<string>, NumberFrom["paper"]>();
  const numbered = whole.determinations.flatMap(({ determination }) => making.numbered.get(determination) ?? []);
  for (const document of new Set(numbered.map((one) => one.document))) {
    const thing = await naming.thing({ opens: document, place: null });
    if (thing === null || thing.is === "published_finding") continue;
    const isListed = thing.is === "document" && listed.has(thing.sha256);
    if (isListed || naming.mayName(thing)) papers.set(document, thing);
  }
  return whole.determinations.map((one) => {
    const its = making.numbered.get(one.determination) ?? [];
    const from = its.map(({ scheme, value, document }) => ({ scheme, value, paper: papers.get(document) ?? null }));
    return from.length === 0 ? one : { ...one, act: { ...one.act, numbersFrom: from } };
  });
}

// ---- the whole ----

/** What an owner is told of one thing that the case leaves out. */
type ToldOf<N> = Omit<Extract<CaseNotice, { readonly notice: N }>, "notice">;
type Told = ToldOf<"evidence_left_out">;
/** What a case leaves out: what it says of it, `null` for nothing; the finding, by its key, of each conclusion that stands
 *  in a conflict not resolved with something left out; what the owners are told, of what was against a claim and of what
 *  was for one; and how it all stood. */
export type LeftOutMade = {
  readonly stated: LeftOutOfCase | null;
  readonly contradicted: readonly string[];
  readonly told: readonly Told[];
  readonly support: readonly ToldOf<"support_left_out">[];
  /** The duties whose law or order it says had ended with what shows that `named` as left out, each by its finding's key,
   *  which their legs then say (`withEnds`); and what the owners are told of every one whose law or order did. */
  readonly named: Parameters<typeof withEnds>[1];
  readonly ended: readonly ToldOf<"duty_ended">[];
  /** The documents and rules that what it says names, or may quote; and the suggestions whose words it gives. */
  readonly out: readonly Id<string>[];
  readonly said: readonly SaidMark[];
  readonly marks: readonly AgainstMark[];
  /** Of each claim that the project's own sight reaches, by `claimKey`: what it says; and what the case says of each
   *  suggestion set aside there, by its id. */
  readonly aside: ReadonlyMap<string, Aside>;
};
type AsideTold = ToldOf<"suggestion_aside">;
type Aside = { readonly says: string | null; readonly told: ReadonlyMap<string, AsideTold["told"]> };
const claimKey = ({ question, version }: Claim): string => JSON.stringify([question, version]);
/** Each suggestion that stands set aside against a claim of the case, as far as this call may see it, with what the case
 *  says of it. One that the project's own sight doesn't reach rests on something not open to all of it. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:cg6zej — Publication ceremony
export const asideTold = (
  { state, ctx, project }: Pick<Making, "state" | "ctx" | "project">,
  claims: readonly Claim[],
  { aside }: Pick<LeftOutMade, "aside">,
): readonly AsideTold[] =>
  claims.flatMap(({ question, version }) => {
    const own = aside.get(claimKey({ question, version }));
    return suggestionsAgainst(state.given.citing, ctx, project, [{ question, version }])
      .flatMap(({ suggestions }) => suggestions.filter((one) => one.against && one.aside !== null))
      .map((one) => ({
        finding: question as AsideTold["finding"],
        ...{ from: one.from, suggestion: one.id, machine: one.machine },
        claim: one.claim === own?.says ? null : one.claim,
        rests: [...new Set(one.legs.map(({ opens }) => opens))],
        told: own?.told.get(one.id) ?? "limited",
      }));
  });
/** Where an amount stands in its document, `null` where that can't be told. */
function amountAt({ state }: Making, own: CallContext, amount: string): Extent | null {
  const fact = factOf(state.given.money, own, amount);
  return fact.ok && "passage" in fact.value.source ? (fact.value.source.passage.extent as Extent) : null;
}
/** Whether the other side of a conflict is a thing that was left out, or stands in it. */
function isSide(making: Making, own: CallContext, { side, document }: SideShown, thing: Thing): boolean {
  const passage = documentIn(thing);
  if ("passage" in side || "amount" in side) {
    const within = "passage" in side ? String(side.passage.document) : (document?.id ?? null);
    if (passage === null || within === null || String(passage.document) !== String(within)) return false;
    const at =
      "passage" in side
        ? placeOf(making, own, within, side.passage.address)
        : amountAt(making, own, String(side.amount));
    return touches(at, placeOf(making, own, passage.document, passage.address));
  }
  if ("rule" in side) {
    if (String(opensBy(thing)) !== String(side.rule.norm)) return false;
    return "opens" in thing || (thing.kind === "standard" && [null, side.rule.portion].includes(thing.portion));
  }
  const { question } = "claim" in side ? side.claim : side.conclusion;
  return String(opensBy(thing)) === String(question);
}
type Standing = Making["standing"];
/** The conflicts not resolved that each finding beneath the case's own stands in, which the case itself discloses no
 *  deeper than one level. */
// canon:g2hjvc — The disclosure reaches one level, and says so
async function standingBeneath(making: Making, { pins }: ChainMade): Promise<Standing> {
  const all: Standing[number][] = [];
  for (const { question, version, role } of pins) {
    if (role !== null) continue;
    const asked = { project: making.project, question: question as Id<string>, version };
    for (let after: string | null = null; ; ) {
      const page = await conflictsToDisclose(making.state.given.contradictions, making.ctx, asked, after);
      if (!page.ok || !page.value.whole) throw new Error("a conflict beneath a finding of the case couldn't be read");
      for (const one of page.value.items)
        if (one.standing !== "unseen") all.push({ finding: question, other: one.other });
      if (page.value.next === null) break;
      after = page.value.next;
    }
  }
  return all;
}
/** A finding's question, with that of each it rests on, however deep. */
function restedOn(all: readonly Against[], finding: string): ReadonlySet<string> {
  const found = new Set([finding]);
  for (const question of found)
    for (const { claim, rests } of all)
      if (claim.question === question)
        for (const { target } of rests) if (target.kind === "inquiry") found.add(String(target.inquiry));
  return found;
}
/** The case's own findings, by their keys, whose conclusion something left out against the claim of a question
 *  contradicts: it was left out against that claim or one beneath it, and stands in a conflict not resolved with either. */
const contradictedBy = (
  making: Making,
  own: CallContext,
  findings: readonly { readonly key: string; readonly on: ReadonlySet<string> }[],
  standing: Standing,
  question: string,
  thing: Thing,
): readonly string[] =>
  findings.flatMap(({ key, on }) =>
    on.has(question) && standing.some(({ finding, other }) => on.has(finding) && isSide(making, own, other, thing))
      ? [key]
      : [],
  );
/** Each of these once. */
function byKey<T>(all: readonly T[]): readonly T[] {
  return [...new Map(all.map((one) => [canonicalJson(asJson(one)), one])).values()];
}
/** What a composed case leaves out, by the document as it stands without it. `events` are those left out of the timeline
 *  that it names. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
export async function leftOutStated(
  making: Making,
  chain: ChainMade,
  whole: CaseDocument,
  ofRules: RulesLeftOut | null,
  events: LeftOutOfCase["events"],
): Promise<LeftOutMade> {
  const { state, project } = making;
  const own = ownSight(state, project);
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
  const supported: ToldOf<"support_left_out">[] = [];
  const names = new Set<Id<string>>();
  const said: SaidMark[] = [];
  const aside = new Map<string, Aside>();
  const findings = chain.pins.flatMap(({ question, role, key }) =>
    role === null ? [] : [{ key, on: restedOn(all, question) }],
  );
  let standing: Standing | null = null;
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
    ].filter(({ thing }) => !isRested(making, own, thing, "cuts_against", against));
    for (const { thing, from } of out) {
      const named = await naming.thing(thing);
      if (named !== null && isStatedBy(named, "cuts_against", stated)) continue;
      const isNamed = named !== null && naming.mayName(named);
      if (isNamed && !naming.isOwn(opensBy(thing))) names.add(opensBy(thing));
      if (isNamed) evidence.push({ finding, thing: named });
      else others = true;
      told.push({
        finding: pin.question as Told["finding"],
        of: opensBy(thing),
        thing: named as Told["thing"],
        from,
        named: isNamed,
      });
      standing ??= [...making.standing, ...(await standingBeneath(making, chain))];
      for (const key of contradictedBy(making, own, findings, standing, pin.question, thing)) contradicted.add(key);
    }
    // Its author names this, if anybody does, in the statement of what was left out: nothing is refused for it.
    // canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
    for (const { target, from } of against.support) {
      if (isRested(making, own, target, "supports", against)) continue;
      const named = await naming.thing(target).catch(() => null);
      if (named !== null && isStatedBy(named, "supports", stated)) continue;
      const isNamed = named !== null && naming.mayName(named);
      const thing = (isNamed ? named : null) as Told["thing"];
      supported.push({ finding: pin.question as Told["finding"], of: opensBy(target), thing, from });
    }
    const asideHere = new Map<string, AsideTold["told"]>();
    aside.set(claimKey(claim), { says, told: asideHere });
    for (const one of suggested.suggestions) {
      // Of one that something is missing of, whether all it rests on is open to the project can't be told: only owners are.
      if (!one.against || one.aside === null) continue;
      asideHere.set(one.id, one.cut ? "cut" : "unnamed");
      if (one.cut) continue;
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
      const isBlank = words.some((text) => text.trim() === "");
      const mayBe = isTold && things.length > 0 && !isBlank && things.every(({ thing }) => naming.mayName(thing));
      if (!mayBe || !naming.mayStand(words)) othersAside = true;
      else {
        for (const id of one.names) if (!naming.isOwn(id)) names.add(id);
        said.push(saidMark(state, project, one));
        asideHere.set(one.id, "named");
        suggestions.push({ finding, by: one.machine ? "ai" : "member", claim: its, things: byKey(things), reason });
      }
    }
  }
  const ends: LeftOutOfCase["ends"][number][] = [];
  const named: LeftOutMade["named"][number][] = [];
  const ended: ToldOf<"duty_ended">[] = [];
  for (const { question, leg, lastDay, exact, found, shownIn } of making.ended) {
    const its = { finding: question as unknown as Told["finding"], leg, lastDay, exact };
    const [shown] = shownIn;
    const thing = shown === undefined && found !== null ? await naming.end(found).catch(() => null) : null;
    const of = shown?.id ?? found?.by ?? found?.from[0].document ?? null;
    const stated = shown !== undefined ? "shown" : thing !== null ? "named" : "others";
    ended.push({ ...its, of, thing: thing as Told["thing"], stated });
    if (stated === "others") others = true;
    if (thing === null || found === null) continue;
    const finding = findingKey(question);
    ends.push({ finding, leg, thing });
    named.push({ finding, leg, lastDay, exact });
    // Whichever of these goes or is limited, the case may say it no more.
    const papers = found.from.flatMap(({ document }) => (making.stated(document) === null ? [document] : []));
    for (const id of found.by === null ? papers : [found.by, ...papers]) names.add(id);
  }
  const rules = (ofRules?.named ?? []).filter(naming.mayCite);
  if (rules.length < (ofRules?.named.length ?? 0)) others = true;
  const isAny =
    rules.length + evidence.length + suggestions.length + events.length + ends.length > 0 || others || othersAside;
  return {
    stated: isAny ? { rules, evidence: byKey(evidence), suggestions, events, ends, others, othersAside } : null,
    ...{ named, ended },
    contradicted: [...contradicted],
    told: byKey(told),
    support: byKey(supported),
    out: [...names],
    said: [...new Map(said.map((one) => [one.id, one])).values()],
    marks: marksOf(state, project, all),
    aside,
  };
}
