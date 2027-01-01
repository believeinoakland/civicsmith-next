// One function for each check that needs the record, and for what the published record would refuse. A case composed
// just now says what the record holds, so of it a check finds what no composing can put right; one prepared before is
// held against what the record gives now (`Composition`). None waits: what waits is asked before (`judge.ts`).
import { canonicalJson, compareInstants, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { CommentId } from "@civicsmith/slice-case-drafts";
import type { evidenceStill } from "@civicsmith/slice-case-evidence";
import { type RecordCheck, recordsNamed, wordOfOne } from "@civicsmith/slice-case-judging";
import type { EntryRef } from "@civicsmith/slice-public-docket";
import { type EditionRefusal, editionsOf, editionsOfFinding, ruleFiles } from "@civicsmith/slice-publication";
import { type EvidencePart, type GrantId, saidExpunged } from "@civicsmith/slice-review-copies";
import { tiesMark } from "@civicsmith/substrate-organisations";
import { findingKey } from "./chain.ts";
import type { Composition } from "./compose.ts";
import { accountsOf, observedOf } from "./observed.ts";
import { withoutOpen } from "./open-words.ts";
import { namedWithoutBasis } from "./persons.ts";
import type { Pins } from "./pins.ts";
import { acknowledgedAct, acknowledgedIn } from "./standing.ts";
import type { State } from "./state.ts";
import type { Where } from "./texts.ts";
import { calledIn, type Telling } from "./told-as.ts";
import { asJson } from "./values.ts";

/** What a check found: where, and the name or the reason that goes with it. */
export type Found = Partial<Where> & {
  readonly name?: string;
  readonly why?: EditionRefusal;
  readonly by?: EntryRef | null;
  /** That the check could not be made, and found nothing. */
  readonly isUnmade?: boolean;
};
/** A case as it is judged. `document` is the one judged; `now` what the record gives now, which is the case itself where
 *  it was composed just now; and `kept` what one prepared before rests on, `null` for one composed. */
export type Judging = {
  readonly state: State;
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly draft: string;
  readonly document: CaseDocument;
  readonly now: Composition;
  readonly kept: Pins | null;
  readonly still: ReturnType<typeof evidenceStill>;
  /** Where the case tells what a copy of it covers. */
  readonly tells: readonly Partial<Where>[];
  /** What the published record would refuse, already asked. */
  readonly refused: readonly Found[];
};

const same = (a: unknown, b: unknown): boolean => canonicalJson(asJson(a ?? null)) === canonicalJson(asJson(b ?? null));
/** The fingerprint by which the case states a document, where it does. */
const materialAt = ({ document, now }: Judging, id: string | null): Partial<Where> => ({
  material:
    document.materials.find((one) => one.document === id)?.sha256 ??
    (id === null ? null : (now.making.stated(id)?.stated ?? null)),
});
/** The name by which the case tells a document's source, with which a fault of consent is told. */
export function sourceNamed({ materials }: CaseDocument, material: string | null): Pick<Found, "name"> {
  const source = materials.find(({ sha256 }) => sha256 === material)?.source;
  return source != null && "named" in source ? { name: source.named } : {};
}
const lapsed = (judging: Judging, why: Judging["still"]["lapsed"][number]["why"]): readonly Found[] =>
  judging.still.lapsed.filter((one) => one.why === why).map(({ material }) => materialAt(judging, material));
/** Of a case prepared before, a part it states otherwise than the record gives it now. A part that can't be read now is
 *  wanted (`readable`), and is not held to be another. */
const differs = <P extends EvidencePart>(
  { document, now, kept }: Judging,
  part: P,
  of: (value: CaseDocument[P]) => unknown = (value) => value,
): boolean => kept !== null && !now.undrawn.has(part) && !same(of(document[part]), of(now.document[part]));

const leftOutDiffers = ({ document, now, kept }: Judging): boolean =>
  kept !== null &&
  !now.undrawn.has("determinations") &&
  !same(document.leftOut?.rules ?? [], now.document.leftOut?.rules ?? []);
/** What else a case prepared before says was left out, otherwise than it comes out now. */
function othersDiffer({ document, now, kept }: Judging): boolean {
  if (kept === null || now.left === null || now.undrawn.has("determinations")) return false;
  const { rules: _, events: were, ...rest } = document.leftOut ?? NOTHING_OUT;
  const { rules: __, events, ...is } = now.document.leftOut ?? NOTHING_OUT;
  return !same(rest, is) || (!now.undrawn.has("timeline") && !same(were, events));
}
const NOTHING_OUT = {
  ...{ rules: [], evidence: [], suggestions: [], events: [], ends: [] },
  ...{ others: false, othersAside: false },
} as const;

type Leg = CaseDocument["chain"][number]["legs"][number];
/** Of a case prepared before, each leg that states something otherwise than the record gives it now. */
function legsDiffering({ document, now, kept }: Judging, of: (leg: Leg) => unknown): readonly Found[] {
  if (kept === null || now.undrawn.has("chain")) return [];
  const chain = new Map(now.document.chain.map((one) => [one.key, one]));
  return document.chain.flatMap(({ key, legs }) =>
    legs.flatMap((one, leg) => {
      const other = chain.get(key)?.legs[leg];
      return other === undefined || same(of(one), of(other)) ? [] : [{ finding: key, leg }];
    }),
  );
}
/** On which day a standard was found to bind is the day of the look, which moves nothing. */
const bindingOf = (leg: Leg): unknown => {
  if (!("standard" in leg)) return null;
  const { binding } = leg.standard;
  const because = "because" in binding ? String(binding.because).replace(/^as of \d{4}-\d\d-\d\d, /, "") : null;
  return { ...leg.standard, binding: { ...binding, because } };
};
/** What a leg states of a thing the record derives. How the member who asserted it is named is another check's. */
const derivedIn = (leg: Leg): unknown => {
  if ("occurrence" in leg) return leg.occurrence;
  return "connection" in leg ? { ...leg.connection, asserted: leg.connection.asserted.says } : null;
};
/** Each leg on a thing the record derives that stands by another mark now, where what the case states of it reads the
 *  same: that voids the case as well, and is told once. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
function derivedMoved(judging: Judging, kept: Pins): readonly Found[] {
  const keyOf = (one: Pins["derived"][number]) => JSON.stringify([findingKey(one.question), one.leg]);
  const told = new Set(legsDiffering(judging, derivedIn).map(({ finding, leg }) => JSON.stringify([finding, leg])));
  const marks = new Map(judging.now.pins.derived.map((one) => [keyOf(one), one.mark]));
  return kept.derived.flatMap((one) => {
    const [was, is] = [one.mark, marks.get(keyOf(one)) ?? null];
    const isSame = was === null || is === null || was === is || told.has(keyOf(one));
    return isSame ? [] : [{ finding: findingKey(one.question), leg: one.leg }];
  });
}
const publicAlready = (state: State, question: string): boolean =>
  editionsOfFinding(state.given.publication, question as Id<"INQ">, null, null, 1).items.length > 0;

/** Whether the project is a counsel matter, and which findings are open in such projects alone. */
export function counselIn(state: State, project: Id<string>, pins: Pick<Pins, "findings">): readonly Found[] {
  const { counselMatter } = state.given;
  const isCounsel = (projects: readonly string[]) =>
    projects.length > 0 && projects.every((one) => counselMatter(one as Id<string>));
  return [
    ...(counselMatter(project) ? [{}] : []),
    ...pins.findings.flatMap(({ key, opens }) => (opens.some(isCounsel) ? [{ finding: key }] : [])),
  ];
}
/** Each person whose basis, or what bears it out, the draft has otherwise now, or no more: the basis is the draft's own,
 *  and one that was taken back or changed there bears out nobody. */
export function peopleMoved(was: Pins["people"], now: Pins["people"], document: CaseDocument): readonly Found[] {
  const stands = new Set(now.map(({ key, stood }) => JSON.stringify([key, stood])));
  return was.flatMap(({ key, stood }, place) => {
    const person = document.people[place];
    return stands.has(JSON.stringify([key, stood])) ? [] : [person === undefined ? {} : { name: calledIn(person) }];
  });
}
/** Whether the words of a comment the case carries, or the name of a reader it gives, were expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const saidGone = ({ given }: State, project: Id<string>, { comments, grants }: Pins): boolean =>
  saidExpunged(given.copies, project, {
    comments: comments as readonly CommentId[],
    grants: grants as readonly GrantId[],
  });
/** Each determination of which a rule goes by a list, or by the profile of its place, that this copy ships no more: a
 *  release corrected it, and nothing is worked out by another. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export const filesOutdated = (document: CaseDocument): readonly Found[] =>
  [...new Set(ruleFiles(document).outdated.map(({ at }) => at.determination))].map((determination) => ({
    determination,
  }));
/** Each leg said to be apart from another that is the word of the same person, told of by title alone, whichever of their
 *  names a paper has. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
const oneSourceTold = ({ document, now, kept }: Judging): readonly Found[] =>
  kept === null && ["chain", "materials", "calculations"].some((part) => now.undrawn.has(part as EvidencePart))
    ? []
    : wordOfOne(document, now.making.telling.called);
type OfText = Pick<Judging, "state" | "ctx" | "project" | "document"> & {
  /** How the draft tells of the persons it lists. */
  readonly telling: Telling;
};
/** The parts each of the next checks goes by: nothing is judged of the case where one of them couldn't be stated, and
 *  stands empty. */
const TEXT_GOES_BY: Readonly<Record<keyof typeof OF_THE_TEXT, readonly EvidencePart[]>> = {
  person_without_basis: ["people"],
  unpublished_reference: ["findings", "chain", "materials", "calculations"],
};
const ofText = (check: keyof typeof OF_THE_TEXT, judging: Judging): readonly Found[] =>
  judging.kept === null && TEXT_GOES_BY[check].some((part) => judging.now.undrawn.has(part))
    ? []
    : OF_THE_TEXT[check]({ ...judging, telling: judging.now.making.telling });
/** The checks that go by the case's own text and what is published, and by nothing composed, so that the last look can
 *  ask them of a case prepared before. */
export const OF_THE_TEXT = {
  person_without_basis: ({ state, ctx, project, document, telling }): readonly Found[] => {
    // canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
    const isPrivate = state.given.ownMatter(project);
    const people = document.people.flatMap((person) => {
      const { basis, cites } = person;
      const isBorneOut = basis === "consent" || basis === "already_public";
      const isBarred = isPrivate && (basis === "private_party" || basis === "consent");
      return isBarred || (!isBorneOut && cites.length === 0) ? [{ name: calledIn(person) }] : [];
    });
    const accounts = accountsOf(state, ctx, observedOf(document));
    return [
      ...people,
      ...namedWithoutBasis(state, ctx, document, telling, accounts).map(({ name, at }) => ({ ...at, name })),
      ...accounts.flatMap(({ stated, words }) => (words === null ? [{ material: stated, isUnmade: true }] : [])),
    ];
  },
  unpublished_reference: ({ state, document }) => {
    const here = new Set<string>([
      document.case,
      document.project,
      ...document.chain.map(({ inquiry }) => inquiry),
      ...document.materials.map((one) => one.document),
      ...document.calculations.map((one) => one.calculation),
    ]);
    return recordsNamed(document).flatMap(({ id, as }) => {
      if (here.has(id)) return [];
      if (as === "project" || as === "document") return [{}];
      if (as === "calculation") return [{ calculation: id as Id<"CALC"> }];
      const isPublic =
        as === "case"
          ? editionsOf(state.given.publication, id as Id<"CASE">).length > 0
          : as === "question" || as === "finding"
            ? publicAlready(state, id)
            : // What a leg, a determination or an outcome rests on and states is published by it.
              true;
      return isPublic ? [] : [{}];
    });
  },
} satisfies Partial<Record<RecordCheck, (judging: OfText) => readonly Found[]>>;

export const JUDGED: { readonly [C in RecordCheck | "not_publishable"]: (judging: Judging) => readonly Found[] } = {
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  counsel_matter: ({ state, project, now }) => counselIn(state, project, now.pins),
  finding_moved: (judging) => {
    const { now, kept, document } = judging;
    // One that the project no longer concludes has no version to publish.
    const unconcluded = now.making.reach.findings
      .filter(({ entry, seen, version }) => entry !== null && seen && version === null)
      .map(({ question }) => ({ finding: findingKey(question) }));
    if (kept === null) return unconcluded;
    const [stood, stands] = [new Map(kept.stands), new Map(now.pins.stands)];
    const worth = new Map(document.findings.map(({ key, strength }) => [key, strength]));
    const moved = kept.findings.flatMap(({ question, key, role }) => {
      const strength = now.chain.strengths.get(question);
      const isOther = stood.get(question) !== stands.get(question);
      const isWorth = role !== null && strength !== undefined && !same(strength, worth.get(key));
      return isOther || isWorth ? [{ finding: key }] : [];
    });
    const legs = [...legsDiffering(judging, derivedIn), ...derivedMoved(judging, kept)];
    return [...unconcluded, ...moved, ...legs, ...(differs(judging, "bar") ? [{}] : [])];
  },
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  contradiction_undisclosed: ({ now, kept }) => {
    if (kept === null || now.undrawn.has("contradictions")) return [];
    const keyed = (pins: Pins) =>
      new Map(pins.conflicts.map((one) => [JSON.stringify([one.candidate, one.finding]), one]));
    const [was, is] = [keyed(kept), keyed(now.pins)];
    return [...new Set([...was.keys(), ...is.keys()])].flatMap((key) => {
      const [before, after] = [was.get(key), is.get(key)];
      // One that nobody has acknowledged as it stands is wanted, and told once.
      if (after !== undefined && after.act === null) return [];
      const isSame = before?.act === after?.act && before?.stated === after?.stated;
      return isSame ? [] : [{ finding: findingKey((after ?? before)?.finding ?? "") }];
    });
  },
  material_not_in_use: (judging) => {
    const { now, kept, document } = judging;
    const out = now.making.reach.materials.flatMap(({ material }) => {
      const one = now.making.materials.get(material);
      const isGone = one?.is === "gone";
      return isGone || now.making.stated(material)?.travels.as === "held" ? [materialAt(judging, material)] : [];
    });
    const released =
      kept === null
        ? []
        : document.materials.flatMap((one) => {
            const read = now.document.materials.find((other) => other.document === one.document);
            const of = (material: typeof one) => ("releases" in material ? material.releases : null);
            return read === undefined || same(of(one), of(read)) ? [] : [{ material: one.sha256 }];
          });
    const gone = kept !== null && saidGone(judging.state, judging.project, kept) ? [{}] : [];
    return [...out, ...lapsed(judging, "material_removed"), ...released, ...gone];
  },
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  source_not_consented: (judging) =>
    lapsed(judging, "consent_lacking").map((at) => ({ ...at, ...sourceNamed(judging.document, at.material ?? null) })),
  withheld_source_misstated: (judging) => lapsed(judging, "source_changed"),
  // Judged as of when it was prepared: what an owner said then stands until it is expunged or said anew.
  self_attested_misstated: (judging) => {
    const { state, project, kept } = judging;
    return (kept?.acknowledged ?? []).flatMap((act) => {
      const one = acknowledgedAct(state, project, act);
      if (one !== null && one.kind !== "self_attested") return [];
      const stands = one !== null && acknowledgedIn(state, project, [act], one)?.reason != null;
      return stands ? [] : [materialAt(judging, one?.thing ?? null)];
    });
  },
  // That one waits is all that is said.
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  withdrawal_waiting: ({ still }) => (still.lapsed.some(({ why }) => why === "withdrawal_waits") ? [{}] : []),
  // canon:da63c0 — Publication names a person outside any official, professional or public role only where their documented act, tie or interest bears on a finding
  // canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
  person_without_basis: (judging) => [
    ...ofText("person_without_basis", judging),
    ...peopleMoved(judging.kept?.people ?? [], judging.now.pins.people, judging.document),
    // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
    ...judging.now.making.telling.twice().map((name) => ({ name })),
    ...lapsed(judging, "credit_changed"),
  ],
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  acceptance_lapsed: (judging) => [
    ...judging.now.making.unaccepted.map(({ question, leg }) => ({ finding: findingKey(question), leg })),
    ...legsDiffering(judging, (leg) => ("accepted" in leg ? { ...leg.accepted, accepted: null } : null)),
  ],
  // Of a case prepared before, an edition that came between is told by itself (`edition_misstated`).
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
  // canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
  statement_unconfirmed: ({ state, now, kept }) => {
    const { stands, parts } = now.making.asked.draft;
    const last = stands.as === "new_case" ? undefined : editionsOf(state.given.publication, stands.case).at(-1);
    if (kept !== null || last === undefined) return [];
    return (["left_out", "acknowledgment"] as const).flatMap((part) => {
      const { words, at } = parts[part];
      return words !== null && at !== null && compareInstants(at, last.publishedAt) < 0 ? [{ part }] : [];
    });
  },
  copy_outdated: (judging) => lapsed(judging, "copy_changed"),
  home_details_unchecked: (judging) => lapsed(judging, "cover_changed"),
  home_detail_told: ({ tells }) => tells,
  // What was found is wanted of an owner, and so is no fault beside it.
  person_fact_unsaid: () => [],
  unpublished_reference: (judging) => ofText("unpublished_reference", judging),
  independence_misstated: (judging) => {
    const { document, now, kept } = judging;
    if (kept === null || now.undrawn.has("chain")) return oneSourceTold(judging);
    const chain = new Map(now.document.chain.map((one) => [one.key, one]));
    const grounds = document.chain.flatMap(({ key, independence }) => {
      const other = chain.get(key);
      return other === undefined || same(independence, other.independence) ? [] : [{ finding: key }];
    });
    return [...grounds, ...legsDiffering(judging, ({ facts }) => facts.independentOf), ...oneSourceTold(judging)];
  },
  edition_misstated: (judging) => [
    ...(differs(judging, "previous") ? [{}] : []),
    ...legsDiffering(judging, (leg) => ("published" in leg ? leg.published : null)),
  ],
  // canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
  tie_undisclosed: ({ state, ctx, project, kept, now }) => {
    if (kept === null) return [];
    // Of their own ties only whoever prepared it is told.
    const isOwn = kept.by === ctx.caller && !now.undrawn.has("people");
    const isSame = kept.ties === tiesMark(state.given.organisations, project);
    return isSame && (!isOwn || kept.declared === now.pins.declared) ? [] : [{}];
  },
  // What a duty rests on may be a standard that no leg names, and then how its document travels is all that is said of it.
  standard_misstated: (judging) => {
    const { document, now, kept } = judging;
    const legs = legsDiffering(judging, bindingOf);
    // A leg that can't be stated now says nothing of the standards behind it.
    if (kept === null || now.undrawn.has("chain") || now.undrawn.has("materials")) return legs;
    type Travels = CaseDocument["materials"][number]["travels"];
    const passages = (travels: Travels) => (travels.as === "passages_only" ? travels : null);
    const archive = (travels: Travels) => (travels.as === "whole" ? travels.container : null);
    const travelling = document.materials.flatMap((one) => {
      const other = now.document.materials.find((read) => read.document === one.document);
      if (other === undefined) return [];
      const [was, is] = [one.travels, other.travels];
      // An archive that it brought and may bring no more holds such a text besides.
      const isSame = same(passages(was), passages(is)) && (archive(was) === null || archive(is) !== null);
      return isSame ? [] : [{ material: one.sha256 }];
    });
    return [...legs, ...travelling];
  },
  stake_misstated: (judging) => (differs(judging, "stakes") ? [{}] : []),
  extract_misstated: ({ document, now, kept }) => {
    if (kept === null || now.undrawn.has("materials")) return [];
    return document.materials.flatMap(({ sha256, document: id, travels }) => {
      if (travels.as !== "register_extract") return [];
      const other = now.document.materials.find((one) => one.document === id)?.travels;
      return other?.as === "register_extract" && same(travels.rows, other.rows) ? [] : [{ material: sha256 }];
    });
  },
  calculation_misstated: ({ document, now, kept }) => {
    if (kept === null) return [];
    const marks = new Map(now.pins.calculations.map((one) => [one.calculation, one]));
    // How it is disclosed is the draft's to say, and whether it was made again alike was judged as it was prepared.
    const said = (one: CaseDocument["calculations"][number] | undefined) => ({ ...one, disclosed: null });
    return kept.calculations.flatMap(({ calculation, mark, stale, here }) => {
      const other = marks.get(calculation);
      if (other === undefined) return [];
      const [was, is] = [document, now.document].map(({ calculations }) =>
        calculations.find((one) => one.calculation === calculation),
      );
      const isSame = here === null ? mark === other.mark && stale === other.stale : here === other.here;
      return isSame && (is === undefined || same(said(was), said(is))) ? [] : [{ calculation: calculation as never }];
    });
  },
  actions_misstated: (judging) => (differs(judging, "actions") || differs(judging, "risk") ? [{}] : []),
  // What is said to be left out though it points the other way stands with what was determined, and is unread with it. That
  // a rule was left out is no fault.
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  determination_misstated: (judging) => [
    ...(differs(judging, "determinations", withoutOpen) || leftOutDiffers(judging) ? [{}] : []),
    ...filesOutdated(judging.document),
  ],
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  left_out_misstated: (judging) => (othersDiffer(judging) ? [{}] : []),
  conclusion_contradicted: ({ now }) => (now.left?.contradicted ?? []).map((finding) => ({ finding })),
  outcome_misstated: (judging) => (differs(judging, "outcomes") ? [{}] : []),
  // What a reader may be shown of its citations grows with what is published, which makes none of it untrue.
  // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
  lens_misstated: (judging) => {
    const said = ({ sets, statements, pinsNotAdopted }: CaseDocument["lens"]) => ({
      sets,
      pinsNotAdopted,
      statements: statements.map(({ citations: _, withheld: _withheld, ...one }) => one),
    });
    const { document, now, kept } = judging;
    const chain = new Map(now.document.chain.map((one) => [one.key, one.concludedUnder]));
    const under = kept === null || now.undrawn.has("chain") ? [] : document.chain;
    return [
      ...(differs(judging, "lens", said) ? [{}] : []),
      ...under.flatMap(({ key, concludedUnder }) =>
        chain.has(key) && chain.get(key) !== concludedUnder ? [{ finding: key }] : [],
      ),
    ];
  },
  // How it is marked is wanted of whoever prepares it, and so is no fault beside it.
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  marking_unconfirmed: () => [],
  // These three are judged of the moment and the words a case is prepared with, which are stated from the record as it
  // is composed; a sentence no case may carry is wanted out.
  searched_misstated: () => [],
  machine_drafts_misstated: () => [],
  framing_carried: () => [],
  not_publishable: ({ refused }) => refused,
};
