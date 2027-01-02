// Which list a norm is read by: the one tied to the norm's own words, as the team holds them, by the active profiles; and
// how the rule and the list's other laws stood on the day of the act, by what counts in the project.
import { type Jurisdiction, type Validity, validAt } from "@civicsmith/found-civil-time";
import { ruleListFor, sameRuleText } from "@civicsmith/found-jurisdictions";
import type { Passage, PortionPath } from "@civicsmith/found-passages";
import { type RuleList, type RuleStands, readList, type Told } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type Instant, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EntityId } from "@civicsmith/substrate-entities";
import { type BindingRead, type BindingTurnsOn, daysToAsk } from "@civicsmith/substrate-norm-binding";
import {
  type InForceAnswer,
  type Norm,
  type NormId,
  normsOfKinds,
  type OverrideHeld,
  roleKinds,
  type VersionInForce,
} from "@civicsmith/substrate-norms";
import { type Line, type LineId, seededOffice } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { actHeld, type Days, dayBeside, isDayBy } from "./act.ts";
import { allCount, areOf } from "./counts.ts";
import { textAt } from "./found.ts";
import { isKeptDay, isKeptFrom, keptOf } from "./kept.ts";
import { onceIn } from "./once.ts";
import {
  ANY_DAY,
  adoptionsHeld,
  boundHeld,
  boundsHeld,
  citedHeld,
  documentsHeld,
  endHeld,
  entityHeld,
  eventHeld,
  forceHeld,
  forceTurnsHeld,
  knownAtHeld,
  knownHeld,
  lineSeenHeld,
  mayEndHeld,
  normHeld,
  overridesHeld,
  partOfHeld,
  portionHeld,
  portionsHeld,
  relatedHeld,
  turnsOnHeld,
  type Uncounted,
  undoneHeld,
  versionHeld,
  versionsHeld,
  withdrawnHeld,
} from "./recorded.ts";
import { type Pair } from "./spelling.ts";
import { idOf, State } from "./state.ts";
import { documentsIn, idsIn, isOutside, zoneOf } from "./then.ts";

export type ListHeld = {
  readonly ref: C.ListRef;
  readonly list: RuleList;
  readonly place: Jurisdiction;
  readonly placeSha: Sha256Hex;
  /** The zone of the list's place, in which its days are. */
  readonly zone: string;
  /** The lines `part_of` with no end recorded that were taken to hold on the act's day (`bodiesOf`). */
  readonly stillPartOf: readonly LineId[];
  /** The documents that show which bodies the office is part of. */
  readonly shownBy: readonly string[];
};

/** The words of a norm, or of its portion, and its citation, by documents that count in the project; none of a norm that is
 *  kept from it. */
function ruleWords(state: State, within: CallContext | null, { project, norm, portion }: Rule) {
  const { norms, whole } = state.given;
  const held = normHeld(state, norm);
  if (!held.ok || isKeptFrom(state, project, norm)) return null;
  const at = portion === null ? null : portionHeld(state, norm, portion as PortionPath);
  if (at !== null && !at.ok) return null;
  const passages = (
    at === null ? held.value.passages.map(({ passage }) => passage) : [at.value.passage]
  ) as readonly Passage<Id<string>>[];
  if (
    passages.length === 0 ||
    !allCount(
      state,
      within,
      project,
      passages.map(({ document }) => document),
    )
  )
    return null;
  const words = passages.map((passage) => textAt(state, passage));
  if (words.some((one) => one === null)) return null;
  const { citation } = held.value;
  return {
    words: words.map((one) => one?.words ?? "").join("\n"),
    citation: portion === null ? citation : `${citation} ${portion}`,
  };
}

/** Whether the whole record holds no passage of a norm's words any more, or of its portion's, and not only none that can
 *  be read now, or that counts in the project; of one that is kept from it nothing is said. */
export function isWordless(state: State, { project, norm, portion }: Rule): boolean {
  const held = normHeld(state, norm);
  if (!held.ok || isKeptFrom(state, project, norm)) return false;
  return portion === null ? held.value.passages.length === 0 : !portionHeld(state, norm, portion as PortionPath).ok;
}

type Body = Parameters<typeof ruleListFor>[1]["bodies"][number];
/** Whether a line counts in the project, by what it rests on, its events by `eventPapers`. */
function lineCounts(state: State, within: CallContext | null, project: string, line: LineId): boolean {
  const seenBy = lineSeenHeld(state, line);
  if (seenBy === null) return false;
  const { documents, events, at } = seenBy;
  const ofEvents = events.flatMap((event) =>
    eventPapers(state, within, project, event, () => (at === null ? [] : [at])),
  );
  return allCount(state, within, project, [...documents, ...ofEvents]);
}
/** The documents that a line rests on, those of its events among them, of those that count in the project. */
function lineDocuments(state: State, within: CallContext | null, project: string, line: LineId): readonly string[] {
  const seenBy = lineSeenHeld(state, line);
  const all =
    seenBy === null ? [] : [...seenBy.documents, ...seenBy.events.flatMap((one) => eventDocuments(state, one))];
  return all.filter((one) => allCount(state, within, project, [one]));
}
type Bound = Validity["valid"]["from"];
const isUnstated = (bound: Bound): boolean =>
  bound === null || (typeof bound === "object" && (bound.value ?? null) === null && (bound.event ?? null) === null);
/** The day a line begins, `null` where it isn't known to the day. */
function beginsOn({ valid }: Line): string | null {
  const { from } = valid.valid as unknown as Validity["valid"];
  const value = typeof from === "object" ? (from?.value ?? from?.at ?? null) : from;
  const day = typeof value === "string" ? value : value?.value;
  return day !== undefined && /^\d{4}-\d{2}-\d{2}/.test(day ?? "") ? (day ?? "").slice(0, 10) : null;
}
const FAR = { value: "9999-12-31", precision: "day" } as const;
/** Of a body's lines `part_of` those that hold on every day the act may have been. One with no end recorded is taken to
 *  hold on where it began by then and none that begins after it, by then, says otherwise: an end that nobody recorded is
 *  not noticed. One that leads to the same body, with no end either, says nothing otherwise, as where each of two offices
 *  found to be one was said to be part of it. It only finds which list reads the norm, and never settles whether that binds. */
function linesThen(state: State, leads: ReturnType<typeof partOfHeld>, days: Days, zone: string) {
  const jurisdiction = state.given.jurisdiction();
  const at = (line: Line, to: Bound, day: string) => {
    const read = line.valid as unknown as Validity;
    const when = { value: day, precision: "day", zone } as const;
    return validAt({ ...read, valid: { ...read.valid, to } }, when, { jurisdiction });
  };
  const endOf = (line: Line): Bound => (line.valid as unknown as Validity).valid.to;
  const isOn = (line: Line, to: Bound) => [days.first, days.last].every((day) => at(line, to, day) === "in");
  return leads.flatMap(({ line, to }) => {
    if (!isUnstated(endOf(line))) return isOn(line, endOf(line)) ? [{ line, to, still: false }] : [];
    const began = beginsOn(line);
    const isFollowed = leads.some(({ line: other, to: its }) => {
      if (other === line || at(other, FAR, days.last) === "out") return false;
      if (its === to && isUnstated(endOf(other))) return false;
      const then = beginsOn(other);
      return began === null || then === null || then > began;
    });
    return isOn(line, FAR) && !isFollowed ? [{ line, to, still: true }] : [];
  });
}
/** The documents that show any line `part_of` by which the office is found to be part of a body, or was once: each line that
 *  counts in the project, whatever days it holds on, at any remove. */
export function partOfDocuments(state: State, within: CallContext | null, { project, office }: Pair) {
  const { organisations, whole } = state.given;
  const all = new Set<EntityId>([office]);
  const documents = new Set<string>();
  for (const body of all) {
    for (const { line, to } of partOfHeld(state, body)) {
      if (!lineCounts(state, within, project, line.id)) continue;
      all.add(to);
      for (const one of lineDocuments(state, within, project, line.id)) documents.add(one);
    }
  }
  return [...documents].sort();
}
/** The bodies whose records a list may name: the office, as it reads today, and each body it is part of on the act's
 *  day, at any remove. A project that has no day for the act has the office alone. */
function bodiesOf(
  state: State,
  within: CallContext | null,
  { project, event, office }: Pick<Pair, "project" | "event" | "office">,
) {
  const { entities, organisations, whole } = state.given;
  const zone = zoneOf(state);
  const days = zone === null ? null : actHeld(state, within, { project, event }, zone).days;
  const still: LineId[] = [];
  const shownBy = new Set<string>();
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  const all = new Set<EntityId>([office]);
  if (zone !== null && days !== null)
    for (const body of all) {
      const leads = partOfHeld(state, body).filter(({ line }) => lineCounts(state, within, project, line.id));
      for (const { line, to, still: isStill } of linesThen(state, leads, days, zone)) {
        if (isStill) still.push(line.id);
        all.add(to);
        for (const one of lineDocuments(state, within, project, line.id)) shownBy.add(one);
      }
    }
  const bodies = [...all].flatMap((body): readonly Body[] => {
    const held = entityHeld(state, body);
    const seeded = seededOffice(organisations, whole(), body);
    return held.ok ? [{ name: held.value.label, seeded: seeded === null ? null : seeded.rule }] : [];
  });
  return { bodies, still, shownBy: [...shownBy] };
}

const lists = new Map<string, ReturnType<typeof readList>>();
/** A shipped list as it is read by its own place's profile. Both are data of the release that never change, and the whole
 *  list is judged at each reading, so it is read once for the two. They are known by their digests: whoever asks for
 *  either is given a copy of their own, so the objects are others each time. A release ships few, and no more is kept. */
function listRead(
  { holds, sha256 }: { readonly holds: Parameters<typeof readList>[0]; readonly sha256: string },
  given: NonNullable<ReturnType<C.PlaceGiven["shipped"]>>,
): ReturnType<typeof readList> {
  const key = `${sha256} ${given.sha256}`;
  const known = lists.get(key) ?? readList(holds, given.place);
  lists.set(key, known);
  return known;
}
/** The list of a norm, or why it has none that could be read by. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export function listOf(
  state: State,
  within: CallContext | null,
  pair: Rule & Pick<Pair, "event">,
): ListHeld | { readonly none: C.NotStated } {
  const rule = ruleWords(state, within, pair);
  if (rule === null) return { none: "words_unread" };
  const { bodies, still: stillPartOf, shownBy } = bodiesOf(state, within, pair);
  const found = ruleListFor(state.given.view(), { ...rule, bodies });
  if (found.found !== "list") return { none: found.found === "none" ? "no_list" : found.found };
  const { list, version, sha256, holds } = found.held;
  const given = state.given.place.shipped((holds as { readonly place: string }).place);
  if (given === null) return { none: "no_list" };
  const read = listRead(found.held, given);
  const zone = (given.place.view.time_zone as { readonly value?: unknown } | null | undefined)?.value;
  if (!read.ok || typeof zone !== "string") return { none: "no_list" };
  const ref = { list, version, sha256: sha256 as Sha256Hex };
  return { ref, list: read.list, place: given.place, placeSha: given.sha256, zone, stillPartOf, shownBy };
}

// ---- how the rule stood ----

const UNDATED: Told = Object.freeze({ reads: "not_known", why: "act_undated" });
const NOT_RECORDED: Told = Object.freeze({ reads: "not_known", why: "not_recorded" });
export const documentsOf = (state: State, norm: string): readonly string[] => {
  const read = documentsHeld(state, norm as NormId);
  return read.ok ? read.value : [];
};
/** The documents by which an event is held: those that its attestations name, and those of the dated facts that attest it,
 *  which it names by the fact alone. One that the event only tells was removed attests it no more, and is none. */
export const eventDocuments = (state: State, event: string): readonly string[] => {
  const [read, cited] = [eventHeld(state, event), citedHeld(state, event)];
  const { removed: _, participantsRemoved: __, ...held } = read.ok ? read.value : {};
  return [...new Set([...documentsIn(held), ...(cited.ok ? cited.value : [])])];
};
/** The documents that an event tells were removed from it. */
// canon:tnxf4b — The removal of cited material is never silent
export const eventRemoved = (state: State, event: string): readonly string[] => {
  const read = eventHeld(state, event);
  return read.ok ? documentsIn([read.value.removed, read.value.participantsRemoved]) : [];
};
/** The documents by which an event counts in a project where it stands behind how a norm holds or binds: those by which it
 *  was known as what names it was recorded (`at`, each instant where several do, of which one is enough; of none that is
 *  kept, those before any joining), and by which it is known still: what was withdrawn or removed since says nothing more.
 *  So neither another event joined into it since nor a later paper takes away what the project had. But its owners go by the
 *  day that the whole record gives it: where those papers don't give that one, or don't all count, it is all of its papers,
 *  by which it doesn't count, or does, as any other thing. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function eventPapers(
  state: State,
  within: CallContext | null,
  project: string,
  event: string,
  at: () => readonly Instant[],
): readonly string[] {
  const all = eventDocuments(state, event);
  const are = (documents: readonly string[]): boolean => areOf(state, within, project, documents);
  // Where all of them count, and nothing is asked of which may go, those are enough.
  if (state.mayGo === null && are(all)) return all;
  return papersThen(state, event, all, at(), are) ?? all;
}
/** Of the papers that attest an event still (`all`), those by which it was known at the first of these instants by which
 *  they are as asked and give the day that the whole record does; `null` by none. */
function papersThen(
  state: State,
  event: string,
  all: readonly string[],
  instants: readonly Instant[],
  are: (documents: readonly string[]) => boolean,
): readonly string[] | null {
  for (const one of instants.length === 0 ? [null] : instants) {
    const known = knownAtHeld(state, event, one)?.filter((document) => all.includes(document)) ?? null;
    if (known !== null && are(known) && isDayBy(state, event, new Set(known))) return known;
  }
  return null;
}
/** When an event was named by what is held of some norms: by a declaration, a relation, an adoption or an override, the last
 *  first; none where it was by nothing whose instant is known here. */
function namedAt(state: State, norms: Iterable<string>, event: string, also: readonly Instant[] = []) {
  const names = (part: unknown) => idsIn(part, "EVT").has(event);
  const each = [...new Set(norms)].flatMap((one): readonly Instant[] => {
    const norm = one as NormId;
    const [held, relations] = [normHeld(state, norm), boundsHeld(state, norm)];
    const overrides = overridesHeld(state, { norm, path: null, date: ANY_DAY });
    return [
      ...(held.ok && names([held.value.period, held.value.basis]) ? [held.value.at] : []),
      ...(relations.ok ? relations.value : []).flatMap(({ effective, at }) => (names(effective) ? [at] : [])),
      ...adoptionsHeld(state, norm).flatMap(({ act, from, at }) => (names([act, from]) ? [at] : [])),
      ...(overrides.ok ? overrides.value : []).flatMap(({ override: { until, at } }) => (names(until) ? [at] : [])),
    ];
  });
  return [...new Set([...also, ...each])].sort((one, other) => Date.parse(other) - Date.parse(one));
}
export const eventBehind: typeof C.eventBehind = (handle, { norms, lines }, are, within) => {
  const state = State.of(handle).during(within ?? null);
  const isSo = (documents: readonly string[]): boolean => are(documents.map(idOf));
  return (event) => {
    const atLines = lines.flatMap((line) => {
      const seenBy = lineSeenHeld(state, line);
      return seenBy?.at != null && seenBy.events.some((one) => one === event) ? [seenBy.at] : [];
    });
    const all = eventDocuments(state, event);
    if (papersThen(state, event, all, namedAt(state, norms, event, atLines), isSo) !== null) return true;
    return citedHeld(state, event).ok && isSo(all);
  };
};
type Rule = Pick<Pair, "project" | "norm" | "portion" | "office">;
/** The same; and, with no portion, whether the act is judged by the whole of it (`asRule`), so that what was done to a part
 *  counts, or it is asked only whether that version stood. */
type Judged = Rule & { readonly asRule?: boolean };
const judged = (rule: Rule): Judged => ({ ...rule, asRule: rule.portion === null });
/** The documents by which the facts are held that bound a norm in time, by the fact's id: of one that goes by an event,
 *  those that `papers` gives of the event too; and none by a norm that is kept from the project. */
function factsOf(
  state: State,
  project: string,
  norm: string,
  papers: (event: string, at: () => readonly Instant[]) => readonly string[],
): ReadonlyMap<string, readonly string[]> {
  const { norms, whole } = state.given;
  const [relations, known] = [boundsHeld(state, norm as NormId), knownHeld(state, norm as NormId)];
  return new Map([
    ...(relations.ok ? relations.value : [])
      .filter(({ from, to }) => ![from, to].some((end) => isKeptFrom(state, project, end.norm)))
      .map(({ id, cites, effective, at }) => {
        const day = effective !== null && "event" in effective ? papers(effective.event, () => [at]) : [];
        return [id as string, [...documentsIn(cites), ...day]] as const;
      }),
    ...(known.ok ? known.value : []).map((one) => [one.id as string, documentsIn(one.source)] as const),
  ]);
}
/** Whether everything that an answer on a norm names rests on documents that count here, and no norm is kept from the project;
 *  a fact that can't be found again doesn't. */
function answerCounts(
  state: State,
  within: CallContext | null,
  { project, norm }: Pick<Rule, "project" | "norm">,
  answer: unknown,
): boolean {
  const facts = [...idsIn(answer, "NRF")];
  const papers = (event: string, at: () => readonly Instant[]) => eventPapers(state, within, project, event, at);
  const held = facts.length === 0 ? null : factsOf(state, project, norm, papers);
  const norms = [norm, ...idsIn(answer, "STD")];
  return (
    facts.every((fact) => held?.has(fact) === true) &&
    ![...idsIn(answer, "STD")].some((one) => isKeptFrom(state, project, one)) &&
    allCount(state, within, project, [
      ...documentsIn(answer),
      ...facts.flatMap((fact) => held?.get(fact) ?? []),
      ...[...idsIn(answer, "STD")].flatMap((one) => documentsOf(state, one)),
      ...[...idsIn(answer, "EVT")].flatMap((event) => papers(event, () => namedAt(state, norms, event))),
    ])
  );
}
/** What says from when a version stood: its stated start, and the two captures that it rests on; either is enough. */
const startOf = ({ period: { start }, basis }: Norm) => [
  ...(start.stated ? [start] : []),
  ...(basis !== null && "captures" in basis ? [basis] : []),
];
/** The documents by which it is told when a version starts. */
function startDocuments(state: State, norm: NormId): readonly string[] {
  const held = normHeld(state, norm);
  const start = held.ok ? startOf(held.value) : [];
  return [...documentsIn(start), ...[...idsIn(start, "EVT")].flatMap((event) => eventDocuments(state, event))];
}
/** Whether something that counts here says from when a version stood, where anything does. Of its stated start and its
 *  captures, that one which doesn't count is passed over (`uncountedOf`). */
function startCounts(state: State, within: CallContext | null, project: Rule["project"], norm: Norm): boolean {
  const start = startOf(norm);
  return start.length === 0 || start.some((one) => answerCounts(state, within, { project, norm: norm.id }, one));
}
/** Whether a version's own answer counts here, with the bounds that it goes by and doesn't name: of several records or
 *  later versions that each give it, one is enough. */
function aloneCounts(
  state: State,
  within: CallContext | null,
  rule: Pick<Rule, "project" | "norm">,
  read: VersionInForce,
): boolean {
  const counts = (answer: unknown) => answerCounts(state, within, rule, answer);
  const { answer, knownThrough, laterVersions } = read;
  const { reason } = answer;
  const held = normHeld(state, rule.norm);
  if (!held.ok) return false;
  const isStarted = (one: Norm) => startCounts(state, within, rule.project, one);
  if ("excludedBy" in reason && reason.boundBy === null)
    return reason.excludedBy === "end" ? counts(held.value.period.end) : isStarted(held.value);
  if (answer.answer === "in_force" && !isStarted(held.value)) return false;
  return (
    (knownThrough.length === 0 ? counts(reason) : knownThrough.some(({ source }) => counts(source))) &&
    (laterVersions.length === 0 || laterVersions.some((one) => counts(one.id) && isStarted(one)))
  );
}

/** What counts for nothing here of all by which these norms may have ended, moved or given way, and of what took back the
 *  votes by which they were enacted, ended or overridden, as it is asked of their owner (`uncounted` of `InForceAsk`): each
 *  by its own papers, an event by those that give its day. A version stands by those of its text: what alone gives its
 *  first day is named by itself, so that one whose text counts may have begun on any day. What gives the first day of one
 *  of these norms itself is named only where something else that counts gives it too: without either, that isn't told here
 *  at all (`startCounts`). A record that one of them was known to be in force is named by itself, or that it is held would
 *  show in why nothing is known. A norm kept from the project counts for nothing whatever its papers, with all that names it
 *  (`keptOf`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function uncountedOf(
  state: State,
  within: CallContext | null,
  project: Rule["project"],
  norms: readonly NormId[],
): Uncounted {
  const versions = (all: readonly (NormId | null | undefined)[]) =>
    all.flatMap((one) => (one == null ? [] : [{ id: one, documents: documentsOf(state, one) }]));
  const started = (norm: NormId) => {
    const held = normHeld(state, norm);
    return !held.ok || !startCounts(state, within, project, held.value)
      ? []
      : startOf(held.value).flatMap((one) => [
          ...documentsIn(one).map((id) => ({ id, documents: [id] })),
          ...[...idsIn(one, "EVT")].map((id) => ({ id, documents: null })),
        ]);
  };
  const known = (norm: NormId) => {
    const held = knownHeld(state, norm);
    return (held.ok ? held.value : [])
      .filter(({ withdrawn }) => withdrawn === null)
      .map(({ id, source }) => ({ id, documents: documentsIn(source) }));
  };
  const isKept = (norm: string) => isKeptFrom(state, project, norm);
  const all = norms.flatMap((norm) => [
    ...mayEndHeld(state, norm).filter((one) => !isKeptDay(one, isKept)),
    ...(isKept(norm) ? [] : [...started(norm), ...known(norm)]),
    ...undoneHeld(state, norm).flatMap(({ relation, event, documents, next, link }) => [
      { id: relation, documents },
      { id: event, documents: null },
      ...versions([next, link]),
    ]),
  ]);
  const kept = keptOf(state, project, [...norms, ...([...idsIn(all, "STD")] as NormId[])]);
  const naming = [...norms, ...idsIn(all, "STD")];
  const papersOf = (event: string) => eventPapers(state, within, project, event, () => namedAt(state, naming, event));
  const isLost = ({ id, documents }: { readonly id: string; readonly documents: readonly string[] | null }) =>
    kept.has(id) || !allCount(state, within, project, documents ?? papersOf(id));
  return new Set([...kept, ...all.filter(isLost).map(({ id }) => id)]);
}

/** Whether what may end an override has come, by what counts here: an event, or a later version of the norm that overrides,
 *  one of which that doesn't count here is as none (`null`). Where only a paper that doesn't count gives its day, that isn't
 *  known. */
function cameHere(
  state: State,
  within: CallContext | null,
  rule: Rule,
  { by, ended }: OverrideHeld["ends"][number],
  over: Norm | null,
): OverrideHeld["ends"][number]["ended"] | null {
  const counts = (answer: unknown) => answerCounts(state, within, rule, answer);
  const later = by.startsWith("STD-") ? normHeld(state, by as NormId) : null;
  if (later === null) return counts(by) ? ended : "undetermined";
  if (!counts(by)) return null;
  // One that the norm itself took the place of ended nothing, whatever its day.
  if (over?.supersedes === by) return ended;
  // Of one whose start isn't stated, its end may say that it isn't the later.
  const its = later.ok ? later.value : null;
  return its !== null &&
    startCounts(state, within, rule.project, its) &&
    counts(its.period.start.stated ? null : its.period.end)
    ? ended
    : "undetermined";
}
/** Each override on a day that counts here by its own letter, isn't over by what counts here and reaches what is asked of a
 *  norm, or may; whomever its own norm binds. `isUnsure`: its end or its own force isn't known, or whether it reaches all
 *  that is asked, as one of a part of it doesn't, which its owner says by `own`; and so of a norm whose text doesn't count,
 *  unless a paper that does says that it wasn't in force. */
function standingOver(state: State, within: CallContext | null, rule: Judged, date: string) {
  const { project, norm, portion, office, asRule = false } = rule;
  if (portion === null && !asRule) return [];
  const uncounted = uncountedOf(state, within, project, [norm, ...overriders(state, rule)]);
  const read = overridesHeld(state, { norm, path: portion as PortionPath | null, date }, uncounted);
  return (read.ok ? read.value : [])
    .filter(({ override }) => answerCounts(state, within, rule, override.cites))
    .flatMap(({ override: { by }, own: told, ends }) => {
      const its = { project, norm: by.norm, portion: by.path, office };
      const isRead = answerCounts(state, within, rule, by.norm);
      const own = isRead ? (aloneOn(state, within, its, date)?.answer ?? "undetermined") : told;
      const over = normHeld(state, by.norm);
      const ended = ends.map((one) => cameHere(state, within, rule, one, over.ok ? over.value : null));
      if (own === "not_in_force" || ended.includes("yes")) return [];
      return [{ by, isUnsure: [told, own, ...ended].includes("undetermined") }];
    });
}
/** Each of these that may displace the rule for the office: whether it is `on`, or `unsure`, since that isn't known, or not
 *  whether the overriding norm binds the office. One by a norm that the office is outside of displaces nothing for it,
 *  whomever else it holds for. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
function displacing(state: State, within: CallContext | null, rule: Judged, date: string) {
  const { project, office } = rule;
  return standingOver(state, within, rule, date).flatMap(({ by, isUnsure }) => {
    const { reads } = bindsOn(state, within, { project, norm: by.norm, portion: by.path, office }, date);
    if (reads === "no") return [];
    return [{ by, is: isUnsure || reads === "not_known" ? ("unsure" as const) : ("on" as const) }];
  });
}
/** What displaces a portion on a day, of the overrides that count here alone; one of which that isn't known leaves it
 *  undetermined. */
function displacedOn(state: State, within: CallContext | null, rule: Judged, date: string): InForceAnswer | null {
  const standing = displacing(state, within, rule, date);
  const on = standing.find(({ is }) => is === "on") ?? standing.find(({ is }) => is === "unsure");
  if (on === undefined) return null;
  // A norm whose text doesn't count here isn't named.
  const named = answerCounts(state, within, rule, on.by.norm) ? on.by.norm : rule.norm;
  return on.is === "on"
    ? { answer: "overridden", reason: { overriddenBy: on.by }, version: rule.norm }
    : { answer: "undetermined", reason: { noVersionDecides: [named] }, version: null };
}
/** What had ended a version, or a portion of it, by a day, or moved it to another place, as its owner judges it (`endOn`), by
 *  what counts here alone (`uncountedOf`). */
// canon:xhmky6 — Portion, of an instrument
function endHere(
  state: State,
  within: CallContext | null,
  { project, norm, portion, asRule = false }: Omit<Judged, "office">,
  date: string,
): InForceAnswer | null {
  const uncounted = uncountedOf(state, within, project, [norm]);
  const told = endHeld(state, { norm, path: portion as PortionPath | null, date, asRule }, uncounted);
  return told.ok ? told.value : null;
}
/** Whether an event took back one by which a norm was enacted or at which it starts, and not one that ended it. */
function isOfEnactment(state: State, norm: NormId, by: string): boolean {
  const held = normHeld(state, norm);
  if (!held.ok) return false;
  const { period, basis } = held.value;
  const enactment = basis !== null && "enactment" in basis ? basis.enactment : null;
  const events = [period.start, enactment].flatMap((one) => (one !== null && "event" in one ? [one.event] : []));
  return undoneHeld(state, events).some(({ event }) => event === by);
}
/** What a version, or the portion of it, answers on a day by what bounds it alone and counts here, `null` where that can't
 *  be told; no other version of it is asked, and no override. The one place where a version's own answer is taken from the
 *  whole record: whatever is said here of whether one was in force goes by this. Of a portion that was withdrawn it isn't
 *  known, but where the whole wasn't in force; and that it was withdrawn is told only where its own papers count. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function aloneOn(
  state: State,
  within: CallContext | null,
  rule: Omit<Judged, "office">,
  date: string,
): InForceAnswer | null {
  const path = rule.portion as PortionPath | null;
  const gone = path === null ? null : withdrawnHeld(state, rule.norm, path);
  if (path !== null && gone !== null) {
    const whole = aloneOn(state, within, { project: rule.project, norm: rule.norm, portion: null }, date);
    if (whole === null || whole.answer === "not_in_force") return whole;
    return allCount(state, within, rule.project, gone)
      ? { answer: "undetermined", reason: { provisionWithdrawn: path }, version: null }
      : null;
  }
  const uncounted = uncountedOf(state, within, rule.project, [rule.norm]);
  const alone = versionHeld(state, { norm: rule.norm, path: null, date }, uncounted);
  if (!alone.ok) return null;
  const { knownThrough } = alone.value;
  let { answer: told } = alone.value;
  const undone = "takenBackBy" in told.reason ? told.reason.takenBackBy : null;
  // A letter that counts says that the vote was taken back, and by an event that doesn't: that one isn't named.
  if (undone !== null && uncounted.has(undone)) told = { ...told, reason: { noVersionDecides: [rule.norm] } };
  // By an event of which no paper that counts here gives the day it may have ended on any; that one isn't named either.
  if ("eventUndated" in told.reason && uncounted.has(told.reason.eventUndated))
    return endHere(state, within, rule, date);
  // Of several records by which it was known in force, one that counts here is named.
  const known = knownThrough.find(({ source }) => answerCounts(state, within, rule, source));
  const answer = known === undefined ? told : { ...told, reason: { knownThrough: known.id } };
  const isCounted = aloneCounts(state, within, rule, { ...alone.value, answer: told });
  if ("excludedBy" in answer.reason && answer.reason.excludedBy === "end") {
    // The whole may have ended as this portion of it was moved; and where a paper that doesn't count here ended it, one
    // that does may have too.
    const ended = endHere(state, within, rule, date);
    if (isCounted) return ended?.answer === "undetermined" ? ended : answer;
    return ended?.answer === "not_in_force" ? ended : null;
  }
  if (!isCounted) return null;
  if (answer.answer === "not_in_force") return answer;
  // What was taken back may be an end that only a paper which doesn't count here tells of.
  if (undone !== null && !isOfEnactment(state, rule.norm, undone)) {
    const ended = endHere(state, within, rule, date);
    return ended === null || ended.answer === "not_in_force" ? ended : answer;
  }
  // That it is in force names no relation, of which a paper that doesn't count here may give the day.
  const ended = endHere(state, within, rule, date);
  return ended?.answer === "not_in_force" || answer.answer === "in_force" ? (ended ?? answer) : answer;
}
/** The same with the overrides of the portion, as far as they count here and hold for the office. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
function versionOn(state: State, within: CallContext | null, rule: Judged, date: string): InForceAnswer | null {
  const alone = aloneOn(state, within, rule, date);
  // Nor does an override tell that a provision stood which was withdrawn.
  return alone === null ||
    alone.answer === "not_in_force" ||
    "textNotHeld" in alone.reason ||
    "provisionWithdrawn" in alone.reason
    ? alone
    : (displacedOn(state, within, rule, date) ?? alone);
}
/** The versions of a norm's instrument that count here, itself among them: each that the record holds, one too that the whole
 *  record has never in force, since what says that of it may not count here. An entry held by its citation alone gives way to
 *  the version that was found, where that one counts. */
// canon:3nfd2b — Norms that share an instrument key are its versions
// canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
function versionsHere(state: State, within: CallContext | null, rule: Rule): readonly NormId[] {
  const { norm } = rule;
  const keyOf = (one: NormId): string | null => {
    const read = normHeld(state, one);
    return read.ok && "key" in read.value.instrument ? read.value.instrument.key : null;
  };
  const key = keyOf(norm);
  if (key === null) return [norm];
  const others = versionsHeld(state, norm).filter(
    (one) => keyOf(one) === key && answerCounts(state, within, rule, one),
  );
  const mine = [norm, ...others];
  const isReplaced = (one: NormId): boolean => {
    const read = normHeld(state, one);
    if (!read.ok || read.value.held.state === "text") return false;
    const { supersededBy } = read.value;
    return supersededBy !== null && mine.includes(supersededBy);
  };
  return mine.filter((one) => !isReplaced(one));
}
/** What the versions that count here come to together on a day, each by what counts here, as the norm's owner has it of all
 *  that it holds. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
// canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
function amongHere(state: State, within: CallContext | null, rule: Judged, date: string): InForceAnswer | null {
  const { norm, portion } = rule;
  const each = versionsHere(state, within, rule).map((one) => {
    const holds = one === norm || portion === null || portionHeld(state, one, portion as PortionPath).ok;
    const its = { ...rule, norm: one, portion: holds ? portion : null, asRule: holds && rule.asRule === true };
    return { one, holds, answer: versionOn(state, within, its, date) };
  });
  const standing = each.filter(({ answer }) => answer?.answer !== "not_in_force");
  const [first] = standing;
  if (first === undefined) return each.find(({ one }) => one === norm)?.answer ?? each.at(-1)?.answer ?? null;
  if (each.length === 1) return first.answer;
  const covers = ({ answer }: (typeof each)[number]) => answer !== null && answer.answer !== "undetermined";
  const covering = standing.filter(covers);
  if (standing.length === 1 && first.answer !== null) {
    // A version in force that doesn't hold the portion doesn't decide of it; and a law that was moved or taken back says so.
    const { reason } = first.answer;
    const isMoved = first.one === norm && ("movedBy" in reason || "takenBackBy" in reason);
    if (covers(first) ? first.holds : isMoved) return first.answer;
  }
  const unsure = standing.filter((one) => !covers(one));
  const ids = (all: typeof each) => all.map(({ one }) => one);
  const reason =
    covering.length > 1 ? { versionsCover: ids(covering) } : { noVersionDecides: ids([...covering, ...unsure]) };
  return { answer: "undetermined", reason, version: null };
}
const saysAlike = (one: InForceAnswer, other: InForceAnswer): boolean => {
  const saidBy = ({ reason, version }: InForceAnswer) => canonicalJson([reason, version] as unknown as JsonValue);
  return one.answer === other.answer && (one.answer === "undetermined" || saidBy(one) === saidBy(other));
};
/** How a norm, or a portion of it, stood on a day for the office, by what counts here: what is worked out of that alone, and
 *  the norm's own answer only where it says the same and names nothing else. `null` where the version's own can't be told. */
export function forceOn(state: State, within: CallContext | null, named: Rule, date: string): InForceAnswer | null {
  const rule = judged(named);
  const { norm, portion, asRule = false } = rule;
  if (isKeptFrom(state, rule.project, norm)) return null;
  const uncounted = uncountedOf(state, within, rule.project, [norm]);
  const read = forceHeld(state, { norm, path: portion as PortionPath | null, date, asRule }, uncounted);
  if (!read.ok) return null;
  const told = read.value;
  const own = aloneOn(state, within, rule, date);
  if (own === null) return null;
  // One that by what counts here had ended, or not begun, isn't in force whatever stood in its place.
  const isOut = own.answer === "not_in_force" && forceTold(told, norm).reads === "no";
  const here = isOut ? own : amongHere(state, within, rule, date);
  // A relation that counts here and by which the owner has it ended ends it, though nothing here had found that.
  const isEnded = "excludedBy" in told.reason && told.reason.boundBy !== null;
  const isSo = here !== null && (isOut || isEnded || saysAlike(told, here));
  return isSo && answerCounts(state, within, rule, [told.reason, told.version]) ? told : here;
}
export const forceTold = (answer: InForceAnswer | null, norm: string): Told => {
  if (answer === null) return NOT_RECORDED;
  if (answer.answer === "undetermined")
    return { reads: "not_known", why: Object.keys(answer.reason)[0] ?? "undetermined" };
  const isIt = answer.version === null || answer.version === norm;
  return { reads: answer.answer !== "not_in_force" && isIt ? "yes" : "no" };
};
/** What the answers of several days come to, two by two: the one all give, or not known. */
export const onBoth = (first: Told, last: Told): Told => {
  if (first.reads === "not_known") return first;
  if (last.reads === "not_known") return last;
  return first.reads === last.reads ? first : { reads: "not_known", why: "act_undated" };
};
/** What the days' answers come to together. No further day is asked once they come to nothing known, which the rest can't
 *  change. */
export function overDays(on: readonly string[], tell: (date: string) => Told): Told {
  let all: Told | null = null;
  for (const date of on) {
    const told = tell(date);
    all = all === null ? told : onBoth(all, told);
    if (all.reads === "not_known") break;
  }
  return all ?? UNDATED;
}

/** Each relation by which another norm takes one in, by the norm that does and the documents that show it. */
function takenInBy(state: State, norm: NormId) {
  const { incorporates } = roleKinds(state.given.norms);
  const read = relatedHeld(state, norm);
  return (read.ok ? read.value : [])
    .filter(({ kind, to }) => kind === incorporates && to.norm === norm)
    .map(({ from, cites }) => ({ by: from.norm, documents: documentsIn(cites) }));
}
/** Whether it is known here that no later version of a norm had begun by the day. It isn't of one that
 *  counts here and whose start only a paper that doesn't count gives, unless it is known how that one stood then. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
function laterKnown(state: State, within: CallContext | null, rule: Rule, date: string): boolean {
  const held = normHeld(state, rule.norm);
  if (!held.ok) return false;
  const { supersededBy } = held.value;
  const others = new Set([...versionsHere(state, within, rule), ...(supersededBy === null ? [] : [supersededBy])]);
  others.delete(rule.norm);
  return [...others].every(
    (by) =>
      cameHere(state, within, rule, { by, ended: "no" }, held.value) !== "undetermined" ||
      aloneOn(state, within, { project: rule.project, norm: by, portion: null }, date) !== null,
  );
}
/** Whether what a law says of the norm by one of its sections, or an act that adopted it, is so on the day by what counts here
 *  too: that it was in force, that it had ended, or that nothing is a sign of an end. What the whole record leaves open is
 *  no firmer here. */
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
function saysHere(
  state: State,
  within: CallContext | null,
  { project, office }: Pick<Rule, "project" | "office">,
  { norm, path }: BindingTurnsOn["provisions"][number],
  date: string,
): boolean {
  const its = { project, office, norm, portion: path, asRule: path === null };
  const uncounted = uncountedOf(state, within, project, [norm]);
  const read = versionHeld(state, { norm, path, asRule: its.asRule, date }, uncounted);
  if (!read.ok) return false;
  const { answer, ended } = read.value;
  if (ended === "not_known") return true;
  const own = () => aloneOn(state, within, its, date)?.answer;
  if (ended === "yes" || answer.answer === "not_in_force") return own() === "not_in_force";
  if (answer.answer === "in_force" && own() !== "in_force") return false;
  if (!laterKnown(state, within, its, date)) return false;
  // By an event that no paper gives a day the owner knew of no end yet; by one whose day only a paper that doesn't count
  // here gives, that isn't known here.
  const sign = endHere(state, within, its, date);
  const hasSign = sign !== null && !("eventUndated" in sign.reason);
  return !hasSign && standingOver(state, within, its, date).length === 0;
}
/** What the norm's owner answers on a day of whether it binds the office, with nothing else in the record than what counts
 *  here; `null` where it answers nothing, or that can't be told. What doesn't count is left out: each fact and each line by
 *  the document it was read in, the events that these go by, each relation by which a vote was taken back by its own letter,
 *  and the laws that impose the norm, the acts that adopted it
 *  and the norms that lead to it, by their own and by what shows that they do; and so is one of the norms, that one among
 *  them, which stood otherwise on the day by what counts here (`aloneOn`), or whose section that says so did (`saysHere`):
 *  that one says nothing itself (`silent`), and still counts for how the others stood.
 *  What a letter that counts tells of an act or an event that is left out, its day alone being unknown, the owner has by
 *  itself (`bindsWithout`): an adoption, a reliance, a line, another edition's adoption, or that a vote was taken back; but of
 *  one that names a norm kept from the project it has nothing (`keptOf`). */
export function boundOn(
  state: State,
  within: CallContext | null,
  { project, norm, portion, office }: Rule,
  date: string,
): BindingRead | null {
  const leads = turnsOnHeld(state, norm, office);
  if (!leads.ok || isKeptFrom(state, project, norm)) return null;
  const counts = (documents: readonly string[]) => allCount(state, within, project, documents);
  const isHere = (one: NormId) => !isKeptFrom(state, project, one) && counts(documentsOf(state, one));
  const saying = leads.value.flatMap(({ provisions }) => provisions);
  const isTold = (one: NormId): boolean => {
    const its = saying.filter((provision) => provision.norm === one);
    if (its.length === 0 && !leads.value.some((lead) => lead.norm === one)) return true;
    const read = versionHeld(state, { norm: one, path: null, date }, uncountedOf(state, within, project, [one]));
    const own = aloneOn(state, within, { project, norm: one, portion: null }, date);
    return (
      read.ok &&
      own?.answer === read.value.answer.answer &&
      its.every((provision) => saysHere(state, within, { project, office }, provision, date))
    );
  };
  const taking = leads.value.flatMap((lead) => takenInBy(state, lead.norm));
  const isLeft = (one: NormId): boolean => {
    const its = taking.filter(({ by }) => by === one);
    const isAlso = one === norm || leads.value.some(({ laws }) => laws.includes(one));
    return !isAlso && its.length > 0 && !its.some(({ documents }) => counts(documents));
  };
  const norms = new Set(leads.value.flatMap((lead) => [lead.norm, ...lead.laws]));
  const held = [...norms].filter((one) => isHere(one) && !isLeft(one));
  const doubted = held.filter((one) => !isTold(one));
  // A line counts by the document it was read in: of one whose event doesn't, only the day isn't known.
  const seen = new Map(
    leads.value.flatMap(({ lines }) => lines.map((line) => [line, lineSeenHeld(state, line as LineId)] as const)),
  );
  const events = new Set([
    ...leads.value.flatMap(
      (lead) => [...lead.events, ...lead.reversals.map(({ event }) => event)] as readonly string[],
    ),
    ...[...seen.values()].flatMap((by) => by?.events ?? []),
  ]);
  const atLines = (event: string) =>
    [...seen.values()].flatMap((by) => (by?.events.some((one) => one === event) === true ? (by.at ?? []) : []));
  const papersOf = (event: string) =>
    eventPapers(state, within, project, event, () => namedAt(state, norms, event, atLines(event)));
  const kept = keptOf(state, project, [
    ...norms,
    // Another edition of one, whose adoption is a sign that an earlier one ended, may have been adopted by such a norm too.
    ...([...norms].flatMap((one) => [...idsIn(mayEndHeld(state, one), "STD")]) as NormId[]),
  ]);
  const without = new Set<string>([
    ...[...norms].filter((one) => !isHere(one)),
    ...kept,
    ...[...seen].flatMap(([line, by]) => (by !== null && counts(by.documents) ? [] : [line])),
    ...[...events].filter((event) => !counts(papersOf(event))),
    ...leads.value.flatMap(({ facts, reversals }) => [
      ...facts.filter(({ fact, document }) => !kept.has(fact) && !counts([document])).map(({ fact }) => fact),
      ...reversals.filter(({ documents }) => !counts(documents)).map(({ relation }) => relation),
    ]),
    // Where the version that the later vote enacted doesn't count here, nothing here tells what that vote left of this one.
    ...uncountedOf(state, within, project, held),
  ]);
  const silent = new Set([...[...norms].filter(isLeft), ...doubted]);
  const read = boundHeld(state, { norm, path: portion as PortionPath | null, body: office, date }, without, silent);
  if (!read.ok || read.value.answer !== "benchmark") return read.ok ? read.value : null;
  // That nothing binds it is told only where no norm that was left out for how it stood may.
  const mayBind = read.value.restsOn.some((one) => !("outside" in one || "benchmark" in one || "kindDefault" in one));
  return doubted.length > 0 && mayBind ? null : read.value;
}
function bindsOn(...of: Parameters<typeof boundOn>): Told {
  const read = boundOn(...of);
  return read === null ? NOT_RECORDED : bindsTold(read);
}
/** Of a norm that an office is recorded as outside, the record shows that it doesn't reach the office. A benchmark by a
 *  member's declaration alone settles nothing: another team may hold the adoption that this one lacks. */
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
const bindsTold = (read: BindingRead): Told =>
  read.answer === "binds"
    ? { reads: "yes" }
    : read.answer === "undetermined"
      ? { reads: "not_known", why: read.why }
      : isOutside(read)
        ? { reads: "no" }
        : { reads: "not_known", why: "benchmark_declared" };

/** What overrode the portion on a day: each by the key the list gives that law, and `null` where it can't be told. The
 *  answer names one alone, and another beside it may be one that the list doesn't name: that one overrides it whatever
 *  comes of an override that isn't known. */
function overridingOn(
  state: State,
  within: CallContext | null,
  rule: Rule,
  list: RuleList,
  date: string,
): RuleStands["overriding"] {
  const answer = forceOn(state, within, rule, date);
  if (answer === null || answer.answer === "undetermined") return null;
  if (!("overriddenBy" in answer.reason)) return [];
  const all = displacing(state, within, judged(rule), date);
  const on = all.filter(({ is }) => is === "on").map(({ by }) => by);
  const { norms, whole } = state.given;
  const each = [answer.reason.overriddenBy, ...on].map((by) => {
    const [held, at] = [normHeld(state, by.norm), portionHeld(state, by.norm, by.path)];
    const said = at.ok ? textAt(state, at.value.passage as Passage<Id<string>>) : null;
    // Of a law whose words can't be read it isn't known whether the list names it.
    if (!held.ok || said === null) return null;
    const isLaw = ({ text, printings }: RuleList["laws"][number]) =>
      [text, ...printings].some((words) => sameRuleText(words, said.words));
    return { law: list.laws.find(isLaw)?.law ?? null, citation: held.value.citation };
  });
  const told = each.filter((one) => one !== null);
  const isTold = told.length === each.length && on.length === all.length;
  return !isTold && !told.some(({ law }) => law === null)
    ? null
    : told.filter((one, n) => told.findIndex((other) => sameLaw(one, other)) === n);
}
type Overriding = NonNullable<RuleStands["overriding"]>[number];
const sameLaw = (one: Overriding, other: Overriding): boolean =>
  one.law === other.law && one.citation === other.citation;

/** The kinds of norm that another law of a list may be. */
const LAWS = ["statute", "regulation", "ordinance", "court", "agency"] as const;
const PAGE = 500;
/** The norms that the team holds of a citation's numbers, by which few are read for their words. */
function lawsCited(state: State, citation: string): readonly Norm[] {
  const numbers = citation.match(/\d+/g) ?? [];
  return onceIn(state, null, "held laws", () =>
    LAWS.flatMap((kind) => {
      const all: Norm[] = [];
      let after: NormId | null = null;
      do {
        const page = normsOfKinds(state.given.norms, state.given.whole(), { kinds: [kind], after, limit: PAGE });
        if (!page.ok) return all;
        all.push(...page.value.items);
        after = page.value.next as NormId | null;
      } while (after !== null);
      return all;
    }),
  ).filter((norm) => numbers.every((one) => norm.citation.includes(one)));
}
/** Each norm or portion that holds a law of the list whole, by its words alone, as the rule itself is found. */
export function holdingLaw(
  state: State,
  within: CallContext | null,
  { project, office }: Pick<Rule, "project" | "office">,
  law: RuleList["laws"][number],
): readonly Rule[] {
  const { norms, whole } = state.given;
  return lawsCited(state, law.citation).flatMap(({ id }) => {
    const portions = portionsHeld(state, id);
    // One that was withdrawn and entered again is listed twice.
    return [null, ...new Set(portions.ok ? portions.value.map(({ path }) => path) : [])]
      .map((portion) => ({ project, norm: id, portion, office }) as Rule)
      .filter((rule) => {
        const read = ruleWords(state, within, rule);
        return read !== null && [law.text, ...law.printings].some((words) => sameRuleText(words, read.words));
      });
  });
}
/** Each norm by which a rule, or any portion of a whole one, is overridden, whenever that is. */
function overriders(state: State, { norm, portion }: Pick<Rule, "norm" | "portion">): readonly NormId[] {
  const read = overridesHeld(state, { norm, path: portion as PortionPath | null, date: ANY_DAY });
  return [...new Set((read.ok ? read.value : []).map(({ override }) => override.by.norm))];
}
/** The days of an act on which it is asked how a rule stood for the office: whether it was in force, or overridden, may turn
 *  between the first and the last too, and so may whether a norm that overrides it binds the office (`daysToAsk`). Where
 *  there is one, the day before each is asked too: an adoption of it, whose start is no such day, only ever begins to
 *  bind, and so shows at the end of the stretch it falls in. They tell of what others may not see: none is kept or told,
 *  nor how many there are. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
// canon:2fvj3r — Expunging
export function daysInForce(state: State, rule: Omit<Rule, "project">, days: Days): readonly string[] {
  if (days.first === days.last) return [days.first];
  const { norm, portion } = rule;
  const turns = forceTurnsHeld(state, { norm, path: portion as PortionPath | null, asRule: portion === null });
  const by = overriders(state, rule);
  const binding = by.flatMap((one) => {
    const leads = turnsOnHeld(state, one, rule.office);
    return leads.ok ? leads.value : [];
  });
  const force = turns.ok ? turns.value.days : [];
  return daysToAsk(days, [
    { days: force },
    { days: by.length === 0 ? [] : force.map((day) => dayBeside(day, -1)) },
    ...binding,
  ]);
}
/** Whether a rule was in force on the act's days. One that was overridden stood, and another applied in its place
 *  (`overriding`): where that is so on some of the days alone, how it stood isn't known. One that stood on none of them,
 *  another version being in its place, isn't touched by what overrode that one. */
function forceOver(state: State, within: CallContext | null, rule: Rule, days: Days): Told {
  const isOver = new Set<boolean>();
  const told = overDays(daysInForce(state, rule, days), (date) => {
    const answer = forceOn(state, within, rule, date);
    isOver.add(answer?.answer === "overridden");
    return forceTold(answer, rule.norm);
  });
  return told.reads === "yes" && isOver.size > 1 ? { reads: "not_known", why: "act_undated" } : told;
}
/** Whether another law of the list was in force: by each norm held in its words, which must agree. */
function lawTold(
  state: State,
  within: CallContext | null,
  pair: Pair,
  law: RuleList["laws"][number],
  days: Days,
): Told {
  const told = holdingLaw(state, within, pair, law).map((rule) => forceOver(state, within, rule, days));
  return told.length === 0 ? NOT_RECORDED : told.reduce(onBoth);
}

/** The days of an act on which it is asked whether a norm bound the office: whether it did may turn between the first and the
 *  last too, by what the office was part of, or was outside, for a while (`daysToAsk`). */
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
export function daysBinding(state: State, { norm, office }: Pair, days: Days): readonly string[] {
  const leads = days.first === days.last ? null : turnsOnHeld(state, norm, office);
  return leads?.ok ? daysToAsk(days, leads.value) : [...new Set([days.first, days.last])];
}
/** Whether a rule was in force and bound the office on the act's days, whatever list it has or lacks. */
export function stoodThen(
  state: State,
  within: CallContext | null,
  pair: Pair,
  days: Days | null,
): Pick<RuleStands, "inForce" | "binds"> {
  if (days === null) return { inForce: UNDATED, binds: UNDATED };
  return {
    inForce: forceOver(state, within, pair, days),
    binds: overDays(daysBinding(state, pair, days), (date) => bindsOn(state, within, pair, date)),
  };
}
/** What overrode the rule on every one of the act's days, `null` where two of them differ or one isn't known. */
function overridingThen(
  state: State,
  within: CallContext | null,
  pair: Pair,
  list: RuleList,
  days: Days,
): RuleStands["overriding"] {
  let all: RuleStands["overriding"] = null;
  for (const [n, date] of daysInForce(state, pair, days).entries()) {
    const over = overridingOn(state, within, pair, list, date);
    if (over === null || (n > 0 && JSON.stringify(over) !== JSON.stringify(all))) return null;
    all = over;
  }
  return all;
}
/** How the rule stood on the day of the act. Where the act has no day that counts, nothing of it is known. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export function standsThen(
  state: State,
  within: CallContext | null,
  pair: Pair,
  { list }: ListHeld,
  days: Days | null,
): RuleStands {
  const lawOn = (law: RuleList["laws"][number]) => (days === null ? UNDATED : lawTold(state, within, pair, law, days));
  return {
    ...stoodThen(state, within, pair, days),
    overriding: days === null ? null : overridingThen(state, within, pair, list, days),
    laws: Object.fromEntries(list.laws.map((law) => [law.law, lawOn(law)])),
  };
}

/** The documents by which it is told in a project when a norm held: of its words, of the bounds and the copy that it was declared with,
 *  of each fact that bounds it, of the events that any of these names, and of what took back a vote that enacted it, or
 *  ended it or an override of it; none of a norm kept from it, nor of what such a one does. */
function timeDocuments(state: State, project: string, norm: string): readonly string[] {
  const isKept = (one: string) => isKeptFrom(state, project, one);
  const { norms, whole } = state.given;
  const held = normHeld(state, norm as NormId);
  const relations = boundsHeld(state, norm as NormId);
  const { period = null, copy = null, basis = null } = held.ok ? held.value : {};
  const acting = (relations.ok ? relations.value : []).filter(({ from, to }) => !isKept(from.norm) && !isKept(to.norm));
  const facts = [period, copy, basis, acting];
  return [
    ...documentsOf(state, norm),
    ...[...factsOf(state, project, norm, (event) => eventDocuments(state, event)).values()].flat(),
    ...documentsIn(facts),
    ...[...idsIn(facts, "EVT")].flatMap((event) => eventDocuments(state, event)),
    ...undoneHeld(state, norm as NormId).flatMap(({ event, documents, next, link }) => [
      ...documents,
      ...eventDocuments(state, event),
      ...(next === null || isKept(next) ? [] : [...documentsOf(state, next), ...startDocuments(state, next)]),
      ...(link === undefined || isKept(link) ? [] : documentsOf(state, link)),
    ]),
  ];
}
/** The other norms by which it is told whether one held on an act's days: the versions before and after it, what its own
 *  answers name, and each other version that counts here and doesn't surely begin later: that one had ended by then, which
 *  the answer names no more, is what lets this one decide. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
// canon:tnxf4b — The removal of cited material is never silent
function besideIt(state: State, within: CallContext | null, rule: Rule, days: Days | null): readonly string[] {
  const { project, norm } = rule;
  const { norms, whole } = state.given;
  const held = normHeld(state, norm);
  const { supersedes = null, supersededBy = null } = held.ok ? held.value : {};
  const turns = forceTurnsHeld(state, { norm, path: null });
  const answers = (days === null ? [] : daysToAsk(days, turns.ok ? [turns.value] : [])).flatMap((date) => [
    versionHeld(state, { norm, path: null, date }),
    forceHeld(state, { norm, path: null, date }),
  ]);
  const isLater = (one: NormId, last: string): boolean => {
    const reason = aloneOn(state, within, { project, norm: one, portion: null }, last)?.reason;
    return reason !== undefined && "excludedBy" in reason && reason.excludedBy === "start";
  };
  const rivals = days === null ? [] : versionsHere(state, within, rule).filter((one) => !isLater(one, days.last));
  return [...idsIn([supersedes, supersededBy, answers, rivals], "STD")];
}

/** The documents by which it is told whether a portion, or any of a whole norm, was overridden: of each override, of the norm
 *  that overrides, and of what may have ended that, an event or a later version. */
function overrideDocuments(
  state: State,
  { project, norm, portion }: Pick<Rule, "project" | "norm" | "portion">,
): readonly string[] {
  const isKept = (one: string) => isKeptFrom(state, project, one);
  const read = overridesHeld(state, { norm, path: portion as PortionPath | null, date: ANY_DAY });
  const all = (read.ok ? read.value : []).filter(({ override: { by } }) => !isKept(by.norm));
  return all.flatMap(({ override: { by, cites, until }, ends }) => [
    ...documentsIn(cites),
    ...timeDocuments(state, project, by.norm),
    ...[...idsIn(ends, "STD")].filter((one) => !isKept(one)).flatMap((one) => timeDocuments(state, project, one)),
    ...[...idsIn([until, ends], "EVT")].flatMap((event) => eventDocuments(state, event)),
  ]);
}

/** A rule, and the same portion of each other version that its own answers on an act's days name, or what they come to by
 *  what counts here. */
function withNamed(state: State, within: CallContext | null, rule: Rule, days: Days): readonly Rule[] {
  const { norm, portion } = rule;
  const asked = { norm, path: portion as PortionPath | null, asRule: portion === null };
  const answers = daysInForce(state, rule, days).flatMap((date) => {
    const read = forceHeld(state, { ...asked, date });
    const here = forceOn(state, within, rule, date);
    return [...(read.ok ? [read.value] : []), here].map((one) => [one?.reason, one?.version]);
  });
  const named = new Set([norm, ...idsIn(answers, "STD")]);
  return [...named].map((one) => ({ ...rule, norm: one as NormId }));
}

/** The documents that count here and by which it is told how the rule stood: of its words, of what bounds it or
 *  another version of it in time, of what overrides it or another law of the list, of what makes it, or what overrides it, bind, of the list's other laws, and of the bodies by which the list was found. */
export function ruleDocuments(
  state: State,
  within: CallContext | null,
  pair: Pair,
  { list, shownBy }: { readonly list: Pick<RuleList, "laws">; readonly shownBy: readonly string[] },
  days: Days | null,
): readonly string[] {
  const { project, norm, office } = pair;
  const laws = list.laws.flatMap((law) => holdingLaw(state, within, pair, law));
  const isKept = (one: string) => isKeptFrom(state, project, one);
  const withVersions = (of: readonly NormId[]) =>
    [
      ...new Set<string>(
        of.flatMap((one) => [one, ...besideIt(state, within, { ...pair, norm: one, portion: null }, days)]),
      ),
    ]
      .filter((one) => !isKept(one))
      .flatMap((one) => timeDocuments(state, project, one));
  // What overrides a rule displaces it for the office by binding it.
  const named = days === null ? [] : [pair, ...laws].flatMap((rule) => withNamed(state, within, rule, days));
  const rules = named.filter((rule) => !isKept(rule.norm));
  const over = rules.flatMap((rule) => overriders(state, rule)).filter((one) => !isKept(one));
  const leads = [...new Set([norm, ...over])].flatMap((one) => {
    const read = turnsOnHeld(state, one, office);
    return read.ok ? read.value : [];
  });
  const kept = keptOf(state, project, [...new Set(leads.flatMap((lead) => [lead.norm, ...lead.laws]))]);
  const all = [
    ...shownBy,
    ...withVersions([norm, ...laws.map((law) => law.norm)]),
    ...rules.flatMap((rule) => [...timeDocuments(state, project, rule.norm), ...overrideDocuments(state, rule)]),
    ...leads.flatMap(({ norm: one, facts, lines, laws: imposing, provisions, events, reversals }) => [
      // Of a law and of an act of adoption, what was done to any part of it is among these; and what displaces the section
      // by which it says so.
      ...withVersions([one, ...imposing.filter((law) => !isKept(law))]),
      ...provisions.flatMap(({ norm: by, path }) =>
        isKept(by) ? [] : overrideDocuments(state, { project, norm: by, portion: path }),
      ),
      ...takenInBy(state, one).flatMap(({ by, documents }) => (isKept(by) ? [] : documents)),
      ...facts.flatMap(({ fact, document }) => (kept.has(fact) ? [] : [document])),
      ...lines.flatMap((line) => lineDocuments(state, within, project, line as LineId)),
      ...events.flatMap((event) => eventDocuments(state, event)),
      ...reversals.flatMap(({ documents }) => documents),
    ]),
  ];
  return [...new Set(all)].filter((one) => allCount(state, within, project, [one])).sort();
}
