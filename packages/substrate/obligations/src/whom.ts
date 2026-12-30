// To whom a recorded change of an occurrence is told. What its source says, which amounts are held of its event, and what
// met it, can differ by the project that a document of these is limited to, so a reader goes by the reading of the projects they are in, and each change is kept with those readings
// that it is told to (`Told`). Who is told is so settled as the change is recorded, and no later correction of the source
// alters it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { purgedBundle } from "@civicsmith/kernel-record";
import {
  knownThroughOf,
  type Norm,
  type NormId,
  normDocuments,
  overridesAt,
  relationsAt,
} from "@civicsmith/substrate-norms";
import { eventOf, type LimitedTo, limitedTo } from "@civicsmith/substrate-time";
import type { EvidenceAsk } from "../contract.ts";
import { documentsIn } from "./behind.ts";
import { bindingBehind, type NormSource, type Owed } from "./displaced.ts";
import { endingNorms } from "./ended.ts";
import type { ForceRests } from "./force.ts";
import { matchSeen } from "./occurrences.ts";
import { idsIn, type Rests } from "./rests.ts";
import { canonical, json } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** The readings a change is told to, each by the projects that whoever has it is in: of `projects`, those that a document
 *  telling of the source, of an amount that its trigger's condition goes by, or of what met it, was limited to, or that an
 *  earlier change of the occurrence names, the first ones first. A match whose limits can't be told stands among them as
 *  what it names (`namedIn`): whoever sees that is "in" it. So does a calculation that somebody can't see, and each thing
 *  that makes one stale to some alone (`measuredIn`), with what its source was asked (`ask`). `joint` holds each limit of a document to several of these, and `on` the
 *  documents and norms that what is told turned on for each of `sets`, in their order. */
export type Told = {
  readonly projects: readonly string[];
  readonly sets: readonly (readonly string[])[];
  readonly joint?: readonly (readonly string[])[];
  readonly on: readonly (readonly string[])[];
  readonly ask?: EvidenceAsk;
};
/** The readings of an occurrence, before what is recorded is told to some of them. */
type Readings = Omit<Told, "on" | "ask">;

/** How many projects are told apart one by one: each more doubles the readings. Whoever sees more of them, and not all,
 *  goes by what the first of them show, so that they may be told otherwise than they read, and never by a document that they can't see. */
const APART_MAX = 4;

/** Whether more projects are named than are told apart, so that some calls go by a part of theirs. */
export const isPastApart = ({ projects }: Pick<Told, "projects">): boolean => projects.length > APART_MAX;

/** What a match names, as one key, which stands among the projects where whom it is limited to can't be told. */
export const namedIn = ({ event, payment }: NonNullable<Rests["match"]>): string => canonical([event, payment]);
/** What such a key names; `null` for a project. */
function matchIn(one: string): NonNullable<Rests["match"]> | null {
  if (!one.startsWith("[")) return null;
  const [event, payment] = json<[never, never]>(one);
  return { event, payment };
}

/** A calculation of a source, as one key, which stands among the projects as a match does: whoever sees it is in it; or,
 *  with what makes it stale, or did, to who sees that (`by`), as another, which whoever sees both is in. So nobody goes from
 *  one reading to another by its going stale to all, or by its being stale no more. */
export const measuredIn = (source: string, calculation: string, by?: string): string =>
  canonical({ source, calculation, ...(by === undefined ? {} : { by }) });
/** Whether a call is in such a key, by what the source answers it now; `null` for a key of another kind. */
function isInMeasured(state: ObligationsState, ctx: CallContext, key: string, ask: EvidenceAsk | undefined) {
  if (!key.startsWith("{")) return null;
  const { source, calculation, by } = json<{ source: string; calculation: string; by?: string }>(key);
  const read = ask === undefined ? undefined : state.slots.evidence.get(source)?.(ctx, ask);
  const one = read?.ok ? read.value.evidence.find((one) => one.calculation === calculation) : undefined;
  return one !== undefined && (by === undefined || one.stalings?.some((staling) => staling.by === by) === true);
}

/** Whoever goes by a reading: a call, or, as changes are recorded, the reading itself by what it is in (`set`), since
 *  a sight of projects doesn't say which match without limits it sees. */
export type Reader = { readonly ctx: CallContext; readonly set?: readonly string[] };

/** The projects that readings are told apart by. */
type Among = Omit<Told, "sets" | "on">;

/** Those of the projects given that a call is in. One of these that is kept from it (`Sight.keptAway`) counts as none of
 *  its own, nor does another that a document is limited to beside that one, since the call doesn't see it. */
function ownOf(state: ObligationsState, { projects, joint = [], ask }: Among, { ctx, set }: Reader) {
  if (set !== undefined) return projects.filter((one) => set.includes(one));
  const { projects: sees, keptAway = [] } = ctx.sight;
  if (sees === "all") return projects.filter((one) => isInMeasured(state, ctx, one, ask) !== false);
  const isKept = (project: string) => (keptAway as readonly string[]).includes(project);
  return projects.filter((one) => {
    const match = matchIn(one);
    if (match !== null) return matchSeen(state, ctx, match);
    const isIn = isInMeasured(state, ctx, one, ask);
    if (isIn !== null) return isIn;
    return (
      (sees as readonly string[]).includes(one) &&
      !isKept(one) &&
      !joint.some((limit) => limit.includes(one) && limit.some(isKept))
    );
  });
}

/** The reading, of the projects given, that a call has. */
function readingOf(state: ObligationsState, of: Among, reader: Reader): readonly string[] {
  const mine = ownOf(state, of, reader);
  return mine.length === of.projects.length ? mine : mine.filter((one) => of.projects.indexOf(one) < APART_MAX);
}

/** Whether a call is in more of a change's projects than those that its reading goes by. */
export const isCut = (state: ObligationsState, told: Told, ctx: CallContext): boolean =>
  ownOf(state, told, { ctx }).length > readingOf(state, told, { ctx }).length;

/** Whom a recorded change is told to, `null` where to all: kept beside what the change rests on, and before that was so
 *  with what it says of its source. */
export const toldIn = ({ told, force }: { readonly told?: Told; readonly force?: ForceRests | null }): Told | null =>
  told ?? force?.told ?? null;

/** The change as it is told still: to no reading that turned on a document purged since, unless it is told to who is in no
 *  project too, and so to everybody who reads the same. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export function toldStill(state: ObligationsState, told: Told): Told {
  if (told.sets.some((set) => set.length === 0)) return told;
  const stands = told.on.map((ids) => !ids.some((id) => purgedBundle(state.record, id as Id<string>)));
  const kept = <T>(all: readonly T[]) => all.filter((_, at) => stands[at]);
  return { ...told, sets: kept(told.sets), on: kept(told.on) };
}

/** Whether a change is told to the reading that the reader has. */
export const isToldTo = (state: ObligationsState, told: Told, reader: Reader): boolean => {
  const mine = canonical(readingOf(state, told, reader));
  return told.sets.some((one) => canonical(one) === mine);
};

/** The readings that these projects make, the smallest first: by every choice of the first of them, and by all. */
export function setsOf(projects: readonly string[]): readonly (readonly string[])[] {
  const apart = projects
    .slice(0, APART_MAX)
    .reduce<readonly (readonly string[])[]>((sets, one) => [...sets, ...sets.map((set) => [...set, one])], [[]]);
  return [...apart, ...(projects.length > APART_MAX ? [projects] : [])].sort((a, b) => a.length - b.length);
}

/** Every reading of an occurrence, by whom the documents that may tell of its source, then those of the amounts held of its
 *  event, then those of what it was matched to, are limited to, and then by each match and calculation that doesn't tell
 *  this (`limits`, in that order, after those of the event that set it off), and by its changes before, the oldest first,
 *  whose projects stay the first ones. */
export function readingsBy(
  state: ObligationsState,
  limits: readonly LimitedTo[],
  earlier: readonly Parameters<typeof toldIn>[0][],
): Readings {
  // One of before readings were kept names what it turned on, which says still whom it was limited to.
  const before = earlier.flatMap((one): LimitedTo[] => {
    const told = toldIn(one);
    if (told !== null) return [[...told.projects.map((one) => [one]), ...(told.joint ?? [])] as unknown as LimitedTo];
    if (one.force?.to === undefined) return [];
    const { by, events } = one.force;
    const beside = events.flatMap(({ governing, putOffBy }) => [governing, putOffBy]).filter((one) => one !== null);
    return [[...by, ...beside].flatMap((id) => limitedTo(state.time, id as Id<string>))];
  });
  const projects = [...new Set([...before.flat(2), ...limits.flatMap((one) => one.flat().sort())])];
  const several = [...before.flat(), ...limits.flat()].filter((one) => one.length > 1);
  const joint = [...new Map(several.map((one) => [canonical(one), one])).values()];
  return { projects, sets: setsOf(projects), ...(joint.length === 0 ? {} : { joint }) };
}

/** Who sees a change that is told to some readings alone, as limits; `null` where these can't say it, a reader of more
 *  not being told: what limits say is that whoever sees more may see it too. */
export function limitsTold({ projects, sets, joint = [] }: Told): LimitedTo | null {
  const has = (set: readonly string[], part: readonly string[]) => part.every((one) => set.includes(one));
  const isTold = (set: readonly string[]) => sets.some((one) => one.length === set.length && has(one, set));
  if (!setsOf(projects).every((set) => isTold(set) || !sets.some((one) => has(set, one)))) return null;
  const least = sets.filter((set) => !sets.some((one) => one.length < set.length && has(set, one)));
  // No limit says who sees a match or a calculation that tells none.
  if (least.some((set) => set.some((one) => /^[[{]/.test(one)))) return null;
  // Somebody of each of the least: a project of every one, in each way that these can be chosen.
  const chosen = least.reduce<readonly string[][]>(
    (out, set) => out.flatMap((one) => set.map((project) => [...new Set([...one, project])])),
    [[]],
  );
  // A project that counts for nobody from whom another is kept lets nobody of these in either.
  const beside = joint.filter((limit) => least.some((set) => set.some((one) => limit.includes(one))));
  return least.some((set) => set.length === 0) ? [] : ([...chosen, ...beside] as unknown as LimitedTo);
}

/** Whom each document is limited to that may tell, to somebody, whether the source was in force or has ended: of the norms
 *  that say it (`endingNorms`), and those that override it, with those that tell whether one of these binds whoever owes
 *  (`bindingBehind`), all that these, their relations and what they are known by name, and the facts, lines and events of
 *  such a binding. Read with a sight of the whole record, and wider than what one answer turned on (`forceBehind`), since a
 *  document that decides nothing beside another may decide for who doesn't see that one. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function limitsBehind(
  state: ObligationsState,
  whole: CallContext,
  { source: { norm, path }, obligor }: { readonly source: NormSource; readonly obligor: NonNullable<Owed["obligor"]> },
  listed: Map<string, readonly Norm[]>,
): LimitedTo {
  const [norms, named, events] = [new Set<string>(), new Set<string>(), new Set<string>()];
  const displacing = new Set<NormId>();
  const take = (value: unknown): void => {
    for (const id of idsIn(value)) (id.startsWith("EVT-") ? events : named).add(id);
    for (const document of documentsIn(value)) named.add(document);
  };
  /** What tells of a norm, and of each that says whether it has ended; and, of the source, what overrides it. */
  const follow = (from: NormId, isSource: boolean): void => {
    const found = endingNorms(state, whole, from, listed);
    const own = canonical(found.get(from)?.instrument ?? null);
    for (const [id, held] of found) {
      if (norms.has(id)) continue;
      norms.add(id);
      take(held);
      // One of another instrument that superseded it is read by the versions of its own (`endReader`).
      if (canonical(held.instrument) !== own) follow(id, isSource);
      const texts = normDocuments(state.norms, whole, id);
      for (const one of texts.ok ? texts.value : []) named.add(one);
      for (const read of [relationsAt(state.norms, whole, id, "temporal"), knownThroughOf(state.norms, whole, id)])
        if (read.ok) take(read.value);
      // The same overrides are told on every date.
      const over = isSource ? overridesAt(state.norms, whole, { norm: id, path, date: "2000-01-01" }) : null;
      if (over === null || !over.ok) continue;
      take(over.value);
      for (const { override } of over.value) displacing.add(override.by.norm);
    }
  };
  follow(norm, true);
  for (const by of displacing) {
    const binding = bindingBehind(state, whole, by, obligor);
    for (const document of binding.documents) named.add(document);
    for (const event of binding.events) events.add(event);
    for (const id of binding.norms) follow(id, false);
  }
  for (const id of events) {
    const event = eventOf(state.time, whole, id);
    if (event.ok) for (const one of event.value.attestations) named.add(one.id);
  }
  const limits = [...named].flatMap((id) => limitedTo(state.time, id as Id<string>));
  return [...new Map(limits.map((one) => [canonical(one), one])).values()];
}
