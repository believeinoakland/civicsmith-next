// What a case says of the act itself (rule: what is said of the act), and whether anything held shows it any more (rule:
// what no paper shows any more).
import { bounds, localDay } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import { passageText } from "@civicsmith/intake-text";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CarriedInCase } from "@civicsmith/slice-case-checks";
import type { CaseDetermination } from "@civicsmith/slice-case-document";
import type { PieceNamed } from "@civicsmith/slice-content";
import { actCalled, type DeterminationHeld } from "@civicsmith/slice-determinations";
import { entityOf } from "@civicsmith/substrate-entities";
import { type Attestation, datedFactOf, dateGiven, type Event, eventListed } from "@civicsmith/substrate-time";
import { countsIn, isHeld } from "./held.ts";
import type { State } from "./state.ts";
import { zoneOf } from "./successes.ts";

type When = Event["when"];
type Passage = { readonly document: Id<string>; readonly extent: unknown };

/** The event as though it held only those attestations that rest on no document, or on documents that count in the
 *  project: as who sees that project and no other's material reads it. `null` where it holds none such. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
function eventIn(state: State, project: Id<string>, event: Id<string>): Event | null {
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
  return { on: [fact.passage, ...(by.passage === null ? [] : [by.passage])] as readonly Passage[], when: fact.value };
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

/** The first and the last day of a when, in the team's zone; one that is open at an end, by itself. */
function daysOf(state: State, when: NonNullable<When>): string {
  const { earliest, latest } = { earliest: null, latest: null, ...bounds(when) };
  if (earliest === null || latest === null) return canonicalJson(when as unknown as JsonValue);
  const zone = zoneOf(state) ?? when.zone;
  // `latest` is the first instant after it, so the last day is that of the second before.
  const last = `${new Date(Date.parse(latest) - 1000).toISOString().slice(0, 19)}Z`;
  return canonicalJson([earliest, last].map((instant) => localDay(instant, zone)) as unknown as JsonValue);
}

export type ActTold = Pick<CaseDetermination["act"], "what" | "when" | "actedBy">;
/** What a case may say of the act of a determination. `goes` says of a document whether it may go for any rule of it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export function actTold(
  state: State,
  { project, act }: Pick<DeterminationHeld, "project" | "act">,
  can: Pick<CarriedInCase, "asCarried">,
  goes: (document: Id<string>) => boolean,
): ActTold {
  const event = act.event === null ? null : eventIn(state, project, act.event);
  if (event === null) return { what: actCalled({ kind: "other", when: null } as Event), when: null, actedBy: [] };
  const papers = byDocuments(state, project, event);
  /** What a passage gives is told only where the words stand in what travels as they were read: of a word that is
   *  covered nobody can tell whether it was the day or the name. */
  const isCarried = (passage: Passage): boolean => {
    const read = wordsAt(state, passage);
    const its = read === null ? null : can.asCarried(read);
    return its !== null && its !== "waits" && its.words === read?.words;
  };
  // Each is asked of, also after one was refused.
  const going = new Set(
    [...papers].flatMap(([id, { on }]) =>
      on.filter((one) => !goes(one.document)).length === 0 && on.every(isCarried) ? [id] : [],
    ),
  );
  const isHeldBack = [...papers.keys()].some((id) => !going.has(id));

  const given = dateGiven(event);
  const governs = event.attestations.find((one) => one.governs)?.id ?? "";
  const alike = [...papers].find(([id, { when }]) => {
    return given !== null && when !== null && going.has(id) && daysOf(state, when) === daysOf(state, given);
  });
  const isWord = !papers.has(governs) && papers.size === 0;
  const when = given === null ? null : going.has(governs) || isWord ? given : (alike?.[1].when ?? null);

  const { kindBy } = event;
  const isKindTold = kindBy !== null && (papers.has(kindBy) ? going.has(kindBy) : !isHeldBack);

  const its = new Set<string>(act.actors.map(({ id }) => String(id)));
  const actors = event.participants.filter(({ id }) => its.has(id));
  const inPapers = new Set<string>(actors.flatMap((one) => (papers.has(one.attestation) ? [one.entity] : [])));
  const named = actors.filter(({ attestation, entity }) =>
    papers.has(attestation) ? going.has(attestation) : !inPapers.has(entity),
  );
  const labels = named.flatMap(({ entity }) => {
    const read = entityOf(state.given.entities, state.given.whole(), entity);
    return read.ok ? [read.value.label] : [];
  });
  return {
    what: actCalled({ ...event, kind: isKindTold ? event.kind : "other", when }),
    when,
    actedBy: [...new Set(labels)],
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
