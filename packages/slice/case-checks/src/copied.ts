// What a review copy asks once it stands: whether all it was drawn from may still be shown, whether a member sees what
// a draft's cite names, and whether a reader outside the team may be told of it. Each waits for nothing, and what it
// can't tell may not be shown.

import { ADDRESS_LEFT_OUT, contactCutter, detailFinder, PHONE_LEFT_OUT } from "@civicsmith/found-jurisdictions";
import { useOf } from "@civicsmith/intake-file-safety";
import { restsOf, withdrawalsWaiting } from "@civicsmith/intake-sources";
import type { Id, Instant, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import { lensFor } from "@civicsmith/slice-bias";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CaseDetermination, CaseOutcome, Cite } from "@civicsmith/slice-case-document";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import { connectionBehind, type DraftHere } from "@civicsmith/slice-case-evidence";
import { observationsNamed } from "@civicsmith/slice-content";
import { tensionsOn } from "@civicsmith/slice-contradiction";
import { workNamed } from "@civicsmith/slice-import";
import { questionOf } from "@civicsmith/slice-inquiry";
import { type LookId, readLook } from "@civicsmith/slice-looks";
import { stancesTaken } from "@civicsmith/slice-project-stances";
import { editionsOfFinding } from "@civicsmith/slice-publication";
import type { BasisHeld } from "@civicsmith/slice-question-reading";
import type { Composed, CopyEvidence, WayWent } from "@civicsmith/slice-review-copies";
import { factOf } from "@civicsmith/substrate-money";
import { normDocuments, normOf } from "@civicsmith/substrate-norms";
import { eventDocuments, eventListed, limitedTo } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { determinationCut, outcomeCut } from "./cut-rules.ts";
import { type EntryOf, readOn } from "./feeds.ts";
import { outReached, saidHeld } from "./left-out.ts";
import { namedOnly } from "./legs.ts";
import type { EventHere, Making, QuotedAs } from "./making.ts";
import { goneSince } from "./moved.ts";
import { calculationGraded, calculationIn } from "./once.ts";
import { pinsOf } from "./pins.ts";
import { readsAs } from "./quoted.ts";
import {
  basesOf,
  eventLost,
  givenBySlots,
  isLimited,
  isObservation,
  knowsEvent,
  ownSightOfRules,
  seesMaterial,
  slotSees,
} from "./seen.ts";
import type { State } from "./state.ts";
import { namesAny } from "./stated.ts";
import { stillOf } from "./still.ts";
import { tellsUnfree, textsMark, unfreeAmong } from "./unfree.ts";
import { asJson, isObject } from "./values.ts";
import { wayOf } from "./went.ts";

type Is = (cite: DraftCite) => boolean;
/** Each answer by itself: one that throws can't be told, and is no. */
// canon:8ghvb1 — Undetermined is a first-class answer
const eachOf = (cites: readonly DraftCite[], is: Is): readonly boolean[] =>
  cites.map((cite) => {
    try {
      return is(cite);
    } catch {
      return false;
    }
  });

// ---- what a copy rests on ----

type Rests = {
  readonly on: DraftHere;
  readonly pins: C.CasePins;
  readonly evidencePins: C.CaseKept["evidencePins"];
  readonly opens: C.CaseKept["opens"];
  readonly at: Instant;
  readonly quoted: readonly QuotedAs[];
  /** The documents it states, or gives a search's or a rule's words of, that were held to no passages as it was composed. */
  readonly free: readonly string[];
};
/** What a copy rests on, as `stands` is given it back: no words, and of each quoted only the mark of how it read. No
 *  team's copy brings it: what is put back is drawn anew. */
export function restsMade(state: State, composed: C.CaseComposed, making: Making): JsonValue {
  const { project, draft, stands } = composed.asked.draft;
  const stated = new Set(
    making.reach.materials.flatMap(({ material }) => (isObservation(material) ? [] : [String(material)])),
  );
  const told = [...new Set([...stated, ...making.lookedIn])];
  const unfree = unfreeAmong(state, told, composed.asked.draft);
  const pins = pinsOf(composed.pins);
  // How its documents are held to such texts may have moved while it was judged, or can't be told: then none is passed over.
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const isMoved = pins === null || pins.texts === null || textsMark(state, pins) !== pins.texts;
  // One that it doesn't state was free by itself as its words were given.
  const isFree = (one: string): boolean =>
    isMoved || !unfree.has(one) || (!stated.has(one) && tellsUnfree(state, one as Id<string>));
  const rests: Rests = {
    on: { project, draft, stands },
    pins: composed.pins,
    evidencePins: composed.evidencePins,
    opens: composed.asked.opens,
    at: composed.asked.at,
    quoted: [...making.quoted.values()],
    free: told.filter(isFree),
  };
  return asJson(rests);
}
/** Whether a document or an observation is open to every member, or to projects of which this is one. */
export function isOpenIn({ given }: State, project: string, id: Id<string>): boolean {
  if (!isObservation(id)) return limitedTo(given.time, id).every((to) => to.includes(project as Id<string>));
  const [one] = observationsNamed(given.contents, given.whole(), [id]);
  return one != null && (one.keptTo === null || one.keptTo === project);
}
function isQuestionOpen({ given }: State, project: string, question: string): boolean {
  const read = questionOf(given.inquiries, given.whole(), question);
  if (!read.ok) return false;
  const { limitedTo: to } = read.value;
  return to === null || to.includes(project as Id<string>);
}

/** Whether all that a copy was drawn from is held and may still be shown so, to a reader outside too. A document whose source may be
 *  told otherwise since counts as one that may not, since only a member's session can be told how. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function standsStill(state: State, rests: JsonValue): boolean {
  if (!isObject(rests) || !Array.isArray(rests.quoted) || !Array.isArray(rests.free)) return false;
  const { on, pins: kept, evidencePins, opens, at, quoted, free } = rests as unknown as Rests;
  const pins = pinsOf(kept);
  if (pins === null) return false;
  const { project } = on;
  const isOpen =
    pins.materials.every(({ material }) => isOpenIn(state, project, material as Id<string>)) &&
    pins.findings.every(({ question }) => isQuestionOpen(state, project, question));
  if (!isOpen || !quoted.every(({ from, stood }) => stood !== null && readsAs(state, project, from) === stood))
    return false;
  // One found since to hold a text not known to be free travels as its passages alone, and no search gives its words.
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  if (unfreeAmong(state, free, on).size > 0) return false;
  if (goneSince(state, { draft: on, pins, evidencePins, opens, at }) !== false) return false;
  // An outcome may rest on one that was only judged, which went as no member had limited it.
  if ([...pins.judgedAlone, ...pins.out].some((one) => isLimited(state, one))) return false;
  if (!saidHeld(state, project, pins)) return false;
  // What the slots gave may be told of no more, with all that it rests on. What this case states itself is judged below.
  const reached = new Set(pins.materials.flatMap(({ material, behind }) => [material, ...behind]));
  // A document that was only judged may be named beside a number of an act, so what is told of its source counts too.
  const out = outReached(state, { out: [...pins.out, ...pins.judgedAlone] });
  let isTold = false;
  readOn(state, "sources", project, pins.heads.feeds.sources, ({ document }: EntryOf<"sources">) => {
    isTold ||= reached.has(document) || out.has(document);
  });
  // Nothing of the copy tells of what was held back from its rules, though what counts for a rule names it; but one held
  // back from one rule may be what another rests on.
  const isRestedOn = (one: string): boolean => reached.has(one) || pins.judgedAlone.includes(one);
  const passed = new Set(pins.heldBack.flatMap(({ document }) => (isRestedOn(document) ? [] : [document])));
  const rules = [...pins.rules, ...pins.named];
  if (isTold || !mayShowCited(state, project, givenBySlots(pins), { reached, passed, rules }).every(Boolean))
    return false;
  const { lapsed, untold } = stillOf(state, null, on, evidencePins);
  return lapsed.length === 0 && !untold;
}
/** How what a copy was drawn from went, `null` where that can't be told. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function copyWent(state: State, rests: JsonValue): WayWent | null {
  if (!isObject(rests)) return null;
  const { on, pins, evidencePins, opens, at } = rests as unknown as Rests;
  return wayOf(state, { draft: on, pins, evidencePins, opens, at });
}

// ---- what of a person nobody looked for ----

type Cut = (text: string) => string;
/** A number with no shape of a telephone's: seven digits or more, together or parted by blanks alone. In a table only the
 *  heading of its column may tell what it is, and a quotation brings none. */
const BARE = /\p{Nd}(?:\p{Zs}*\p{Nd}){6,}/gu;
const LEFT_OUT = {
  phone: PHONE_LEFT_OUT,
  street_address: ADDRESS_LEFT_OUT,
  email: "[email address left out]",
} as const;
/** Leaves out of words whatever has the form of a telephone number, a street address or an e-mail address, and every bare
 *  number that may be a telephone's. */
export function cutByForm({ given }: State): Cut {
  const { view } = given.jurisdiction();
  const [cutter, find] = [contactCutter(view), detailFinder(view)];
  // From the last to the first, so that what is cut moves none that is still to be.
  const withoutDetails = (text: string): string =>
    find(text).reduceRight((left, { is, from, to }) => left.slice(0, from) + LEFT_OUT[is] + left.slice(to), text);
  return (text) => cutter.cut(withoutDetails(text)).replace(BARE, PHONE_LEFT_OUT);
}
/** What stands in a copy for the words of a document of which none may be given. By how it begins `ui/case` tells that a
 *  rule's words are cut (`src/case-open.ts`). */
const NOTHING_GIVEN = "[not shown: this document may list private persons, and isn't known to have been public]";
/** The evidence of a copy, with nothing given from a list of private persons that wasn't public, nor from a document that
 *  wasn't public and that no member looked through yet, since it may be one: a leg names it whole, what was read there
 *  for a rule is left out, and no calculation is given where one names it, nor a timeline where one gives the day of an
 *  event, its kind, how it stands or whom it concerns, of one left out of it too, nor then any such event. Of a duty that
 *  rests on one, or whose end one shows, it isn't said that its law ended, but only that something was left out. Of the
 *  words of a member that may repeat it, every telephone number, street address and e-mail address is left out, and every bare number that may be a telephone's.
 *  They are cut too where that can't be told: while
 *  the part of the copy that shows them is unread, and where what shows them is something that the case doesn't carry,
 *  since nobody is ever asked to look through that. A case waits for that look, and a copy may be read before it. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function coveredByForm(making: Making, evidence: CopyEvidence): Composed["evidence"] {
  const unlooked = new Set(
    making.reach.materials.flatMap(({ material }): string[] => {
      const one = making.stated(material);
      return one?.travels.as === "unchecked" || one?.travels.as === "private_list" ? [String(one.stated)] : [];
    }),
  );
  const cut = cutByForm(making.state);
  const { facts } = evidence;
  const isUnlooked = (text: string): boolean => unlooked.has(text);
  const names = (value: unknown): boolean => namesAny(value, isUnlooked);
  const calculated = new Set(
    facts.calculations?.flatMap((one) => (names(one.inputs) ? [String(one.calculation)] : [])) ?? [],
  );
  const isCalculated = (id: string): boolean =>
    facts.calculations === null ? id.startsWith("CALC-") : calculated.has(id);
  // The legs that rest on such a document, each by its finding: one they name, or what a calculation was given.
  const from = new Map<string, ReadonlySet<number>>();
  for (const { key, legs } of facts.chain ?? []) {
    const at = legs.flatMap((leg, place) => (names(leg) || namesAny(leg, isCalculated) ? [place] : []));
    from.set(key, new Set(at));
  }
  const isOfUnlooked = (key: string): boolean => (from.get(key)?.size ?? 0) > 0;
  /** Whether such a document gives the day of an event, its kind, how it stands or whom it concerns; and the events that
   *  the timeline tells, in its order. */
  const isEventOf = (one: EventHere | undefined): boolean => one?.saidBy.some((said) => isUnlooked(said)) !== false;
  const staying = making.events.filter(({ isOut }) => !isOut);
  const shows = (by: Cite | { readonly notCarried: true }): boolean => {
    if ("notCarried" in by) return true;
    if (unlooked.size === 0) return false;
    // While the chain is unread nothing tells what a finding rests on.
    if (by.to === "leg") return facts.chain === null || from.get(by.finding)?.has(by.leg) === true;
    if (by.to === "finding") return facts.chain === null || isOfUnlooked(by.finding);
    if (by.to === "calculation") return isCalculated(by.calculation);
    if (by.to === "timeline") return by.lane === "they_did" && (facts.timeline === null || isEventOf(staying[by.item]));
    return by.to === "material" && isUnlooked(by.material);
  };
  /** Whether a side that `shows` says is of such a document gives what stands there, or what was worked out from it, and
   *  not a member's own words on it. */
  const isOfIt = (by: Cite | { readonly notCarried: true }): boolean => !("notCarried" in by) && by.to !== "finding";
  const chain =
    facts.chain?.map((finding) => ({
      ...finding,
      claim: isOfUnlooked(finding.key) ? cut(finding.claim) : finding.claim,
      legs: finding.legs.map((leg) => legCut(leg, unlooked)),
    })) ?? null;
  const contradictions =
    facts.contradictions?.map((one) => ({
      ...one,
      sides: one.sides.map((side) => {
        if (!("says" in side) || !shows(side.at as Cite)) return side;
        // Beside no amount nothing is said of whether its passage has it, or the figure beneath it, nor whether the record gives
        // any words of it.
        const { notInText: _, beneathNotInText: _beneath, noWords: _none, ...its } = side;
        return isOfIt(side.at as Cite) ? { ...its, says: NOTHING_GIVEN } : { ...side, says: cut(String(side.says)) };
      }),
    })) ?? null;
  const cutting = { isUnlooked, names, shows, none: () => NOTHING_GIVEN, cut };
  const kept = new Set<string>(
    making.reach.materials.flatMap(({ material }) => {
      const one = making.stated(material);
      return one !== null && unlooked.has(String(one.stated)) ? [String(material)] : [];
    }),
  );
  /** Whether what tells of the act of a determination, its rules apart, was read in such a document, a number of what it
   *  concerned or the day of the larger event among it, or can't be told. */
  const isActOf = ({ determination }: CaseDetermination): boolean => {
    if (kept.size === 0) return false;
    if ([...(making.actsFrom.get(determination) ?? [])].some((document) => kept.has(document))) return true;
    const [rests] = making.state.determinations?.restsOn(making.project, [{ determination }], []) ?? [];
    return rests == null || rests.some((on) => "document" in on && kept.has(String(on.document)));
  };
  const determinations =
    facts.determinations?.map((each) => {
      const one = each as unknown as CaseDetermination;
      return determinationCut(cutting, one, isActOf(one));
    }) ?? null;
  const outcomes = facts.outcomes?.map((one) => outcomeCut(cutting, one as unknown as CaseOutcome)) ?? null;
  const calculations = calculated.size > 0 ? null : facts.calculations;
  // Nor where one gives only something else of an event than its day, or an event that was left out: the timeline names
  // none of these, and the copy says that it isn't there.
  const timeline = making.events.some(isEventOf) ? null : facts.timeline;
  const undrawn = [
    ...(calculated.size > 0 ? (["calculations"] as const) : []),
    ...(timeline === null && facts.timeline !== null ? (["timeline"] as const) : []),
  ];
  const { leftOut: was, ...rest } = facts;
  const leftOut = leftOutCut(was ?? null, { was: facts.chain, is: chain, isTimed: timeline !== null });
  const all = {
    ...{ ...rest, chain, contradictions, determinations, outcomes, calculations, timeline },
    ...(leftOut === null ? {} : { leftOut }),
  };
  return { ...evidence, undrawn: [...evidence.undrawn, ...undrawn], facts: all as unknown as CopyEvidence["facts"] };
}
type Chain = CopyEvidence["facts"]["chain"];
type LeftOut = NonNullable<CopyEvidence["facts"]["leftOut"]>;
/** What a copy says was left out: of a duty of which it says no more that its law ended, only that something was; and the
 *  events left out of the timeline only beside that. `null` for nothing. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function leftOutCut(
  leftOut: LeftOut | null,
  { was, is, isTimed }: { readonly was: Chain; readonly is: Chain; readonly isTimed: boolean },
): LeftOut | null {
  const endedIn = (chain: Chain): ReadonlySet<string> =>
    new Set(
      chain?.flatMap(({ key, legs }) =>
        legs.flatMap((leg, at) =>
          "occurrence" in leg && leg.occurrence.ended !== undefined ? [JSON.stringify([key, at])] : [],
        ),
      ),
    );
  const [before, after] = [endedIn(was), endedIn(is)];
  const isCut = before.size > after.size;
  if (leftOut === null && !isCut) return null;
  const { others, othersAside, ...named } = leftOut ?? { ...NOTHING_NAMED, others: false, othersAside: false };
  const ends = named.ends.filter(({ finding, leg }) => after.has(JSON.stringify([finding, leg])));
  const all = { ...named, ends, events: isTimed ? named.events : [], others: others || isCut, othersAside };
  const isNothing = [all.rules, all.evidence, all.suggestions, all.events, all.ends].every((one) => one.length === 0);
  return isNothing && !all.others && !othersAside ? null : all;
}
const NOTHING_NAMED = { rules: [], evidence: [], suggestions: [], events: [], ends: [] } as const;
type Leg = NonNullable<Chain>[number]["legs"][number];
function legCut(leg: Leg, unlooked: ReadonlySet<string>): Leg {
  if ("standard" in leg) {
    const { text, heldIn } = leg.standard;
    const isCut = text !== null && heldIn.some((document) => unlooked.has(String(document)));
    return isCut ? { ...leg, standard: { ...leg.standard, text: NOTHING_GIVEN } } : leg;
  }
  // Whom and what these name was read there.
  if ("occurrence" in leg) {
    const { ended, excused, ...occurrence } = leg.occurrence;
    const { owedTo, heldIn, forbidden } = occurrence;
    const isIn = (documents: readonly unknown[] = []) => documents.some((document) => unlooked.has(String(document)));
    // That it was excused names nobody, and without it the copy would say that it was owed, or forbidden, all the same.
    const spared = excused && { excused: { ...excused, exception: excused.exception && NOTHING_GIVEN } };
    if (!isIn(heldIn)) {
      const its = isIn(excused?.shownIn) ? spared : excused && { excused };
      return { ...leg, occurrence: { ...occurrence, ...(ended && !isIn(ended.shownIn) && { ended }), ...its } };
    }
    const none = { duty: NOTHING_GIVEN, owedBy: NOTHING_GIVEN, owedTo: owedTo === null ? null : NOTHING_GIVEN };
    // That it is a prohibition names nobody, and without it the copy would say that somebody owes it.
    return {
      ...leg,
      occurrence: { ...none, due: null, heldIn, ...(forbidden && { forbidden: { setOff: NOTHING_GIVEN } }), ...spared },
    };
  }
  if ("connection" in leg) {
    const { heldIn } = leg.connection;
    if (!heldIn.some((document) => unlooked.has(String(document)))) return leg;
    const asserted = { by: NOTHING_GIVEN, says: NOTHING_GIVEN };
    const none = { from: NOTHING_GIVEN, to: NOTHING_GIVEN, relationship: NOTHING_GIVEN, asserted };
    return { ...leg, connection: { ...none, heldIn } };
  }
  if (!("passages" in leg)) return leg;
  const kept = leg.passages.find(({ capture }) => unlooked.has(String(capture)));
  return kept === undefined
    ? leg
    : {
        ...leg,
        ...namedOnly(leg as unknown as Parameters<typeof namedOnly>[0], { stated: String(kept.capture) as Sha256Hex }),
      };
}

// ---- what a cite names ----

type Told = EntryOf<"conflicts">;
/** Both sides of each conflict that these cites name, and what an amount in them was read from, as the feed last told
 *  them. The feed is read once for all, and only where one is asked for. */
function conflictsOf(state: State, cites: readonly DraftCite[]): (id: string) => Told | null {
  let told: Map<string, Told> | null = null;
  return (id) => {
    if (told === null) {
      const named = new Set<string>(cites.flatMap((cite) => (cite.to === "contradiction" ? [cite.contradiction] : [])));
      const found = new Map<string, Told>();
      readOn(state, "conflicts", "" as Id<string>, null, (entry) => {
        if (named.has(entry.candidate)) found.set(entry.candidate, entry);
      });
      told = found;
    }
    return told.get(id) ?? null;
  };
}
const inLens = (
  { given }: State,
  ctx: CallContext,
  project: string,
  statement: { set: unknown; statement: unknown },
) => {
  const lens = lensFor(given.bias, ctx, project as Id<string>);
  if (lens.inForce === null) return null;
  return lens.inForce && lens.statements.some(({ set, id }) => set === statement.set && id === statement.statement);
};
/** Whether a member may see what each cite of a draft names. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seesCited = (state: State, ctx: CallContext, project: Id<string>, cites: readonly DraftCite[]) => {
  const isSeen = sightOf(state, ctx, project, cites);
  return eachOf(cites, (cite) => isSeen(cite) === true);
};
/** Whether nobody at all may see what each cite names any more: not even whoever may see the whole record does. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const goneCited = (state: State, project: Id<string>, cites: readonly DraftCite[]) => {
  const isSeen = sightOf(state, state.given.whole(), project, cites);
  return eachOf(cites, (cite) => isSeen(cite) === false);
};
/** Whether a call sees what a cite names, asked of one of these after another; `null` where that can't be told. */
function sightOf(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  cites: readonly DraftCite[],
): (cite: DraftCite) => boolean | null {
  const conflictOf = conflictsOf(state, cites);
  return (cite) => {
    const { given } = state;
    switch (cite.to) {
      case "finding":
        return questionOf(given.inquiries, ctx, cite.question).ok;
      case "leg": {
        if (!questionOf(given.inquiries, ctx, cite.question).ok) return false;
        const bases = basesOf(state, ctx, cite.question);
        return bases?.some(({ legs }) => legs.some(({ leg, seen }) => leg === cite.leg && seen)) ?? null;
      }
      case "material":
        return seesMaterial(state, ctx, cite.document);
      case "calculation":
        return toldBy(calculationIn(state, { of: ctx }, cite.calculation), "calculation_unknown");
      case "timeline":
        // Of an event joined to another, whoever knew it by this id before that is told, unless every paper of it that they saw had gone by then.
        return eventListed(given.time, ctx, cite.occurrence) !== null && knowsEvent(state, ctx, cite.occurrence);
      case "look":
        return toldBy(readLook(given.looks, ctx, cite.look as LookId), "look_unknown");
      case "lens":
        return inLens(state, ctx, project, cite.statement);
      case "contradiction": {
        // Whoever is told of a conflict beside a side of it, one whose other side they may not see among them, may cite it.
        const one = conflictOf(cite.contradiction);
        const told = one === null ? [] : tensionsOn(given.contradictions, ctx, [one.a, one.b]);
        return told.some(({ marks }) => marks.some(({ candidate }) => candidate === cite.contradiction));
      }
      case "action":
      case "determination":
      case "outcome":
        // While nothing fills the slot, nobody can tell.
        return (cite.to === "action" ? state.outwardActs : state.determinations) === null
          ? null
          : slotSees(state, ctx, project, cite);
      case "level":
      case "exclusion":
      case "previous_edition":
        return true;
    }
  };
}
/** Whether a read gave what was asked for: `false` where it knows of none, and `null` where it refused for another
 *  reason. */
const toldBy = (read: { readonly ok: boolean; readonly code?: string }, unknown: string): boolean | null =>
  read.ok ? true : read.code === unknown ? false : null;

/** Whether what each cite names, with all it rests on, may be told to a reader outside the team now. Of a
 *  copy asked about (`stated`), a document `reached` is one that it states or has behind what it states, with its source
 *  as the public may be shown them: whether that source may be named is no question then; and one `passed` was held back
 *  from its rules, so that it says nothing of it; and `rules` are those that it states or names, since the papers of any
 *  other are nothing to it. It is `null` where a sentence is asked about, which
 *  may repeat words of a determination that were removed; a copy states none of them, or is told of it otherwise. */
// canon:fef1ad — The outside reviewer
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export function mayShowCited(
  state: State,
  project: Id<string>,
  cites: readonly DraftCite[],
  stated: {
    readonly reached: ReadonlySet<string>;
    readonly passed: ReadonlySet<string>;
    readonly rules: readonly RuleOf[];
  } | null = null,
): readonly boolean[] {
  const { given } = state;
  const conflictOf = conflictsOf(state, cites);
  const whole = given.whole();
  const taken = stancesTaken(given.stances, whole, project);
  const stands = new Map<string, string>(taken.ok ? taken.value : []);

  /** One held and in use, open to this project, of no source who withdrew. Of one that a person gave and whose source
   *  may not be named, only a member's session can be told whether they withdrew. */
  const isDocumentOpen = (id: string): boolean => {
    const document = id as Id<string>;
    if (stated?.passed.has(document)) return true;
    if (!isOpenIn(state, project, document)) return false;
    if (stated?.reached.has(document)) return true;
    if (isObservation(document)) return observationsNamed(given.contents, whole, [document])[0]?.withdrawn === null;
    const use = useOf(given.safety, whole, document, null);
    const rests = restsOf(given.sources, whole, document, "public");
    return (
      use.ok &&
      use.value.use === "released" &&
      rests.ok &&
      (rests.value === "no_source" || rests.value === "named") &&
      withdrawalsWaiting(given.sources, [document]).length === 0
    );
  };
  /** What can't be told whole, or is held in no document, may not be shown. */
  const areOpen = (documents: readonly string[] | null) => documents !== null && documents.every(isDocumentOpen);
  const isCalculationOpen = (id: string): boolean => {
    const graded = calculationGraded(state, { wholeWithin: null }, id);
    if (graded === null) return false;
    return graded.rests.every((one) => (one.whole || one.why === "word_alone") && areOpen(one.documents));
  };
  const isNormOpen = (id: string): boolean => {
    const norm = id as Parameters<typeof normOf>[2];
    const [read, documents] = [normOf(given.norms, whole, norm), normDocuments(given.norms, whole, norm)];
    return read.ok && read.value.notPublic === null && documents.ok && areOpen(documents.value);
  };
  const isLegOpen = (target: LegTarget, beneath: ReadonlySet<string>): boolean => {
    switch (target.kind) {
      case "content":
        return isDocumentOpen(target.document);
      case "inquiry":
        return isQuestionShown(target.inquiry, beneath);
      case "calculation":
        return isCalculationOpen(target.calculation);
      case "standard":
        return isNormOpen(target.norm);
      case "published_case":
        return editionsOfFinding(given.publication, target.finding, null, null, 1).items.length > 0;
      case "imported_finding":
        return workNamed(given.importing, target as Parameters<typeof workNamed>[1]) !== null;
      case "derived_connection": {
        const read = connectionBehind(given.evidencing, whole, project, target);
        if (!read.ok || read.value.documents.length === 0) return false;
        // What stands on somebody's word alone is shown to nobody outside as what a document holds.
        const isHeld = read.value.is === "named_alike" || read.value.undocumented.length === 0;
        return isHeld && areOpen(read.value.documents);
      }
      // The event that set an occurrence running must be waited for.
      case "occurrence":
        return false;
    }
  };
  /** The accounts a finding is shown by: the version this project stands on, none where that was removed; or, where it
   *  stands on none, all. */
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  const accountsOf = (question: string): readonly BasisHeld[] => {
    const all = basesOf(state, whole, question) ?? [];
    const own = stands.get(question);
    return own === undefined ? all : all.filter(({ version }) => version === own);
  };
  const isQuestionShown = (question: string, beneath: ReadonlySet<string> = new Set()): boolean => {
    if (beneath.has(question)) return true;
    const accounts = accountsOf(question);
    const within = new Set([...beneath, question]);
    return (
      isQuestionOpen(state, project, question) &&
      accounts.length > 0 &&
      accounts.every(({ legs }) => legs.every(({ target }) => isLegOpen(target, within)))
    );
  };
  const isSideShown = (side: EntryOf<"conflicts">["a"], readFrom: readonly string[]): boolean => {
    if ("claim" in side) return isQuestionShown(side.claim.question);
    if ("conclusion" in side) return side.conclusion.project === project && isQuestionShown(side.conclusion.question);
    if ("passage" in side) return isDocumentOpen(side.passage.document);
    if ("rule" in side) return isNormOpen(side.rule.norm);
    return factOf(given.money, whole, side.amount).ok && readFrom.length > 0 && areOpen(readFrom);
  };

  type Determined = Parameters<C.DeterminationsForCases["restsOn"]>[1][number];
  const isDeterminedShown = (one: Determined): boolean => {
    const [rests] = state.determinations?.restsOn(project, [one], stated?.rules ?? null) ?? [];
    if (rests === undefined || rests === null) return false;
    return rests.every((on) => {
      if ("removed" in on) return stated !== null;
      return "document" in on ? isDocumentOpen(on.document) : isLegOpen(on, new Set());
    });
  };

  return eachOf(cites, (cite) => {
    switch (cite.to) {
      case "finding":
        return isQuestionShown(cite.question);
      case "leg": {
        const legs = accountsOf(cite.question).flatMap((one) => one.legs.filter(({ leg }) => leg === cite.leg));
        const beneath = new Set<string>([cite.question]);
        return (
          isQuestionOpen(state, project, cite.question) &&
          legs.length > 0 &&
          legs.every(({ target }) => isLegOpen(target, beneath))
        );
      }
      case "material":
        return isDocumentOpen(cite.document);
      case "calculation":
        return isCalculationOpen(cite.calculation);
      case "timeline": {
        // As for a leg: a paper on the event that not all the project may see is none that the case tells it by. Nor are
        // those of another that it was joined to, where none of its own was left by then.
        const [documents] = [ownSightOfRules(state, project), whole].flatMap((sight) => {
          const read = eventDocuments(given.time, sight, cite.occurrence);
          const isIts = read.ok && read.value.length > 0 && !eventLost(state, sight, cite.occurrence);
          return isIts ? [read.value] : [];
        });
        return documents !== undefined && areOpen(documents);
      }
      case "look": {
        const read = readLook(given.looks, whole, cite.look as LookId);
        if (!read.ok || read.value.purged.length > 0) return false;
        const { subject } = read.value;
        if (subject.kind === "passage") return isDocumentOpen(subject.passage.document);
        // Whether a finding rests on a passage that says the same isn't told here.
        // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
        if (subject.kind === "reference")
          return isDocumentOpen(subject.document) && !tellsUnfree(state, subject.document);
        // Of what only a digest names, no document is told here.
        return subject.kind === "address" || subject.kind === "described" || subject.kind === "lead";
      }
      case "lens":
        return inLens(state, whole, project, cite.statement) === true;
      case "contradiction": {
        const one = conflictOf(cite.contradiction);
        return one !== null && isSideShown(one.a, one.readFrom.a) && isSideShown(one.b, one.readFrom.b);
      }
      case "action":
        return state.outwardActs?.sees(null, project, [cite.action])[0] === true;
      case "determination":
      case "outcome":
        return isDeterminedShown(cite);
      case "level":
        return true;
      case "exclusion":
      case "previous_edition":
        return false;
    }
  });
}
