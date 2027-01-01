// What a case carries for its rules, settled before it is composed (rule: the rules of a case): which documents may go,
// for every rule or for one, in rounds that end when nothing more is held back and nothing is asked of that no round
// reached. A round is the beginning of a composition, what the case reaches and its chain; where it reached no more than
// what the statements name, the case is composed on from it, and nothing is read twice.

import { contentAddress, type Passage, type PortionPath } from "@civicsmith/found-passages";
import { LIST_MAX, type WordsRead } from "@civicsmith/found-rule-questions";
import { passageText } from "@civicsmith/intake-text";
import { canonicalJson, type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { cannotCarry, materialOf, type RuleEvidence, reachOf } from "@civicsmith/slice-case-evidence";
import { checkAnswerWords, writeExtractedText } from "@civicsmith/slice-case-judging";
import { contentNamed } from "@civicsmith/slice-content";
import { unlawfulOver } from "@civicsmith/slice-public-docket";
import { coveredText } from "@civicsmith/slice-renditions";
import { type Norm, type NormId, normDocuments, normOf, portionOf } from "@civicsmith/substrate-norms";
import type { StandardDetail } from "@civicsmith/substrate-standards";
import type * as C from "../contract.ts";
import type { ChainMade } from "./chain.ts";
import { cutByForm } from "./copied.ts";
import { Making, type Quoted, type Stated } from "./making.ts";
import type { Pins } from "./pins.ts";
import { asCovered } from "./quoted.ts";
import { isLimited } from "./seen.ts";
import { isSession, type State } from "./state.ts";
import { statedParts } from "./stated.ts";
import { UnfreeTexts } from "./unfree.ts";
import { asJson, orElse } from "./values.ts";

/** Why a document may not go for a rule, for the owner's notices (`RuleUnstated`); `not_told` where it is out of the
 *  call's sight, when no reason is given at all. */
type HeldFrom = "covered" | "not_included" | "source_unnamed";
type WhyNot = NonNullable<ReturnType<C.StatedInCase["whyNot"]>>;
type Read = WordsRead<Id<string>>;
const ruleKey = ({ determination, norm, portion }: RuleOf): string => JSON.stringify([determination, norm, portion]);
const heldKey = (rule: RuleOf, document: string): string => `${ruleKey(rule)} ${document}`;

/** What the rounds found of each document that a rule, or a standard which a leg names, rests on. It only grows: held
 *  back once, a document is so in every round after. */
export class Judgement {
  readonly #state: State;
  /** What the rules could bring, whatever may go. */
  readonly #could: ReadonlyMap<string, RuleEvidence>;
  readonly #asking: Asking;
  /** The rules that the case's owners put into it. */
  readonly #chosen: ReadonlySet<string>;
  /** Each other rule that was asked about, since it may have to be named as left out, with what it could bring were it
   *  put in, `null` where that can't be told; and whether one came since the last round was judged. */
  readonly #leftOut = new Map<string, { readonly rule: RuleOf; readonly could: ReadonlySet<string> | null }>();
  #isMoreLeftOut = false;
  /** Asked about by a round, though no rule could bring it: it is reached to be judged, and never carried for that. */
  readonly #alone = new Set<string>();
  /** Held back from every rule, and why. */
  readonly #all = new Map<string, WhyNot>();
  /** Held back from one rule, and why: for what its copy covers, or, of a rule left out, since only passages of it may go. */
  readonly #from = new Map<string, { readonly document: string; readonly why: HeldFrom }>();
  /** Of which only passages may go: held back from every rule but as what holds the rule's own words. */
  readonly #passages = new Set<string>();
  /** Where each was last reached. */
  readonly #found = new Map<string, Making>();
  /** What was asked about since the last round began, and what of that was let go for some rule or standard. */
  #asked = new Set<string>();
  #went = new Set<string>();
  /** Asked about for something that the case states, and not only for a rule left out, of which it gives no words. */
  readonly #serves = new Set<string>();
  /** Whether what is read there may stand in the case. */
  serves = (document: string): boolean => this.#serves.has(document);
  constructor(asking: Asking, could: readonly RuleEvidence[]) {
    this.#asking = asking;
    this.#state = asking.state;
    this.#chosen = new Set(asking.of.rules.map(ruleKey));
    this.#could = new Map(could.map((one) => [one.document, one]));
  }

  /** What a round reaches: all that the rules could bring and all asked about, but what is held back from every rule. */
  reaches(): readonly RuleEvidence[] {
    const alone = [...this.#alone].map((document) => ({ document: document as Id<string>, findings: [], rows: [] }));
    return [...this.#could.values(), ...alone].filter(({ document }) => !this.#all.has(document));
  }
  couldBring = (document: string): boolean => this.#could.has(document);
  /** Whether a document that a round reached is there to be judged alone. */
  isAlone = (document: string): boolean => this.#alone.has(document);
  foundOf = (document: string): Making | undefined => this.#found.get(document);
  begins(): void {
    this.#asked = new Set();
    this.#went = new Set();
  }

  /** Whether a document may go for a rule, or, for `null`, for a standard that a leg names or for what holds a rule's own
   *  words; `isStated` where the case would say something by it. */
  mayGo(document: string, rule: RuleOf | null, isStated = rule === null || this.#isChosen(rule)): boolean {
    this.#asked.add(document);
    if (isStated) this.#serves.add(document);
    else if (rule !== null) this.#leavesOut(rule);
    const goes = this.whyNot(document, rule) === null;
    if (goes) this.#went.add(document);
    return goes;
  }
  #isChosen = (rule: RuleOf): boolean => this.#chosen.has(ruleKey(rule));
  /** Whether one of the case's rules is of this norm and portion, so that the case gives its words. */
  givesWords = (norm: string, portion: string | null): boolean =>
    this.#asking.of.rules.some((one) => one.norm === norm && one.portion === portion);
  /** Notes a rule left out, whose papers are judged by the next round as they would be were it put in, so that it is named
   *  only where its outcome could be stated. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  #leavesOut(rule: RuleOf): void {
    const key = ruleKey(rule);
    if (this.#leftOut.has(key)) return;
    const could = couldBring({ ...this.#asking, of: { ...this.#asking.of, rules: [rule] } });
    this.#leftOut.set(key, { rule, could: could === null ? null : new Set(could.map(({ document }) => document)) });
    this.#isMoreLeftOut = true;
  }
  /** Has a document reached by the next round, of which words are asked before any round reached it. */
  reachesNext = (document: string): void => void this.#asked.add(document);
  whyNot(document: string, rule: RuleOf | null): WhyNot | null {
    const why = this.#all.get(document);
    if (why !== undefined) return why;
    if (rule === null) return null;
    const from = this.#from.get(heldKey(rule, document));
    if (from !== undefined) return from.why;
    return this.#passages.has(document) && !this.#holds(rule.norm, document) ? "not_included" : null;
  }
  /** Why an act can't be shown undone by a document, which goes for no rule (`StatedInCase.whyUncarried`). */
  whyUncarried(document: string): ReturnType<C.StatedInCase["whyUncarried"]> {
    const why = this.whyNot(document, null) ?? (this.#passages.has(document) ? "not_included" : null);
    if (why !== null) return why;
    return this.#found.get(document)?.stated(document)?.grade === null ? "no_grade" : null;
  }
  /** Whether words read in a document are given for no rule: it may not go, or no text of it does, by which a reader
   *  could hold them to it. */
  isKept = (document: string): boolean => this.#all.has(document) || this.#passages.has(document);
  #holds(norm: string, document: string): boolean {
    const { norms, whole } = this.#state.given;
    const held = normDocuments(norms, whole(), norm as NormId);
    return held.ok && held.value.some((one) => one === document);
  }

  /** Whether a rule could bring a document, or one was asked about, and not only a leg cites it. */
  #isConcerned = (document: string): boolean =>
    this.#could.has(document) || this.#alone.has(document) || this.#asked.has(document);

  /** Holds a document back; whether it wasn't yet. */
  holdAll(document: string, why: WhyNot): boolean {
    if (this.#all.has(document)) return false;
    this.#all.set(document, why);
    return true;
  }
  holdFrom(rule: RuleOf, document: string, why: HeldFrom = "covered"): boolean {
    const key = heldKey(rule, document);
    if (this.#from.has(key)) return false;
    this.#from.set(key, { document, why });
    return true;
  }
  /** Takes in what was asked about that no round reached or judged; whether there was any. */
  takesAsked(): boolean {
    const isMore = this.#isMoreLeftOut;
    this.#isMoreLeftOut = false;
    const lacking = [...this.#asked].filter((one) => !this.#found.has(one) && !this.#all.has(one));
    for (const one of lacking) if (!this.#could.has(one)) this.#alone.add(one);
    return lacking.length > 0 || isMore;
  }

  /** Judges what a composition reached for its rules: `more` where something is held back that wasn't, and `untold` where
   *  nothing can be told of any document. */
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  async judges(making: Making): Promise<"more" | "untold" | "stands"> {
    // Only a member's own session is told of any document, so nothing is held back by what another call is told.
    if (!isSession(making.ctx)) return "untold";
    const { given } = this.#state;
    let isMore = false;
    const brought = making.reach.materials.filter(({ by }) => by.includes("determination"));
    // What a leg cites is judged too, since a rule or a standard may rest on it: what holds nothing back is no more.
    for (const { material, by, behind } of making.reach.materials) {
      const here = making.materials.get(material);
      this.#found.set(material, making);
      const isCited = by.some((one) => one !== "determination");
      const isUnlawful = () =>
        !isCited && [material, ...behind].some((one) => unlawfulOver(given.docket, one as Id<string>) !== null);
      const why = (here === undefined ? "not_told" : cannotCarry(here)) ?? (isUnlawful() ? "deleted_for_cause" : null);
      if (why !== null) isMore = (this.holdAll(material, why) && this.#isConcerned(material)) || isMore;
    }
    // How much of a text goes along is counted over all that does: over what a finding cites, held back or not, and not
    // over what else is held back or judged alone.
    const goes = making.reach.materials.filter(
      ({ material, by }) =>
        by.some((one) => one !== "determination") || !(this.#all.has(material) || this.isAlone(material)),
    );
    const laid = brought.filter(({ material }) => this.#could.has(material) && !this.#all.has(material));
    if (laid.length > 0) {
      const apart = new Making(
        this.#state,
        making.ctx,
        making.asked,
        { ...making.reach, materials: goes },
        making.told,
      );
      const unfree = await UnfreeTexts.of(apart);
      for (const { material } of laid) {
        const one = making.stated(material);
        if (one === null || this.#passages.has(material)) continue;
        if (!making.standards.has(material) && (await unfree.heldTo(one)) === null) continue;
        this.#passages.add(material);
        isMore = true;
      }
    }
    for (const { rule, could } of this.#leftOut.values()) {
      if (could === null) return "untold";
      if (await this.#holdsSold(making, goes, rule, could)) isMore = true;
    }
    return isMore ? "more" : "stands";
  }
  /** Holds back from a rule left out each paper it could bring of which only passages might go, or of which that can't be
   *  told, counted with all that goes and with the others that it could bring; whether there was any. From no other rule:
   *  what is left out holds back nothing that is stated. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  async #holdsSold(
    making: Making,
    goes: Making["reach"]["materials"],
    rule: RuleOf,
    could: ReadonlySet<string>,
  ): Promise<boolean> {
    const its = making.reach.materials.filter(({ material }) => could.has(material) && !this.#all.has(material));
    const isToJudge = ({ material }: (typeof its)[number]) =>
      this.whyNot(material, rule) === null && !this.#holds(rule.norm, material);
    if (!its.some(isToJudge)) return false;
    const together = new Set([...goes, ...its]);
    const materials = making.reach.materials.filter((one) => together.has(one));
    const reach = { ...making.reach, materials };
    const unfree = await UnfreeTexts.of(new Making(this.#state, making.ctx, making.asked, reach, making.told));
    let isMore = false;
    for (const { material } of its.filter(isToJudge)) {
      const one = making.stated(material);
      if (one === null) continue;
      const isSold =
        making.standards.has(material) || (await unfree.heldTo(one)) !== null || unfree.toOpen(one).length > 0;
      if (isSold) isMore = this.holdFrom(rule, material, "not_included") || isMore;
    }
    return isMore;
  }
  /** Whether something asked about that the case doesn't carry can't be read now. Nothing is wanted of it, so it would
   *  pass unjudged. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  restsUnread = (isCarried: (document: string) => boolean): boolean =>
    [...this.#asked].some(
      (one) => !isCarried(one) && !this.#all.has(one) && this.#found.get(one)?.materials.get(one)?.is === "unread",
    );
  /** Holds back what was asked about of an unnamed source that the case doesn't carry: it would rest on somebody and not
   *  say so. Whether there was any. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  holdsUnnamed(isCarried: (document: string) => boolean): boolean {
    const unnamed = [...this.#asked].filter(
      (one) => !isCarried(one) && !this.#all.has(one) && this.#found.get(one)?.stated(one)?.source.withheld === true,
    );
    for (const one of unnamed) this.holdAll(one, "source_unnamed");
    return unnamed.length > 0;
  }

  /** What a prepared case is watched by beside what it carries. */
  pins(making: Making): Pick<Pins, "heldBack" | "judgedAlone" | "givenAlone"> {
    const isReached = new Set<string>(making.reach.materials.map(({ material }) => material));
    const held = [
      ...new Set([...this.#all.keys(), ...[...this.#from.values()].map(({ document }) => document), ...this.#passages]),
    ].filter(this.#isConcerned);
    const judgedAlone = [...this.#went].filter((one) => !this.#all.has(one) && !isReached.has(one)).sort();
    const isGiven = new Set<string>([...making.quoted.values()].map(({ from }) => from.document));
    return {
      heldBack: held.sort().map((document) => ({ document, limited: isLimited(this.#state, document) })),
      judgedAlone,
      givenAlone: judgedAlone.filter((one) => isGiven.has(one) && this.serves(one)),
    };
  }
}

// ---- what a rule is given ----

/** How a case carries what a rule rests on: of what it reaches as it is there, and of what is only judged as the rounds
 *  found it. `gives` is told of each place whose words are given. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function carriedIn(
  making: Making,
  judged: Judgement,
  gives: (at: Quoted) => void = () => undefined,
): C.CarriedInCase {
  const { given } = making.state;
  const reached = new Map<string, boolean>(
    making.reach.materials.map(({ material, by }) => [
      material,
      by.some((one) => one !== "determination") || !judged.isAlone(material),
    ]),
  );
  const isCarried = (document: string): boolean => reached.get(document) === true;
  // Of one that a supporting finding alone cites no copy is wanted (`travelsStated`), but of a photo.
  const isWaitedFor = (document: string): boolean =>
    making.materials.get(document)?.is === "unread" ||
    making.stated(document)?.is === "photo" ||
    making.reach.materials.some(
      ({ material, by, reliedOn }) =>
        material === document && (reliedOn || (by.includes("determination") && !judged.isAlone(document))),
    );
  const wordsOf = (read: Read): Read | "waits" | null => {
    const { document } = read.passage;
    const within = making.materials.has(document) ? making : judged.foundOf(document);
    if (within === undefined) {
      judged.reachesNext(document);
      return read;
    }
    const here = within.materials.get(document);
    if (here?.is === "unread") return "waits";
    const one = within.stated(document);
    return one === null ? null : wordsCarried(within, one, read, isCarried(document));
  };
  return {
    mayGo: (document, rule) => judged.mayGo(document, rule),
    listed: (document) => {
      const one = isCarried(document) ? making.stated(document) : null;
      return one === null
        ? null
        : { sha256: one.stated, copy: one.grade, ...(one.source.withheld && { isUnnamed: true as const }) };
    },
    asCarried: (read) => {
      const its = judged.isKept(read.passage.document) ? null : wordsOf(read);
      if (its !== null && its !== "waits") gives(read.passage);
      return its;
    },
    shows: (one) => isShowing(making, one),
    toldAs: (person) => making.telling.as(person),
    ruleWords: (norm, portion) => {
      const held = normOf(given.norms, given.whole(), norm as NormId);
      if (!held.ok) return null;
      const passages = passagesOf(making, held.value, portion);
      // Each is asked of, also after one was refused.
      const isStated = judged.givesWords(norm, portion);
      const isKept = passages.filter(({ document }) => !judged.mayGo(document, null, isStated)).length > 0;
      if (passages.length === 0 || isKept) return null;
      if (!isFree(making, held.value) && !isReliedOn(making, norm, portion, passages)) return null;
      const all = passages.map((passage) => {
        const text = passageText(given.text, given.whole(), passage.document, passage.extent);
        if (!text.ok || text.value.read !== "whole") return null;
        const parts = text.value.parts.filter(({ says }) => says === "document");
        if (parts.length === 0) return null;
        const words = parts.map((part) => part.text).join("\n");
        const carried = wordsOf({ passage, words, text: "own" });
        // Where nobody is asked for a copy nothing waits for it, and the owners are told that the words aren't given.
        return carried === "waits" && !(isCarried(passage.document) && isWaitedFor(passage.document)) ? null : carried;
      });
      if (all.includes(null)) return null;
      const words: string[] = [];
      for (const one of all) if (one !== null && one !== "waits") words.push(one.words);
      if (words.length < all.length) return "waits";
      const whole = words.join("\n");
      if (whole.length > LIST_MAX.text) return null;
      passages.forEach(gives);
      const heldIn = passages.flatMap(({ document, extent }): Passage<Sha256Hex>[] => {
        const one = isCarried(document) ? making.stated(document) : null;
        return one === null ? [] : [{ document: one.stated, extent }];
      });
      return { words: whole, heldIn };
    },
  };
}
/** Whether a case carries what shows something for its own findings, whatever its rules bring (`CarriedInCase.shows`). */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
function isShowing(making: Making, one: C.RecordEvidence): boolean {
  if ("question" in one) return making.places.has(JSON.stringify(["finding", one.question]));
  if ("calculation" in one)
    return [...making.reach.chains.values()].some(({ findings }) =>
      [...findings.values()].some(({ legs }) =>
        legs.some(({ target }) => target.kind === "calculation" && target.calculation === one.calculation),
      ),
    );
  const { document } = one.piece;
  const isCited = making.reach.materials.some(
    ({ material, by }) => material === document && by.some((its) => its !== "determination"),
  );
  return isCited && making.stated(document) !== null;
}
/** The passages that hold a norm's words, or its portion's; none where they aren't held. */
function passagesOf({ state: { given } }: Making, norm: Norm, portion: string | null): readonly Passage<Id<string>>[] {
  if (portion === null) return norm.passages.map(({ passage }) => passage as Passage<Id<string>>);
  const at = portionOf(given.norms, given.whole(), norm.id, portion as PortionPath);
  return at.ok ? [at.value.passage as Passage<Id<string>>] : [];
}
/** Whether a norm's words are free to publish: a public body's own, unless it is kept from this project; a standard's only
 *  where that is known. */
// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
const isFree = ({ project }: Making, { kind, detail, notPublic }: Norm): boolean =>
  (notPublic === null || notPublic.releaseBy.includes(project)) &&
  (kind !== "standard" || (detail as StandardDetail | null)?.access === "free");
/** Whether a finding of the case relies on that very portion, or on each of these passages, so that the case quotes it. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
function isReliedOn(
  { reach, state: { given }, ctx }: Making,
  norm: string,
  portion: string | null,
  passages: readonly Passage<Id<string>>[],
): boolean {
  const legs = [...reach.chains.values()]
    .flatMap(({ findings }) => [...findings.values()])
    .flatMap((finding) => finding.legs.map(({ target }) => target));
  if (portion !== null && legs.some((one) => one.kind === "standard" && one.norm === norm && one.portion === portion))
    return true;
  const placeOf = (document: string, extent: unknown) => canonicalJson(asJson([document, extent]));
  const cited = new Set(
    legs.flatMap((one) => {
      if (one.kind !== "content") return [];
      const [piece] = contentNamed(given.contents, ctx, [one]);
      return piece == null || piece.place.kind === "document" ? [] : [placeOf(one.document, piece.place)];
    }),
  );
  return passages.every(({ document, extent }) => cited.has(placeOf(document, extent)));
}

/** Words read in a document as they stand in what travels of it (`CarriedInCase.asCarried`). */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
function wordsCarried(making: Making, one: Stated, read: Read, isCarried: boolean): Read | "waits" | null {
  const { travels } = one;
  switch (travels.as) {
    case "waiting":
      return "waits";
    case "cannot":
    case "held":
      return cannotCarry(one) === null ? "waits" : null;
    case "private_list":
      return null;
    case "photo_copy":
      return travels.copy.covered ? null : read;
    case "unchecked":
      // What the case carries is looked through first; of any other nobody is asked to.
      return isCarried || cutByForm(making.state)(read.words) === read.words ? read : null;
    case "covered_copy": {
      const { extent } = read.passage;
      const address = contentAddress(one.stated, extent, null, sha256);
      const carried = asCovered(making, one, { capture: one.stated, extent, chain: null, quoted: read.words, address });
      return carried === "unread" ? "waits" : carried === null ? null : { ...read, words: carried.quoted };
    }
    default:
      return read;
  }
}

// ---- the rounds ----

/** What the composer does for a round: it takes what the case reaches, and states its chain. */
export type Beginning = { readonly making: Making; readonly chain: ChainMade };
type Of = Parameters<C.DeterminationsForCases["settles"]>[1] & { readonly draft: C.CaseAsked["draft"]["draft"] };
/** What every round is asked with. */
export type Asking = {
  readonly state: State;
  readonly ctx: Parameters<typeof reachOf>[1];
  readonly asked: C.CaseAsked;
  readonly prepared: Pins | null;
  readonly reach: Omit<Parameters<typeof reachOf>[2], "rules">;
  readonly of: Of;
  readonly begin: (making: Making) => Promise<ChainMade>;
};
/** What is reached by a case with these documents for its rules, as it may tell each. */
async function reached({ state, ctx, asked, prepared, reach: over }: Asking, these: readonly RuleEvidence[]) {
  const reach = await reachOf(state.given.evidencing, ctx, { ...over, rules: { these } });
  const told = await materialOf(state.given.evidencing, ctx, reach, null);
  return new Making(state, ctx, asked, reach, told, prepared);
}
/** What the rules of a case could bring, for all of them to be judged; `null` where it can't be told. */
export const couldBring = ({ state, ctx, asked, of }: Asking): readonly RuleEvidence[] | null =>
  orElse(() => state.determinations?.couldBring(state.given.whole(), asked.draft.project, of, ctx) ?? null, null);
/** What a case is composed on from where nothing can be told of its rules: nothing is brought, and the part is unread. */
// canon:8ghvb1 — Undetermined is a first-class answer
export async function unsettled(asking: Asking): Promise<Beginning> {
  const making = await reached(asking, []);
  const chain = await asking.begin(making);
  making.unread("determinations");
  return { making, chain };
}

const alike = (one: readonly RuleEvidence[], other: readonly RuleEvidence[]): boolean => {
  const said = (all: readonly RuleEvidence[]) =>
    all.map(({ document, findings, rows }) => canonicalJson(asJson([document, [...findings].sort(), rows]))).sort();
  return JSON.stringify(said(one)) === JSON.stringify(said(other));
};
/** Asks what each rule needs of what a composition reached: the documents it brings; `more` where something is held back
 *  or was asked about that no round reached; `null` where it can't be told. */
function needs({ state, ctx, asked, of }: Asking, { making, chain }: Beginning, judged: Judgement) {
  const answer = orElse(
    () => state.determinations?.settles(asked.draft.project, of, chain.states, carriedIn(making, judged), ctx) ?? null,
    null,
  );
  if (answer === null) return null;
  let isMore = false;
  for (const { document, isUnnamed, ...rule } of answer.holdBack)
    isMore = judged.holdFrom(rule, document, isUnnamed === true ? "source_unnamed" : "covered") || isMore;
  isMore = judged.takesAsked() || isMore;
  return isMore ? "more" : answer.brings;
}

/** The rounds, from what was found before: what the case is composed on from; `null` where something can't be told; or
 *  `moved` where the case, reaching what was settled alone, comes to something else. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export async function settled(asking: Asking, judged: Judgement): Promise<Beginning | "moved" | null> {
  const begins = async (these: readonly RuleEvidence[]) => {
    const making = await reached(asking, these);
    making.judged = judged;
    judged.begins();
    const chain = await asking.begin(making);
    return { making, chain, found: await judged.judges(making) };
  };
  for (;;) {
    const these = judged.reaches();
    const round = await begins(these);
    if (round.found === "untold") return null;
    const brings = needs(asking, round, judged);
    if (brings === null) return null;
    if (round.found === "more" || brings === "more") continue;
    const isCited = new Set<string>(
      round.making.reach.materials.flatMap(({ material, by }) =>
        by.some((one) => one !== "determination") ? [material] : [],
      ),
    );
    // What the rules could bring was told as the rounds began.
    if (!brings.every(({ document }) => judged.couldBring(document))) return "moved";
    const isBrought = new Set<string>(brings.map(({ document }) => document));
    const isCarried = (one: string) => isBrought.has(one) || isCited.has(one);
    if (judged.holdsUnnamed(isCarried)) continue;
    if (judged.restsUnread(isCarried)) return null;
    if (alike(these, brings)) return { making: broughtIn(round.making, brings), chain: round.chain };
    const last = await begins(brings);
    if (last.found === "untold") return null;
    const again = needs(asking, last, judged);
    if (again === null) return null;
    if (last.found === "more" || again === "more" || judged.holdsUnnamed(isCarried)) continue;
    if (judged.restsUnread(isCarried)) return null;
    return alike(again, brings) ? { making: broughtIn(last.making, brings), chain: last.chain } : "moved";
  }
}
/** Notes which rows of a register's file the rules read, so that they travel beside those that legs cite. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
function broughtIn(making: Making, brings: readonly RuleEvidence[]): Making {
  for (const { rows } of brings.filter((one) => one.rows.length > 0))
    for (const piece of contentNamed(making.state.given.contents, making.ctx, rows)) {
      if (piece == null) continue;
      const cited = making.cited.get(piece.document) ?? new Map();
      making.cited.set(piece.document, cited.set(piece.address, { address: piece.address, place: piece.place }));
    }
  return making;
}

/** Whether a case as it was composed holds something more back: a covered document whose copy gives other places than an
 *  answer does, from that rule; or something asked about only as the rules were stated. Then the rounds go on. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export function holdsMore(making: Making, document: CaseDocument, judged: Judgement): boolean {
  const isCarried = new Set<string>(making.reach.materials.map(({ material }) => material));
  let isMore = judged.holdsUnnamed((one) => isCarried.has(one));
  isMore = judged.takesAsked() || isMore;
  const { given } = making.state;
  const covered = making.reach.materials.flatMap(({ material, by }) => {
    const one = by.includes("determination") ? making.stated(material) : null;
    return one?.travels.as === "covered_copy" ? [{ one, digest: one.travels.copy.digest }] : [];
  });
  if (covered.length === 0 || !document.determinations.some(({ rules }) => rules?.some((rule) => !("none" in rule))))
    return isMore;
  const parts = statedParts(document);
  for (const { one, digest } of covered) {
    const text = coveredText(given.renditions, making.ctx, one.material, digest);
    if (!text.ok) continue;
    const { faults } = checkAnswerWords(document, parts, one.stated, writeExtractedText(text.value.units));
    for (const { determination, rule } of faults) {
      const its = determination === null ? undefined : document.determinations[determination];
      const at = rule === null ? undefined : its?.rules?.[rule];
      if (its === undefined || at === undefined) continue;
      const { norm, portion } = at;
      isMore = judged.holdFrom({ determination: its.determination, norm, portion }, one.material) || isMore;
    }
  }
  return isMore;
}
