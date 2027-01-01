// Where what a leg rests on comes from: whether the sets of reasons of a basis share an origin, and which of its legs
// are independent evidence beside each other. What is compared here is in no answer: a kind alone is told, and only to
// whoever may see what has it.

import { arrivalsOf, arrivalsUntold, documentsAt } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import { restsOf, sameGiver } from "@civicsmith/intake-sources";
import {
  type NeighboursCursor,
  type NeighboursPage,
  neighbours,
  ownerOf,
  type RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { authoritiesHeld, authoritiesRecorded } from "@civicsmith/kernel-provenance";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { PackageName } from "@civicsmith/kernel-store";
import {
  type EvidenceSource,
  type EvidenceSourceKind,
  independenceOf,
  independentLegs,
  type Origin,
  type OriginKind,
} from "@civicsmith/slice-basis";
import { OBSERVATION_ID, observationsNamed } from "@civicsmith/slice-content";
import { type CalculationId, calculationForCase, gradeFactsOf, standingMark } from "@civicsmith/substrate-analysis";
import type { Norm } from "@civicsmith/substrate-norms";
import { linesAboveMark } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import type { LegTraced } from "./legs.ts";
import type { State } from "./state.ts";
import { must, orNull } from "./values.ts";
import type { Walked } from "./walk.ts";

/** One thing a leg comes from. A `person` is whoever's word it is; `of` is the document it is told by, `null` where
 *  whoever sees the leg sees it. */
type From = Origin & { readonly of: Id<string> | null };
/** What a leg comes from, by itself: its origins, and the documents it is taken from, which are looked at together.
 *  `whole`: whether nothing is missing. `spoken`: whether the record can tell whose word it is, `null` where its
 *  documents say so. `unsure`: whether a person may stand behind it whom the record can't name. `beneath`: the finding
 *  whose origins it has instead of any of its own. */
type Taken = {
  readonly from: readonly From[];
  readonly documents: readonly Id<string>[];
  readonly whole: boolean;
  readonly spoken: boolean | null;
  readonly unsure: boolean;
  readonly beneath: string | null;
};
const from = (kind: OriginKind, ref: string, of: Id<string> | null = null, undetermined = false): From => ({
  kind,
  ref,
  undetermined,
  of,
});
const NOTHING: Taken = { from: [], documents: [], whole: false, spoken: false, unsure: false, beneath: null };

/** What a leg comes from. Who issued a document is a name alone, by which nobody can tell what body that one is part of
 *  or acts for, so of a leg that rests on a document the list is never whole, but for a law's own text. */
function takenFrom(state: State, leg: LegTraced): Taken {
  const { target } = leg.held;
  const { now } = leg.earns;
  switch (now.kind) {
    case "content":
      if (now.piece === null) return NOTHING;
      return parseId(OBSERVATION_ID, now.piece.document).ok
        ? accountOf(state, now.piece.document)
        : { ...NOTHING, documents: [now.piece.document], spoken: null };
    case "inquiry":
      return { ...NOTHING, beneath: now.question?.id ?? null };
    // Of what a case or another team's finding came from in turn, nothing is asked: it is read as one published paper.
    case "published_case":
      return target.kind === "published_case" ? { ...NOTHING, from: [from("document", target.case)] } : NOTHING;
    case "imported_finding":
      return target.kind === "imported_finding" ? { ...NOTHING, from: [from("document", target.imported)] } : NOTHING;
    case "standard": {
      if (now.norm === null) return NOTHING;
      const issuers = issuersOf(state, now.norm.issuer);
      return {
        ...NOTHING,
        from: [from("standard", now.norm.id), ...issuers.from],
        documents: textOf(leg),
        whole: now.text !== null && issuers.whole,
        spoken: true,
      };
    }
    case "calculation": {
      const id = target.kind === "calculation" ? target.calculation : null;
      return id === null ? NOTHING : { ...NOTHING, ...calculationFrom(state, id) };
    }
    case "occurrence": {
      if (now.obligation === null) return NOTHING;
      const { source } = now.obligation.fields;
      const { startedBy } = leg.earns;
      return {
        ...NOTHING,
        from: [
          from("obligation", now.obligation.id),
          ...("norm" in source ? [from("standard", source.norm)] : []),
          ...(startedBy === null ? [] : [from("event", startedBy)]),
        ],
        documents: textOf(leg),
        spoken: "norm" in source && leg.earns.amountsPlaced,
      };
    }
    case "derived_connection": {
      const ends = target.kind === "derived_connection" ? [target.from, target.to] : [];
      return { ...NOTHING, documents: ends };
    }
  }
}
/** The documents that held text was graded by. */
const textOf = (leg: LegTraced): readonly Id<string>[] => leg.earns.rows.filter((row) => row !== leg.earns.startedBy);

/** A member's own account: their word, and that of whoever they tell it from, whom a name as written doesn't settle. */
function accountOf(state: State, observation: Id<string>): Taken {
  const [account = null] = observationsNamed(state.given.contents, state.whole, [observation]);
  if (account === null) return NOTHING;
  const { by, relays } = account;
  const named = relays !== null && relays !== "unnamed" ? [from("person", `named:${relays.named}`)] : [];
  return {
    ...NOTHING,
    from: [from("document", observation), from("person", `member:${by}`), ...named],
    whole: relays === null,
    spoken: true,
    unsure: relays !== null,
  };
}

/** A calculation's inputs, down through those that are calculations, and the documents they were taken from. An input
 *  that was left out whole, another state of the same being counted, is in no result, and nothing comes of it: the grade
 *  facts name those that count. Where the documents are not all told, nobody can say whose word it is, and `spoken` is
 *  `false`. */
export function calculationFrom(state: State, calculation: Id<string>): Pick<Taken, "from" | "documents" | "spoken"> {
  const origins: From[] = [];
  const documents = new Set<Id<string>>();
  let told = true;
  const seen = new Set<Id<string>>([calculation]);
  for (const id of seen) {
    origins.push(from("calculation", id));
    const graded = orNull(gradeFactsOf(state.given.analysis, state.whole, id));
    for (const one of graded?.restsOn() ?? []) {
      told &&= one.whole;
      for (const document of one.documents) documents.add(document);
    }
    const read = orNull(calculationForCase(state.given.analysis, state.whole, id));
    if (graded === null || read === null) {
      told = false;
      continue;
    }
    const { inputs, threshold } = read.calculation;
    const counting = new Set(graded.grade.inputs.map(({ name }) => name));
    for (const { name, ref } of inputs) {
      if (!counting.has(name)) continue;
      if ("calculation" in ref) seen.add(ref.calculation);
      else if ("table" in ref) origins.push(from("table", ref.table));
      else if ("set" in ref) origins.push(from("table", ref.set));
      else if ("draw" in ref) origins.push(from("table", ref.draw));
    }
    if (threshold !== null && "norm" in threshold) origins.push(from("standard", threshold.norm));
  }
  return { from: origins, documents: [...documents], spoken: told ? null : false };
}

const PART_OF = "line_part_of" as RelationshipKindName;
const ABOVE: readonly RelationshipKindName[] = [PART_OF, "line_acts_for" as RelationshipKindName];
const ISSUERS = 100;
/** What an issuer known by name alone is told apart from an entity by. */
const BY_NAME = "name:";
const LINES = 200;
/** The lines by which a body is part of another or acts for one, as a sight has them, whatever their days, and whether
 *  they are all told. */
function linesAbove(state: State, sight: CallContext, owner: PackageName, body: Id<string>) {
  const lines: { readonly id: string; readonly to: Id<string> }[] = [];
  let whole = true;
  for (let after: NeighboursCursor | null = null; ; ) {
    const ask = { node: body, kinds: ABOVE, at: null, after, limit: LINES };
    const page: NeighboursPage = must(neighbours(state.given.dimensions, sight, owner, ask), "a body's lines");
    for (const { id, from: under, to } of page.items) if (under === body) lines.push({ id, to });
    whole &&= page.hub === null;
    if (page.next === null) return { lines, whole };
    after = page.next;
  }
}
/** Who issued a law, and every body that one is part of or acts for, and whether they are all told. They are read of the
 *  dimension that keeps lines, by the names it keeps for its readers, since its ops refuse the call that sees the whole
 *  record. The day the law was made isn't compared with the days a line held, so what a line leads to is never
 *  certain. */
function issuersOf(state: State, issuer: Norm["issuer"]): { readonly from: readonly From[]; readonly whole: boolean } {
  if (!("entity" in issuer)) return { from: [from("issuer", `${BY_NAME}${issuer.name}`)], whole: false };
  const owner = ownerOf(state.given.dimensions, PART_OF);
  const found = new Set<Id<string>>([issuer.entity]);
  let whole = owner !== null;
  for (const node of owner === null ? [] : found) {
    if (found.size > ISSUERS) {
      whole = false;
      break;
    }
    const above = linesAbove(state, state.whole, owner as PackageName, node);
    for (const { to } of above.lines) found.add(to);
    whole &&= above.whole;
  }
  return { from: [...found].map((one) => from("issuer", one, null, one !== issuer.entity)), whole };
}

// ---- the documents, looked at together ----

/** What a document comes from; whether the record can tell whose word it is, and whether a person gave it. */
type DocumentFrom = { readonly from: From[]; readonly spoken: boolean; readonly given: boolean };
const DOCUMENTS = 200;

/** What each of these documents comes from. Two of them share what the same archive or page held, the same bytes, the
 *  same text, one address, and whoever gave both. */
function documentsFrom(state: State, documents: ReadonlySet<Id<string>>): ReadonlyMap<string, DocumentFrom> {
  const { given, whole } = state;
  const all = [...documents];
  const found = new Map<string, DocumentFrom>();
  const addresses = new Set<string>();
  const known: Id<string>[] = [];
  const issued = new Set<Id<string>>();
  for (let at = 0; at < all.length; at += DOCUMENTS) {
    const some = all.slice(at, at + DOCUMENTS);
    const held = heldDocuments(given.reviewing, whole, some);
    const captures = some.flatMap((document, place) => {
      const capture = held[place]?.capture ?? null;
      return capture === null ? [] : [{ document, capture }];
    });
    const authorities = authoritiesHeld(given.provenance, captures);
    const issuers = new Map(captures.map(({ document }, place) => [document, authorities[place] ?? null]));
    for (const [place, document] of some.entries()) {
      const one = held[place] ?? null;
      const origins = [from("document", document, document)];
      if (one !== null) {
        known.push(document);
        for (const [within, certain] of heldWithin(state, document))
          origins.push(from("document", within, within, !certain));
        if (one.repeats !== null) origins.push(from("document", one.repeats, one.repeats));
        if (one.capture !== null) origins.push(from("capture", one.capture, document));
        const authority = issuers.get(document);
        if (authority?.status === "determined") {
          issued.add(document);
          origins.push(from("issuer", `${BY_NAME}${authority.issuer}`, document));
        }
        // An address cut back names no one document.
        if (one.address !== null && !one.addressCut) addresses.add(one.address);
      }
      found.set(document, { from: origins, ...wordOf(state, document, issued.has(document)) });
    }
  }
  for (const address of addresses)
    for (const document of documentsAt(given.capturing, address))
      found.get(document)?.from.push(from("address", address, document));
  for (const [first, second] of sameGiver(given.sources, known)) {
    const giver = from("person", JSON.stringify(["giver", first, second]));
    for (const document of [first, second]) found.get(document)?.from.push(giver);
  }
  return found;
}

/** Each archive, page or original that a document was made from, at any depth, and whether that is the only way it
 *  came. */
function heldWithin(state: State, document: Id<string>): ReadonlyMap<Id<string>, boolean> {
  const found = new Map<Id<string>, boolean>([[document, true]]);
  for (const [one, certain] of found) {
    const arrivals = arrivalsOf(state.given.capturing, one);
    const untold = arrivalsUntold(state.given.capturing, one);
    for (const within of [...arrivals.flatMap(({ from: made }) => (made === null ? [] : [made])), ...untold])
      if (!found.has(within))
        found.set(within, certain && untold.length === 0 && arrivals.every((way) => way.from === within));
  }
  found.delete(document);
  return found;
}

/** Whose word a document is, as far as it can be told here. One that people gave is its source's, whom the record holds
 *  but where a member has still to say who gave it. Any other is the word of the body that issued it, where that was
 *  determined; else nobody can say whose it is, and doubt is never independence. */
// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
function wordOf(state: State, document: Id<string>, issued: boolean): Pick<DocumentFrom, "spoken" | "given"> {
  const rests = orNull(restsOf(state.given.sources, state.whole, document, "public"));
  const spoken = rests === "named" || rests === "withheld" || (rests === "no_source" && issued);
  return { spoken, given: rests !== null && rests !== "no_source" };
}

/** What a leg comes from, its documents included. */
type Upstream = Pick<Taken, "from" | "whole" | "unsure" | "beneath"> & { readonly spoken: boolean };
function joined(taken: Taken, documents: ReadonlyMap<string, DocumentFrom>): Upstream {
  const read = taken.documents.flatMap((one) => documents.get(one) ?? []);
  return {
    from: [...taken.from, ...read.flatMap((one) => one.from)],
    whole: taken.whole,
    spoken: taken.spoken ?? read.every((one) => one.spoken),
    unsure: taken.unsure || read.some((one) => one.given),
    beneath: taken.beneath,
  };
}
function upstream(state: State, legs: readonly LegTraced[]): readonly Upstream[] {
  const taken = legs.map((leg) => takenFrom(state, leg));
  const documents = documentsFrom(state, new Set(taken.flatMap((one) => one.documents)));
  return taken.map((one) => joined(one, documents));
}

/** What of these legs' origins could change and be changed back, as it went: by each document they are taken from, every
 *  issuer it was said to have, one after the other, `null` for none that could be told; by each calculation, the mark
 *  of how it stands; and by each body that issued a law or stands above one that did, the mark of the lines that put it
 *  under another. The rest is only ever added to, or its owner's feed tells of it. With a `sight`, the last two are as that
 *  has them, so that what it may not see moves neither, and of these what came and went between two looks isn't told. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function movesOf(state: State, legs: readonly LegTraced[], sight: CallContext | null): readonly unknown[] {
  const { given, whole } = state;
  const taken = legs.map((leg) => takenFrom(state, leg));
  const documents = [...new Set(taken.flatMap((one) => one.documents))].sort();
  const issued: unknown[] = [];
  for (let at = 0; at < documents.length; at += DOCUMENTS)
    for (const one of heldDocuments(given.reviewing, whole, documents.slice(at, at + DOCUMENTS))) {
      if (one === null || one.capture === null) continue;
      const { document, capture } = one;
      const said = authoritiesRecorded(given.provenance, { document, capture }).map((authority) =>
        authority.status === "determined" ? authority.issuer : null,
      );
      // A copy that comes in again and says the same is no change.
      issued.push([document, said.filter((issuer, place) => place === 0 || issuer !== said[place - 1])]);
    }
  const refs = (of: OriginKind) => [
    ...new Set(taken.flatMap((one) => one.from.flatMap(({ kind, ref }) => (kind === of ? [ref] : [])))),
  ];
  const calculations = refs("calculation").sort();
  if (sight !== null) {
    const issuers = taken.flatMap((one) =>
      one.from.flatMap(({ kind, ref, undetermined }) =>
        kind === "issuer" && !undetermined && !ref.startsWith(BY_NAME) ? [ref as Id<string>] : [],
      ),
    );
    return [issued, calculations.map((id) => [id, standsTo(state, sight, id)]), linesTo(state, sight, issuers)];
  }
  const stand = calculations.map((id) => [id, standingMark(given.analysis, id as CalculationId)]);
  // A line recorded and since withdrawn is between one of these and another body, so the marks of these tell of it.
  const under = refs("issuer")
    .filter((ref) => !ref.startsWith(BY_NAME))
    .sort()
    .map((body) => [body, linesAboveMark(given.organisations, body as Id<string>)]);
  return [issued, stand, under];
}
/** How a calculation stands to a sight, `null` where it has no such one. A workbook's notes and checks are told by its mark
 *  alone, and that an input reads otherwise by how the sight reads it. */
function standsTo(state: State, sight: CallContext, id: string): readonly unknown[] | null {
  const read = orNull(calculationForCase(state.given.analysis, sight, id));
  if (read === null) return null;
  const { status, methodNote } = read.calculation;
  const mark = read.workbook === null ? null : standingMark(state.given.analysis, id as CalculationId, true);
  return [status, methodNote, mark];
}
/** Every line to a sight that leads up from one of these bodies, step after step. */
function linesTo(state: State, sight: CallContext, bodies: readonly Id<string>[]): readonly string[] {
  const owner = ownerOf(state.given.dimensions, PART_OF);
  const found = new Set(bodies);
  const all: string[] = [];
  for (const body of owner === null ? [] : found) {
    if (found.size > ISSUERS) break;
    for (const { id, to } of linesAbove(state, sight, owner as PackageName, body).lines) {
      all.push(id);
      found.add(to);
    }
  }
  return [...new Set(all)].sort();
}

// ---- which legs are independent evidence beside each other ----

const EVIDENCE: Readonly<Record<OriginKind, EvidenceSourceKind | null>> = {
  document: "document",
  capture: "capture",
  address: "address",
  table: "table",
  calculation: "calculation",
  person: "speaker",
  event: null,
  issuer: null,
  standard: null,
  obligation: null,
};

/** For each leg of a basis, the places of those that are independent evidence beside it. Where a person stands behind
 *  each of two legs and the record can't name one of them, they may be one person. */
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
export function independentWithin(state: State, legs: readonly LegTraced[]): ReturnType<typeof independentLegs> {
  const all = upstream(state, legs);
  const sources = all.map((one) =>
    one.from.flatMap(({ kind, ref, undetermined }): readonly EvidenceSource[] => {
      const as = EVIDENCE[kind];
      return as === null ? [] : [{ kind: as, ref, undetermined }];
    }),
  );
  const byPerson = (one: Upstream) => one.unsure || one.from.some(({ kind }) => kind === "person");
  for (const [i, one] of all.entries())
    for (const [j, other] of all.entries()) {
      if (j <= i || !byPerson(one) || !byPerson(other) || !(one.unsure || other.unsure)) continue;
      const either: EvidenceSource = { kind: "speaker", ref: JSON.stringify(["either", i, j]), undetermined: true };
      sources[i]?.push(either);
      sources[j]?.push(either);
    }
  return independentLegs(all.map((one, place) => ({ found: sources[place] ?? [], complete: one.spoken })));
}

// ---- whether sets of reasons share an origin ----

const NOT_ASKED: C.OriginsShown = Object.freeze({ state: "not_asked", shared: Object.freeze([]) });
/** Whether a leg is one of those that a set of reasons is judged by. */
export const counts = ({ held }: Pick<LegTraced, "held">): boolean => held.role === "supports" && !held.hunch;
const keyOf = ({ kind, ref }: Origin): string => JSON.stringify([kind, ref]);

type LegsWalked = Pick<Walked<{ readonly legs: readonly LegTraced[] }>, "findings">;
/** These legs, and every leg beneath them that sets of reasons are compared by. */
export function reachedFrom(walked: LegsWalked, legs: readonly LegTraced[]): ReadonlySet<LegTraced> {
  const reached = new Set(legs);
  for (const { facts } of reached)
    if (facts.inherits?.from === "finding")
      for (const leg of walked.findings.get(facts.inherits.finding)?.legs ?? []) if (counts(leg)) reached.add(leg);
  return reached;
}

/** Whether the sets of reasons of one finding of a walk share an origin, of those the call may see a leg of, a leg on a
 *  finding having the origins of all that finding rests on; and by what kinds, as the call may be told: `seen` says of each finding which of its legs
 *  the call may see. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export function originsWithin(
  state: State,
  ctx: CallContext,
  walked: LegsWalked,
  finding: string,
  seen: ReadonlyMap<string, readonly boolean[]>,
): C.OriginsShown {
  const legsOf = (id: string) =>
    (walked.findings.get(id)?.legs ?? []).map((leg, place) => ({ leg, seen: seen.get(id)?.[place] === true }));
  const grouped = legsOf(finding).filter(({ leg }) => leg.held.ground !== null);
  const sees = new Set(grouped.flatMap((one) => (one.seen ? [one.leg.held.ground] : [])));
  // canon:m3nb22 — A count is a disclosure
  const asked = grouped.filter(({ leg }) => counts(leg) && sees.has(leg.held.ground));
  if (new Set(asked.map(({ leg }) => leg.held.ground)).size < 2) return NOT_ASKED;

  const all = [
    ...reachedFrom(
      walked,
      asked.map(({ leg }) => leg),
    ),
  ];
  const read = upstream(state, all);
  const of = new Map(all.map((leg, place) => [leg, read[place] as Upstream]));

  type Within = { readonly from: From[]; whole: boolean; readonly told: Set<string> };
  const collect = (within: Within, leg: LegTraced, sees: boolean, passed: ReadonlySet<string>): void => {
    const up = of.get(leg) as Upstream;
    within.from.push(...up.from);
    for (const one of up.from)
      if (sees && (one.of === null || heldAndVisible(state.given.record, ctx, one.of).ok)) within.told.add(keyOf(one));
    if (up.beneath === null) {
      within.whole &&= up.whole;
      return;
    }
    if (passed.has(up.beneath)) return;
    const beneath = legsOf(up.beneath).filter((one) => counts(one.leg));
    within.whole &&= beneath.length > 0;
    for (const one of beneath) collect(within, one.leg, sees && one.seen, new Set([...passed, up.beneath]));
  };
  const legs = asked.map(({ leg, seen: sees }) => {
    const within: Within = { from: [], whole: true, told: new Set() };
    collect(within, leg, sees, new Set([finding]));
    return { ground: leg.held.ground, within };
  });
  const answer = independenceOf(
    legs.map(({ ground, within }) => ({
      ground,
      origins: { found: within.from.map(({ of: _, ...one }) => one), complete: within.whole },
    })),
  );
  const toldIn = (ground: string, one: Origin) =>
    legs.some((leg) => leg.ground === ground && leg.within.told.has(keyOf(one)));
  return {
    state: answer.state,
    shared: answer.shared
      // A pair whose every origin in common is uncertain isn't said to share one: the state says that it can't be told.
      .filter(({ through }) => through.some((one) => !one.undetermined))
      .map(({ first, second, through }) => ({
        first,
        second,
        through: [
          ...new Set(
            through
              .filter((one) => !one.undetermined)
              .map((one) =>
                one.kind !== "person" && toldIn(first, one) && toldIn(second, one) ? one.kind : ("not_told" as const),
              ),
          ),
        ],
      })),
  };
}
