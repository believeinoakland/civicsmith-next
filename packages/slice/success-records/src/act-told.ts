// What a case says of the act itself (rule: what is said of the act), and whether anything held shows it any more (rule:
// what no paper shows any more).
import type { Extent } from "@civicsmith/found-passages";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import { passageText } from "@civicsmith/intake-text";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CarriedInCase, DeterminationsForCases } from "@civicsmith/slice-case-checks";
import type { CaseDetermination } from "@civicsmith/slice-case-document";
import type { PieceNamed } from "@civicsmith/slice-content";
import {
  actHeld,
  actNamed,
  type DeterminationHeld,
  type NormShown,
  type Statement,
} from "@civicsmith/slice-determinations";
import { type ActDated, actsHere, daysGiven } from "@civicsmith/slice-norm-answers";
import { entityOf } from "@civicsmith/substrate-entities";
import { type Attestation, datedFactOf, dateGiven, type Event, eventListed } from "@civicsmith/substrate-time";
import { countsIn, isHeld } from "./held.ts";
import type { State } from "./state.ts";
import { zoneOf } from "./successes.ts";
import { isDayCarried } from "./walked.ts";

type When = Event["when"];
const UNTOLD = Object.freeze({ kind: null, when: null });
type Passage = { readonly document: Id<string>; readonly extent: unknown };

/** The event as though it held only those attestations that rest on no document, or on documents that count in the
 *  project: as who sees that project and no other's material reads it. `null` where it holds none such. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function eventIn(state: State, project: Id<string>, event: Id<string>): Event | null {
  const whole = state.given.whole();
  const alone = { ...whole, sight: { projects: [project], skeleton: [], administers: false } };
  return eventListed(state.given.time, alone as unknown as CallContext, event);
}
/** What an attestation rests on: the passage that gives its day, and that which states the happening; none for one that
 *  rests on no document. */
function passagesOf({ given }: State, { by }: Attestation): { readonly on: readonly Passage[]; readonly when: When } {
  if (!("datedFact" in by)) return { on: [], when: null };
  const fact = datedFactOf(given.time, given.whole(), by.datedFact);
  if (fact === null) return { on: [], when: null };
  const on = [fact.passage, ...(by.passage === null ? [] : [by.passage])] as readonly Passage[];
  // One that the passage was found not to give is no day that a document gives.
  return { on, when: fact.inText === false ? null : fact.value };
}
/** Each attestation by documents that count, by its id. */
function byDocuments(state: State, project: Id<string>, event: Event | null) {
  const all = (event?.attestations ?? []).map((one) => [one.id as string, passagesOf(state, one)] as const);
  return new Map(
    all.filter(([, { on }]) => on.length > 0 && on.every(({ document }) => countsIn(state, project, document))),
  );
}

/** The words at a place of a document as it reads now, `null` where they can't be read. */
export function wordsAt({ given }: State, { document, extent }: Passage): WordsRead<Id<string>> | null {
  const read = passageText(given.text, given.whole(), document, extent as Extent);
  if (!read.ok || read.value.read !== "whole" || read.value.parts.length === 0) return null;
  const words = read.value.parts.map(({ text }) => text).join("\n");
  return {
    passage: { document, extent } as WordsRead<Id<string>>["passage"],
    words,
    text: read.value.machineRead ? "machine" : "own",
  };
}

/** The first and the last day of a when, in the zone given; one that is open at an end, by itself. */
const daysOf = (when: NonNullable<When>, zone: string | undefined): string =>
  canonicalJson((daysGiven(when, zone ?? when.zone) ?? when) as unknown as JsonValue);

/** A norm of a determination, with what Civicsmith states of it by papers that may go; `null` for nothing. */
export type StatedOf = { readonly norm: NormShown; readonly statement: Statement | null };
/** The days that a case calls an act by: those that the outcomes stated of its norms go by, while what travels gives them;
 *  none, in the zone that such an outcome is worked out by, where there is no such outcome, by which the event's own are
 *  told; and `several` where two go by other days, since one sentence would then rest on another's. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
function daysStated(state: State, all: readonly StatedOf[], can: Pick<CarriedInCase, "asCarried">) {
  const each = all.flatMap(({ norm: { dated }, statement }): ActDated[] => {
    if (statement === null || dated === null || statement.from.by.act === null) return [];
    const { act, place } = statement.from.by;
    const isGiven = statement.actShownBy.every((one) => {
      const carried = can.asCarried(one);
      return carried !== null && carried !== "waits" && isDayCarried(one, carried, place);
    });
    return isGiven ? [{ zone: dated.zone, days: { first: act.first, last: act.last } }] : [];
  });
  if (new Set(each.map((one) => JSON.stringify(one.days))).size > 1) return "several";
  const zone = all.flatMap(({ norm: { dated } }) => dated?.zone ?? [])[0] ?? zoneOf(state);
  return each[0] ?? (zone === null ? null : { zone, days: null });
}

export type ActTold = Pick<CaseDetermination["act"], "what" | "named" | "when" | "actedBy">;
/** What the team is told of an act beside what a case says of it (`ActTold` of `slice/determinations`), the zone in which
 *  its days were told, and the event that it is, `null` where it is none that counts in the project. */
export type ActApart = Pick<ReturnType<typeof actNamed>, "lacks" | "from" | "numbered" | "alike" | "mayBeMore"> & {
  readonly zone: string | null;
  readonly event: Id<string> | null;
};
/** What a case may say of the act of a determination. `goes` says of a document whether it may go for any rule of it;
 *  `stated` has its norms. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function actTold(
  state: State,
  { project, act }: Pick<DeterminationHeld, "project" | "act">,
  can: Pick<CarriedInCase, "asCarried" | "toldAs">,
  goes: (document: Id<string>) => boolean,
  stated: readonly StatedOf[],
): { readonly told: ActTold; readonly apart: ActApart } {
  const event = act.event === null ? null : eventIn(state, project, act.event);
  const { given } = state;
  if (event === null) {
    const { what, named, ...apart } = actNamed(
      given.determinations,
      { project, event: null, office: act.office },
      null,
      UNTOLD,
      () => false,
    );
    return { told: { what, named, when: null, actedBy: [] }, apart: { ...apart, zone: null, event: null } };
  }
  const papers = byDocuments(state, project, event);
  /** What a passage gives is told only where the words stand in what travels as they were read: of a word that is
   *  covered nobody can tell whether it was the day or the name. */
  const isCarried = (passage: Passage): boolean => {
    const read = wordsAt(state, passage);
    const its = read === null ? null : can.asCarried(read);
    return its !== null && its !== "waits" && its.words === read?.words;
  };
  // Each is asked of, also after one was refused.
  const mayGo = (on: readonly Passage[]): boolean =>
    on.filter((one) => !goes(one.document)).length === 0 && on.every(isCarried);
  const going = new Set([...papers].flatMap(([id, { on }]) => (mayGo(on) ? [id] : [])));
  const isHeldBack = [...papers.keys()].some((id) => !going.has(id));

  const dated = daysStated(state, stated, can);
  const zone = (dated === "several" ? null : dated?.zone) ?? zoneOf(state) ?? undefined;
  const its = dateGiven(event);
  const governing = event.attestations.find((one) => one.governs);
  const governs = governing?.id ?? "";
  const alike = [...papers].find(([id, { when }]) => {
    return its !== null && when !== null && going.has(id) && daysOf(when, zone) === daysOf(its, zone);
  });
  const isWord = !papers.has(governs) && papers.size === 0;
  // canon:8ghvb1 — Undetermined is a first-class answer
  const isGiven = going.has(governs) && governing?.inText !== false;
  const told = its === null ? null : isGiven || isWord ? its : (alike?.[1].when ?? null);
  // An act is called by the days that its outcome goes by, and no other day stands beside those.
  const days = dated === "several" ? null : (dated?.days ?? null);
  const isOther = told !== null && days !== null && daysOf(told, zone) !== canonicalJson(days as unknown as JsonValue);
  const when = dated === "several" || isOther ? null : told;

  const { kindBy } = event;
  const isKindTold = kindBy !== null && (papers.has(kindBy) ? going.has(kindBy) : !isHeldBack);

  const acted = new Set<string>(act.actors.map(({ id }) => String(id)));
  const actors = event.participants.filter(({ id }) => acted.has(id));
  const inPapers = new Set<string>(actors.flatMap((one) => (papers.has(one.attestation) ? [one.entity] : [])));
  const named = actors.filter(({ attestation, entity }) =>
    papers.has(attestation) ? going.has(attestation) : !inPapers.has(entity),
  );
  // Each person once, however many papers name them, and each by themselves, though several are told by one title.
  const labels = new Map(
    named.flatMap(({ entity }): (readonly [string, string])[] => {
      const read = entityOf(state.given.entities, state.given.whole(), entity);
      return read.ok ? [[read.value.id, can.toldAs(read.value.id) ?? read.value.label]] : [];
    }),
  );
  // Of days that differ none is told; the larger event goes by its day where the team is.
  const by = dated !== "several" ? dated : zone === undefined ? null : { zone, days: null };
  const {
    what,
    named: details,
    ...apart
  } = actNamed(
    given.determinations,
    { project, event: event.id, office: act.office },
    by,
    { kind: isKindTold ? event.kind : null, when },
    mayGo,
  );
  return {
    told: { what, named: details, when, actedBy: [...labels.values()] },
    apart: { ...apart, zone: by?.zone ?? null, event: event.id },
  };
}

/** The pieces that show the act of a determination, of those the record holds: those named for it; else those laid
 *  before a norm of it; else the papers that attest its event and count in its project, which no piece names. None
 *  where nothing shows it any more. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export function actShownBy(state: State, { project, act, norms }: DeterminationHeld): readonly PieceNamed[] {
  const named = act.shownBy.filter(({ document }) => isHeld(state, document));
  if (named.length > 0) return named;
  const laid = norms
    .flatMap(({ answers }) => answers.flatMap((one) => one.laid))
    .filter((one) => one.is === "stands" && one.lays === "passage")
    .flatMap(({ pieces }) => pieces)
    .filter(({ document }) => countsIn(state, project, document));
  if (laid.length > 0) return laid;
  const event = act.event === null ? null : eventIn(state, project, act.event);
  const papers = [...byDocuments(state, project, event).values()].flatMap(({ on }) =>
    on.map(({ document }) => document),
  );
  return [...new Set(papers)].map((document) => ({ document, address: "" as PieceNamed["address"] }));
}
/** The documents that attest the event of a determination and count in its project. */
export const attestedBy = (state: State, project: Id<string>, event: Id<string> | null): readonly Id<string>[] => [
  ...new Set(
    [...byDocuments(state, project, event === null ? null : eventIn(state, project, event)).values()].flatMap(
      ({ on }) => on.map(({ document }) => document),
    ),
  ),
];
/** An act as its project holds it now (`actHeld` of `slice/determinations`), by the days of where the team is. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function actNow(
  state: State,
  project: Id<string>,
  { event, office }: { readonly event: string; readonly office: string },
) {
  const its = eventIn(state, project, event as Id<string>);
  const act = { project, event: its?.id ?? null, office: office as Id<string> };
  return actHeld(state.given.determinations, act, zoneOf(state), state.within ?? undefined);
}
/** The first and the last day on which the act of a determination may have been, as its outcomes go by them, by what counts
 *  in its project, with each document that attests it there; `null` where none is known. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function actedOn(
  state: State,
  { project, act: { event } }: Pick<DeterminationHeld, "project" | "act">,
): NonNullable<ReturnType<DeterminationsForCases["offices"]>>[number]["acted"] {
  if (event === null) return null;
  const [read] = actsHere(state.given.answers, [{ project, event }], state.within ?? undefined);
  return read?.days == null ? null : { ...read.days, shownBy: attestedBy(state, project, event) };
}
