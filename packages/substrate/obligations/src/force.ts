// Whether what an obligation rests on was in force on the day that sets an occurrence off, and what that answer rests on.
// A norm or an order is asked of its own day, and never of the day of the reading; practice, a dependency, a
// recommendation and a contract's clause are held as what they are, and never said to be in force or not.
import type { PortionPath } from "@civicsmith/found-passages";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, purgedBundle } from "@civicsmith/kernel-record";
import {
  type InForceAnswer,
  knownThroughOf,
  type Norm,
  type NormId,
  normEvents,
  normOf,
  overridesAt,
  type Relation,
  relationsAt,
  roleKinds,
  takenBack,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { type EventId, eventOf, limitedTo, seenOrGone } from "@civicsmith/substrate-time";
import type { InForceRead, ObligationFields } from "../contract.ts";
import { attestedIn, isDayIn, type PortionAt } from "./behind.ts";
import { bindingBehind, type KeptEvent, type NormSource, type Owed } from "./displaced.ts";
import { actsOn, endedBy, endingNorms, endReader } from "./ended.ts";
import { isLost, waysKnown } from "./event-keys.ts";
import { type Gone, goneSeen, inForceOn, periodOf, turnsOf } from "./held.ts";
import { isWithdrawn } from "./occurrences.ts";
import { type DatedBy, datedBeside, datedBy, eventSeen, idsIn, type Rests } from "./rests.ts";
import { addDays, canonical, isObject } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { isToldTo, type Reader, type Told, toldIn, toldStill } from "./whom.ts";

/** Inclusive local days, `null` at an end left open. */
export type Days = { readonly earliest: string | null; readonly latest: string | null };

/** Whether an occurrence's source was in force on the day that sets it off: it was, or it is of a kind that is never
 *  asked (`yes`); it is known not to have been, on every day that may be (`no`); or that can't be told (`unsure`). */
export type Force = { readonly read: InForceRead; readonly holds: "yes" | "no" | "unsure" };

const isNorm = (source: ObligationFields["source"]): source is NormSource =>
  source.kind === "norm" || source.kind === "court";

/** The same overrides are told on every date. */
const ANY_DAY = "2000-01-01";
/** The norms that override what an obligation rests on, on some day or other, in whichever version of it, as the call sees
 *  them. */
function overriding(state: ObligationsState, ctx: CallContext, { norm, path }: NormSource): readonly NormId[] {
  const found = [...endingNorms(state, ctx, norm).keys()].flatMap((id) => {
    const over = overridesAt(state.norms, ctx, { norm: id, path, date: ANY_DAY });
    return over.ok ? over.value.map(({ override }) => override.by.norm) : [];
  });
  return [...new Set(found)];
}

/** The days on which what a source answers whoever owes by it may turn, in order: its own (`turnsOf`), and, where something
 *  overrides it, those on which it may turn whether that binds them. An adoption gives no day of its own, so each stretch is
 *  then asked at its end too, by the eve of the next. */
export function turnsFor(
  state: ObligationsState,
  ctx: CallContext,
  source: NormSource,
  obligor: Owed["obligor"],
): readonly string[] {
  const own = turnsOf(state, ctx, source);
  const by = obligor === null ? [] : overriding(state, ctx, source);
  if (obligor === null || by.length === 0) return own;
  const eves = own.filter((day) => day > "0001-01-01").map((day) => addDays(day, -1));
  return [...new Set([...own, ...eves, ...by.flatMap((one) => bindingBehind(state, ctx, one, obligor).days)])].sort();
}

/** The days on which a source is asked, for several that one thing may fall on: the first, the last and each between on
 *  which its answer may turn (`turnsFor`), so that what holds on these holds on all; of an end left open, none. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
const daysAsked = ({ earliest, latest }: Days, turns: () => readonly string[]): readonly string[] =>
  earliest === null || latest === null || earliest === latest
    ? [...new Set([earliest, latest].filter((day) => day !== null))]
    : [earliest, ...turns().filter((day) => day > earliest && day < latest), latest];

// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
const holdsBy = ({ answer }: InForceAnswer): Force["holds"] =>
  answer === "in_force" ? "yes" : answer === "undetermined" ? "unsure" : "no";

/** What answers, for one obligation and one call, whether its source was in force on the days given; by `ended`, whether it
 *  had ended before a due date; and, by `withdrawn`, whether the answer for the days isn't surely that it was in force, with
 *  an event behind it of which what the call saw was withdrawn. */
export type ForceReader = ((days: Days) => Force) & {
  readonly ended: ReturnType<typeof endReader>;
  readonly withdrawn: (days: Days) => boolean;
};

/** What answers, for one obligation and one call, whether its source was in force on the days given. Where they are
 *  several it holds or doesn't only as it does on each (`daysAsked`); where they differ, or one isn't known, it isn't
 *  known, and neither is it over an end left open. Why is the first of these that wasn't known, whose day is never told.
 *  A day asked once isn't asked again. */
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
// canon:shee42 — "In force" is the held norm's or order's answer on the date; practice, a dependency and a recommendation are held as what they are
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
// canon:8ghvb1 — Undetermined is a first-class answer
export function forceReader(state: ObligationsState, ctx: CallContext, { source, obligor }: Owed): ForceReader {
  const fields = { source, obligor };
  const period = periodOf(state, ctx, fields);
  const memo = new Map<string, InForceRead>();
  const on = (day: string): InForceRead => {
    const read = memo.get(day) ?? inForceOn(state, ctx, fields, day, period);
    memo.set(day, read);
    return read;
  };
  let turns: readonly string[] | null = null;
  const over = (days: Days): Force => {
    const asked = daysAsked(days, () => (turns ??= isNorm(source) ? turnsFor(state, ctx, source, obligor) : []));
    const reads = (asked.length === 0 ? ["0001-01-01", "9999-12-31"] : asked).map(on);
    const [one] = reads as [InForceRead, ...InForceRead[]];
    const answers = reads.flatMap((read) => ("answer" in read ? [read] : []));
    if (!("answer" in one) || answers.length < reads.length) return { read: one, holds: "yes" };
    const [holds, ...others] = new Set(answers.map(({ answer }) => holdsBy(answer)));
    const isClosed = days.earliest !== null && days.latest !== null;
    if (isClosed && others.length === 0 && holds !== undefined && holds !== "unsure") return { read: one, holds };
    const untold = answers.find(({ answer }) => answer.answer === "undetermined");
    const versions = answers.flatMap(({ answer }) => answer.version ?? []);
    const removed = answers.flatMap(({ answer }) => answer.removed ?? []);
    const answer: InForceAnswer = {
      ...{ answer: "undetermined", reason: { noVersionDecides: [...new Set(versions)] }, version: null },
      ...(removed.length === 0 ? {} : { removed }),
    };
    return { read: untold ?? { source: one.source, answer }, holds: "unsure" };
  };
  const known = new Map<string, boolean>();
  const turnsOfOther = new Map<string, readonly string[]>();
  let ending: readonly NormId[] | null = null;
  /** The days on which what `forceBehind` reads beside the answers themselves may turn: the source's (`turnsFor`), and those
   *  of each norm that they name, or that says whether the source has ended, whose own overrides are asked by the day. */
  const turnsBeside = (given: NormSource, reads: readonly InForceRead[]): ReadonlySet<string> => {
    turns ??= turnsFor(state, ctx, given, obligor);
    ending ??= endedBy(state, ctx, given.norm, new Map());
    const named = reads.flatMap((read) => ("answer" in read ? (normsIn(read.answer.reason) as readonly NormId[]) : []));
    const all = new Set(turns);
    for (const norm of new Set([...ending, ...named])) {
      const own = turnsOfOther.get(norm) ?? turnsOf(state, ctx, { norm, path: given.path });
      turnsOfOther.set(norm, own);
      for (const day of own) all.add(day);
    }
    return all;
  };
  // `forceBehind` goes by the answers on the days asked, which count here as they are since an adoption may begin to hold
  // on any day; and by overrides, each asked on the same days, which begin or cease to displace on these alone.
  const withdrawn = (days: Days): boolean => {
    if (!isNorm(source)) return false;
    const { read, holds } = over(days);
    if (holds === "yes") return false;
    const reads = daysAsked(days, () => turns ?? []).map(on);
    const all = [...turnsBeside(source, reads)];
    const at = (day: string | null) => (day === null ? null : all.filter((one) => one <= day).length);
    const key = canonical([reads, at(days.earliest), at(days.latest)]);
    const isBehind =
      known.get(key) ?? forceBehind(state, ctx, { source, obligor }, read, days, true).withdrawn.length > 0;
    known.set(key, isBehind);
    return isBehind;
  };
  return Object.assign(over, { ended: endReader(state, ctx, source, on), withdrawn });
}

/** What a recorded change's word on its source rests on: the norm and the days it was asked of; whether it was in force on
 *  them, as the change has it (`no` where it says that nothing was owed for that); whether it says that the source had
 *  ended before the due date (`ended`); and what the answer turned on: the ids
 *  of documents, norms and events, and the events with what gave the day of each. `told` says, in changes
 *  recorded before that was kept beside this (`Rests.told`), to whom the change is told, where not to all. Changes recorded before that was kept may have `to` in
 *  its place: whoever sees all that the answer turned on (`seers`), or everybody else (`others`). */
export type ForceRests = {
  readonly source: NormSource;
  readonly days: Days;
  readonly holds: Force["holds"];
  readonly ended?: true;
  readonly by: readonly string[];
  readonly events: readonly DatedBy[];
  readonly told?: Told;
  readonly to?: "seers" | "others";
};

/** The call with the sight of whoever is in these projects and no other. */
export const withSight = (ctx: CallContext, projects: "all" | readonly string[]): CallContext =>
  ({ ...ctx, sight: { projects, skeleton: [], administers: false } }) as unknown as CallContext;

/** Something that an answer passed over, as another version of a rule or an amendment of a part, whose day whoever sees it must
 *  see, or they read a doubt where the rest read the answer: `seeing`, ids without each of which nobody sees it, so that whoever
 *  lacks one reads the same; and what tells its day. */
export type Passed = {
  readonly seeing: readonly string[];
  readonly documents: readonly string[];
  readonly norms: readonly string[];
  readonly events: readonly DatedBy[];
  readonly portions: readonly PortionAt[];
};

/** What an in-force answer of a norm on the days turns on, as the call sees it: the documents that say it, those that date
 *  an event it goes by among them; the norms, and what else it names, by their ids; and the events. Of several days it
 *  turns on each answer that the norm gives over them (`daysAsked`), whichever of these is told. Where it is said, or
 *  isn't, that the source had ended, `withEnd` adds all that this is told by (`endReader`). What an answer passes over,
 *  another version of the instrument or something done to the source, since it was of another day, is told apart
 *  (`passed`), and whatever decides for everybody. An override that wasn't over counts though the source was in force, since it was then put aside for whoever
 *  owes, and with it all by which it is told whether its norm binds them (`bindingBehind`). Of one that was over, what
 *  ended it counts: whoever doesn't see that reads the source as displaced still. Of each event behind one of these that
 *  was joined to another, a paper counts too by which the call knew it as that one was recorded: whoever knew it by none
 *  is told nothing of what goes by it, and reads otherwise. With `ofOwn` all counts too by which it is told whether the source itself binds
 *  whoever owes. */
export function forceBehind(
  state: ObligationsState,
  ctx: CallContext,
  { source, obligor }: { readonly source: NormSource; readonly obligor: Owed["obligor"] },
  read: InForceRead,
  days: Days,
  withEnd = false,
  ofOwn = false,
): {
  readonly documents: readonly string[];
  readonly norms: readonly string[];
  readonly events: readonly DatedBy[];
  /** The events that it goes by of which what the call saw was withdrawn. */
  readonly withdrawn: readonly string[];
  /** The portions it was asked of: whoever isn't told of one asks of the whole, or is told nothing (`portionsIn`). */
  readonly portions: readonly PortionAt[];
  readonly passed: readonly Passed[];
} {
  const documents: string[] = [];
  const beside: string[] = [];
  const events = new Set<string>();
  const kept = new Map<string, KeptEvent>();
  /** An event as a norm, an act, an override, a fact or a line was recorded that goes by it. */
  const keep = (event: string, at: Instant | null, of?: KeptEvent["of"]): void => {
    kept.set(`${event} ${at} ${of}`, { event, at, ...(of !== undefined && { of }) });
  };
  const take = (event: string, at: Instant, of: NormId | Relation["id"]): void => {
    events.add(event);
    keep(event, at, of);
  };
  type Open = Pick<Passed, "seeing" | "documents" | "norms" | "portions"> & {
    readonly events: readonly string[];
    readonly kept: readonly KeptEvent[];
  };
  const open: Open[] = [];
  const passOver = (seeing: readonly string[], by: Partial<Open>): void => {
    open.push({ documents: [], norms: [], portions: [], events: [], kept: [], ...by, seeing });
  };
  const lost = new Set<string>();
  /** What a norm, a relation or an override goes by that was lost to the call (`isLost`), by the id that it was kept by. */
  const takeLost = (of: NormId | Relation["id"]): void => {
    for (const one of normEvents(state.norms, [of])) if (isLost(state, ctx, one)) lost.add(one.event);
  };
  const listed = state.listedBy(ctx);
  if (!("answer" in read)) return { documents, norms: beside, events: [], withdrawn: [], portions: [], passed: [] };
  const portions: PortionAt[] = [];
  const dates = daysAsked(days, () => turnsFor(state, ctx, source, obligor));
  const reads =
    dates.length < 2 ? [read] : [read, ...dates.map((day) => inForceOn(state, ctx, { source, obligor }, day, null))];
  const every = reads.flatMap((one) => ("answer" in one ? [[canonical(one.answer), one.answer] as const] : []));
  const answers = [...new Map(every).values()];
  const isUnsure = answers.some(({ answer }) => answer === "undetermined");
  const isDisplaced = isUnsure || answers.some(({ answer }) => answer === "overridden");
  const boundBy = new Set<string>(answers.flatMap(({ reason }) => ("boundBy" in reason ? (reason.boundBy ?? []) : [])));
  const knownBy = new Set<string>(
    answers.flatMap(({ reason }) => ("knownThrough" in reason ? [reason.knownThrough] : [])),
  );
  const norms = new Set<NormId>([
    source.norm,
    ...answers.flatMap(({ version }) => (version === null ? [] : [version])),
    ...answers.flatMap(({ reason }) => normsIn(reason) as readonly NormId[]),
    ...(withEnd ? endedBy(state, ctx, source.norm, listed) : []),
  ]);
  // A copy that was in force past the date it is current through was so by a later version held.
  for (const norm of new Set([source.norm, ...answers.flatMap(({ version }) => version ?? [])]))
    for (const date of dates) {
      const its = versionInForce(state.norms, ctx, { norm, date });
      for (const { id } of its.ok ? its.value.laterVersions : []) norms.add(id);
    }
  const [displacing, leading] = [new Set<NormId>(), new Set<NormId>()];
  /** The portions by which each norm overrides, imposes or adopts, `null` where what was done to any part counts. */
  const portionsBy = new Map<NormId, (PortionPath | null)[]>();
  const takePortion = (norm: NormId, path: PortionPath | null): void => {
    portionsBy.set(norm, [...(portionsBy.get(norm) ?? []), path]);
  };
  /** What gives a norm's bounds: documents, the two captures that it starts between, which may shut out a day that the bound
   *  doesn't, and events as the norm was declared. One that was lost to the call is told of whatever is passed over. */
  const boundsOf = ({ id, period, basis, at }: Norm, which: readonly ("start" | "end")[]) => {
    const its = {
      documents: [] as string[],
      kept: [] as { readonly event: string; readonly at: Instant; readonly of: NormId }[],
    };
    for (const one of which) {
      if (one === "start" && basis !== null && "captures" in basis)
        its.documents.push(...basis.captures.map(({ document }) => document));
      const bound = period[one];
      if (!bound.stated) {
        if (bound.withdrawn === true) takeLost(id);
      } else if ("event" in bound) its.kept.push({ event: bound.event, at, of: id });
      else its.documents.push(bound.cites.document);
    }
    return its;
  };
  const actsAt = (id: NormId): readonly Relation[] => {
    const relations = relationsAt(state.norms, ctx, id, "temporal");
    return (relations.ok ? relations.value : []).filter(({ to }) => to.norm === id);
  };
  const takeAct = ({ id, from, cites, effective, at }: Relation): void => {
    documents.push(cites.document);
    beside.push(from.norm);
    if (effective === null) takeLost(id);
    else if ("event" in effective) take(effective.event, at, id);
  };
  /** The event of something that is passed over, but where the documents that tell of that thing give its day, since
   *  whoever sees them reads it. Where nothing says who sees the thing (`seeing`), everybody must see the event. */
  const takeDay = (id: string, by: readonly string[], seeing: readonly string[]): void => {
    const event = eventOf(state.time, ctx, id);
    if (!event.ok || isDayIn(state, ctx, datedBy(event.value), by)) return;
    if (seeing.length === 0) events.add(id);
    else passOver(seeing, { events: [id] });
  };
  /** The same of an act; of one on a version that is itself passed over, for whoever sees that version too. */
  const takeDayOf = ({ from, cites, effective }: Relation, version: readonly NormId[] = []): void => {
    if (effective !== null && "event" in effective)
      takeDay(effective.event, [cites.document], [from.norm, cites.document, ...version]);
  };
  /** What says when a norm was in force, by its bounds and by the relations on it that count, or whose day does. */
  const takeNorm = (id: NormId, counts: (relation: Relation, norm: Norm) => boolean | "day"): void => {
    beside.push(id);
    const norm = normOf(state.norms, ctx, id);
    if (!norm.ok) return;
    const its = boundsOf(norm.value, ["start", "end"]);
    documents.push(...its.documents);
    for (const { event, at } of its.kept) take(event, at, id);
    for (const relation of actsAt(id)) {
      const how = counts(relation, norm.value);
      if (how === true) takeAct(relation);
      else if (how === "day") takeDayOf(relation);
    }
  };
  /** What a norm began at and was enacted by, and with `withEnding` what it ended at, as it was declared: by these alone it is
   *  found that a later vote took back the vote that did so, or enacted the norm. */
  const keepVotes = (id: NormId, withEnding = false): void => {
    const norm = normOf(state.norms, ctx, id);
    if (!norm.ok) return;
    const { period, basis, at } = norm.value;
    for (const bound of withEnding ? [period.start, period.end] : [period.start])
      if (bound.stated && "event" in bound) keep(bound.event, at, id);
    if (basis !== null && "enactment" in basis && "event" in basis.enactment) keep(basis.enactment.event, at, id);
  };
  /** What took back a vote that enacted a norm, or that ended it or an override of it, where the answer turns on that, and
   *  its day where it is passed over; and always the next version that such a vote enacted, without which it would turn on
   *  it, with the version between them or, where there is none, what gives the start from which it tells: until then its day
   *  counts too. One that was canceled is named whatever is answered: it took nothing back, and whoever doesn't see what
   *  says so reads that this isn't known. */
  const takeUndoing = (id: NormId, isTurning: boolean): void => {
    const undone = takenBack(state.norms, ctx, id);
    if (isTurning && undone.length > 0) {
      keepVotes(id, true);
      for (const { id: act, from, effective, at } of actsAt(id)) {
        if (effective !== null && "event" in effective) keep(effective.event, at, act);
        keepVotes(from.norm);
      }
    }
    for (const one of undone) {
      const { next, link, until } = one;
      for (const version of [next, link])
        if (version != null) {
          beside.push(version);
          keepVotes(version);
        }
      const isOnlyFrom = next !== null && until !== undefined && link === undefined;
      const later = isOnlyFrom ? normOf(state.norms, ctx, next) : null;
      if (later?.ok === true && later.value.period.start.stated) {
        const { start } = later.value.period;
        if ("event" in start) take(start.event, later.value.at, later.value.id);
        else documents.push(start.cites.document);
      }
      if (one.isCanceled === true) {
        events.add(one.event);
        continue;
      }
      const isUntold = next === null || (isOnlyFrom && dates.some((date) => date < until));
      if (isTurning) {
        documents.push(...one.documents);
        events.add(one.event);
      } else if (isUntold) takeDay(one.event, one.documents, one.documents);
    }
  };
  const { renumbers, recodifies } = roleKinds(state.norms);
  /** Whether an act moves a norm, or a part of it: an end that may have come with a move is none. */
  const isMove = ({ kind }: Relation): boolean => kind === renumbers || kind === recodifies;
  const takeBeside = (norm: Norm, which: readonly ("start" | "end")[]): void =>
    passOver([norm.id], boundsOf(norm, which));
  /** What shuts a version of the instrument out on the days: its start, its end, or what was done to it; and one whose text
   *  isn't held, that which holds it. */
  const takeShutOut = (norm: Norm): void => {
    if (norm.held.state !== "text") {
      if (norm.supersededBy !== null) passOver([norm.id], { norms: [norm.supersededBy] });
      return;
    }
    for (const date of dates) {
      const on = (path: PortionPath | null, asRule: boolean) =>
        versionInForce(state.norms, ctx, { norm: norm.id, path, date, asRule });
      const part = on(source.path, true);
      const read = part.ok ? part : on(null, false);
      const reason = read.ok ? read.value.answer.reason : null;
      if (reason === null || !("excludedBy" in reason)) continue;
      const by = actsAt(norm.id).find(({ id }) => id === reason.boundBy);
      if (reason.excludedBy === "end") {
        takeUndoing(norm.id, false);
        for (const one of actsAt(norm.id)) if (isMove(one) && actsOn(one, norm, source.path)) takeDayOf(one, [norm.id]);
      }
      if (by === undefined) {
        takeBeside(norm, [reason.excludedBy]);
        continue;
      }
      const { id, cites, from, to, effective, at } = by;
      if (effective === null) takeLost(id);
      passOver([norm.id], {
        ...{ documents: [cites.document], norms: [from.norm] },
        kept: effective !== null && "event" in effective ? [{ event: effective.event, at, of: id }] : [],
        portions: to.path !== null && source.path !== null ? [{ norm: norm.id, path: source.path }] : [],
      });
    }
  };
  // What was done to a version whose end nothing states may be what tells that it stood till then; to a part alone of one
  // asked of whole, it never is. Of one that surely wasn't in force, only when it was moved may make a doubt.
  const isCovered = answers.some(({ reason }) => "covered" in reason);
  const isOut = answers.every(({ answer }) => answer === "not_in_force");
  const howActs = (one: Relation, norm: Norm): boolean | "day" => {
    if (!actsOn(one, norm, source.path)) return false;
    const mayEnd = one.to.path === null || source.path !== null;
    if (withEnd || (isCovered && !norm.period.end.stated && mayEnd)) return true;
    return (!isOut || isMove(one)) && "day";
  };
  for (const id of norms) {
    if (source.path !== null) portions.push({ norm: id, path: source.path });
    takeUndoing(id, isUnsure || withEnd);
    takeNorm(id, (one, norm) => isUnsure || boundBy.has(one.id) || howActs(one, norm));
    if (knownBy.size > 0) {
      const known = knownThroughOf(state.norms, ctx, id);
      for (const one of known.ok ? known.value : []) if (knownBy.has(one.id)) documents.push(one.source.document);
    }
    for (const date of dates) {
      const over = overridesAt(state.norms, ctx, { norm: id, path: source.path, date });
      for (const { override, own, ends } of over.ok ? over.value : []) {
        const ended = ends.filter((one) => one.ended === "yes");
        const isOver = own === "not_in_force" || ended.length > 0;
        const { by } = override;
        takePortion(by.norm, by.path);
        if (own === "not_in_force") leading.add(by.norm);
        const revised = "event" in override.until ? null : normOf(state.norms, ctx, by.norm);
        for (const one of ended)
          if (revised === null) events.add(one.by);
          else leading.add(one.by as NormId);
        // That a revision is later than what it revises is told by when both began.
        if (revised?.ok && ended.length > 0) takeBeside(revised.value, ["start"]);
        if (isOver && !isDisplaced) continue;
        if (!isOver) displacing.add(by.norm);
        // Whoever sees another version of what displaces it, and not that this is no later one, reads a doubt.
        for (const one of revised === null || isOver ? [] : ends) {
          const revision = normOf(state.norms, ctx, one.by as NormId);
          if (isDisplaced && revision.ok) takeBeside(revision.value, ["start", "end"]);
        }
        takeUndoing(by.norm, true);
        documents.push(override.cites.document);
        beside.push(by.norm);
        // Whoever doesn't know the event that ended it isn't told of it either, and reads the same.
        if ("withdrawn" in override.until) takeLost(override.id);
        if (!("event" in override.until)) continue;
        if (isOver) events.add(override.until.event);
        else take(override.until.event, override.at, override.id);
      }
    }
  }
  const all = endingNorms(state, ctx, source.norm, listed);
  const own = all.get(source.norm)?.instrument;
  if (!withEnd && own !== undefined && "key" in own)
    for (const norm of all.values())
      if ("key" in norm.instrument && canonical(norm.instrument.key) === canonical(own.key)) takeShutOut(norm);
  for (const by of obligor === null ? [] : ofOwn ? new Set([source.norm, ...displacing]) : displacing) {
    const binding = bindingBehind(state, ctx, by, obligor as NonNullable<Owed["obligor"]>);
    documents.push(...binding.documents);
    for (const event of binding.events) events.add(event);
    for (const { event, at } of binding.kept()) {
      keep(event, at);
      if (isLost(state, ctx, { event: event as EventId, ...(at !== null && { at }) })) lost.add(event);
    }
    for (const id of binding.norms) leading.add(id);
    // By which section one is imposed, taken in or adopted: what displaces that counts, and a later version or a correction
    // of the law, by which it isn't known whether that section says so still.
    for (const { norm, path } of binding.provisions) {
      takePortion(norm, path);
      if (path !== null) portions.push({ norm, path });
      for (const id of endingNorms(state, ctx, norm, listed).keys()) leading.add(id);
      const over = overridesAt(state.norms, ctx, { norm, path, date: ANY_DAY });
      for (const { override, ends } of over.ok ? over.value : []) {
        documents.push(override.cites.document);
        leading.add(override.by.norm);
        takePortion(override.by.norm, override.by.path);
        for (const { by: end } of ends)
          if ("event" in override.until) take(end, override.at, override.id);
          else leading.add(end as NormId);
      }
    }
  }
  // Whether one of these was in force by then is asked of it whole, or of the portion by which it does what it does.
  for (const id of leading) {
    takeUndoing(id, true);
    takeNorm(
      id,
      (one, norm) => one.to.path === null || (portionsBy.get(id) ?? []).some((path) => actsOn(one, norm, path)),
    );
    const known = knownThroughOf(state.norms, ctx, id);
    for (const one of known.ok ? known.value : []) if (one.withdrawn === null) documents.push(one.source.document);
  }
  const named = idsIn(answers);
  const withdrawn = named.filter((id) => id.startsWith("EVT-") && !events.has(id) && isWithdrawn(state, ctx, id));
  /** What dates the events, their papers put among those given, and of each that something was kept by a paper by which the
   *  call knew it then. Of several ways to know one a single way is enough, and none is added where one is named already. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const keptBy = (of: NormId | Relation["id"]) => normEvents(state.norms, [of]).map(({ event }) => event);
  const settle = (
    ids: Iterable<string>,
    known: Iterable<KeptEvent>,
    into: string[],
    named: readonly string[] = [],
  ): readonly DatedBy[] => {
    const dated = [...new Set(ids)].sort().flatMap((id) => {
      const event = eventOf(state.time, ctx, id);
      if (!event.ok && isWithdrawn(state, ctx, id)) withdrawn.push(id);
      return event.ok ? [datedBy(event.value)] : [];
    });
    for (const { event, governing, putOffBy } of dated)
      for (const one of [governing, putOffBy]) if (one !== null) into.push(...attestedIn(state, ctx, event, one));
    const has = (one: string): boolean => into.includes(one) || named.includes(one);
    for (const { event, at, of } of known)
      for (const ways of waysKnown(state, ctx, event, at, of === undefined ? [] : keptBy(of)))
        if (!ways.some((way) => way.every(has))) into.push(...(ways[0] ?? []));
    return dated;
  };
  const dated = settle(events, kept.values(), documents);
  const allNorms = [...new Set([...beside, ...named])].sort();
  const isNamed = new Set<string>([...documents, ...allNorms, ...dated.map(({ event }) => event)]);
  const without = (ids: readonly string[]) => [...new Set(ids)].filter((one) => !isNamed.has(one)).sort();
  const passed = open.flatMap((one): Passed[] => {
    const own = [...one.documents];
    const its = settle([...one.events, ...one.kept.map(({ event }) => event)], one.kept, own, documents);
    const left = {
      ...{
        documents: without(own),
        norms: without(one.norms),
        portions: one.portions.filter((at) => !portions.some((by) => canonical(by) === canonical(at))),
      },
      events: its.filter(({ event }) => !isNamed.has(event)),
    };
    const isLeft = Object.values(left).some((part) => part.length > 0);
    return isLeft ? [{ seeing: [...new Set(one.seeing)].sort(), ...left }] : [];
  });
  return {
    documents: [...new Set(documents)].sort(),
    norms: allNorms,
    events: dated,
    withdrawn: [...new Set([...withdrawn, ...lost])].sort(),
    portions,
    passed: [...new Map(passed.map((one) => [canonical(one), one])).values()],
  };
}

/** The same with all that was passed over named outright, for whoever gives those who can't see it their own answer. */
export function withPassed(behind: ReturnType<typeof forceBehind>): ReturnType<typeof forceBehind> {
  const { passed } = behind;
  const all = (own: readonly string[], of: (one: Passed) => readonly string[]) =>
    [...new Set([...own, ...passed.flatMap(of)])].sort();
  const events = [...behind.events, ...passed.flatMap((one) => one.events)];
  return {
    ...behind,
    documents: all(behind.documents, (one) => one.documents),
    norms: all(behind.norms, (one) => one.norms),
    events: [...new Map(events.map((one) => [one.event, one])).values()],
    portions: [...behind.portions, ...passed.flatMap((one) => one.portions)],
  };
}

/** Whether somebody may read the source as ended by a day though the call, that sees more, doesn't: the version it names
 *  had, by itself; or something may have ended it, and it was moved, or the vote that made it taken back, by which an end
 *  that they see may be none. */
export function mayReadEnded(
  state: ObligationsState,
  ctx: CallContext,
  { norm, path }: NormSource,
  date: string,
): boolean {
  const { renumbers, recodifies } = roleKinds(state.norms);
  const read = versionInForce(state.norms, ctx, { norm, path, date, asRule: true });
  const reason = read.ok ? read.value.answer.reason : null;
  if (reason !== null && "excludedBy" in reason && reason.excludedBy === "end") return true;
  const [held, all] = [normOf(state.norms, ctx, norm), relationsAt(state.norms, ctx, norm, "temporal")];
  if (!held.ok) return false;
  const acts = (all.ok ? all.value : []).filter((one) => actsOn(one, held.value, path));
  const isMove = ({ kind }: Relation): boolean => kind === renumbers || kind === recodifies;
  if (!held.value.period.end.stated && acts.every(isMove)) return false;
  return acts.some(isMove) || takenBack(state.norms, ctx, norm).some(({ isCanceled }) => isCanceled !== true);
}

/** The norms that an answer's reason names. */
const normsIn = (reason: unknown): readonly string[] =>
  typeof reason === "string"
    ? reason.startsWith("STD-")
      ? [reason]
      : []
    : Array.isArray(reason)
      ? reason.flatMap(normsIn)
      : isObject(reason)
        ? Object.values(reason).flatMap(normsIn)
        : [];

/** Whether a document was deleted and the call's sight is one that saw it. One that says no more whom it was limited to,
 *  as one purged, was seen by nobody. */
function sawGone(state: ObligationsState, ctx: CallContext, id: string): boolean {
  const document = id as Id<string>;
  if (bundleHeld(state.record, document) || purgedBundle(state.record, document)) return false;
  const to = limitedTo(state.time, document);
  return to.length > 0 && seenOrGone(state.time, ctx, document, to);
}

/** Whether a call sees all that a recorded change's word on its source turned on (`seen`), or saw it before a document of
 *  that was deleted (`saw`), by which it stays on the line it was told; else `hidden`. A norm, an event or an attestation
 *  that nobody sees any longer went with such a document, which then says for it who saw it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function forceSeen(
  state: ObligationsState,
  ctx: CallContext,
  { by, events }: Pick<ForceRests, "by" | "events">,
  gone: ReturnType<Gone>,
): "seen" | "saw" | "hidden" {
  const isNamed = (id: string): boolean => id.startsWith("STD-") || id.startsWith("EVT-");
  const unseen = by.filter((id) => !isNamed(id) && !state.sees(ctx, id) && !goneSeen(state, ctx, gone, id));
  if (!unseen.every((id) => sawGone(state, ctx, id))) return "hidden";
  const isGiven = (one: CallContext, id: string): boolean =>
    id.startsWith("STD-") ? normOf(state.norms, one, id as NormId).ok : eventOf(state.time, one, id).ok;
  const isDated = (one: CallContext, by: DatedBy): boolean => eventSeen(state, one, by.event, datedBeside(by));
  const names = by.filter((id) => isNamed(id) && !isGiven(ctx, id));
  const dated = events.filter((one) => !isDated(ctx, one));
  if (unseen.length + names.length + dated.length === 0) return "seen";
  const whole = withSight(ctx, "all");
  const isGone = !names.some((id) => isGiven(whole, id)) && !dated.some((one) => isDated(whole, one));
  return unseen.length > 0 && isGone ? "saw" : "hidden";
}

/** Whether a call goes by a recorded change, and not only others do (`Rests.told`). One told to some alone goes
 *  from each whose answer turned on a document purged since (`toldStill`). Where a reading is asked for and no call, it is
 *  given with the sight of its projects (`set`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isToldOf(
  state: ObligationsState,
  ctx: CallContext,
  rests: Pick<Rests, "force" | "told">,
  gone: ReturnType<Gone>,
  set?: Reader["set"],
): boolean {
  const told = toldIn(rests);
  if (told !== null) return isToldTo(state, toldStill(state, told), set === undefined ? { ctx } : { ctx, set });
  const force = rests.force ?? null;
  const to = force?.to;
  return force === null || to === undefined || (forceSeen(state, ctx, force, gone) !== "hidden") === (to === "seers");
}
