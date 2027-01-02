// Each change of an occurrence's state, recorded append-only in obligations' own scope by the consumer
// `obligation-transitions` alone, and the reads of what was recorded: by date (`transitionsOf`,
// `transitionsFor`, `stateKnownOn`), the feed of overdue occurrences that reaches members once as "Noticed"
// (`overdueNoticed`), and the live deadlines time reads.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DueDate, LiveDeadline } from "@civicsmith/substrate-calendar";
import type { Page } from "@civicsmith/substrate-entities";
import { concernsWithdrawn, factOf } from "@civicsmith/substrate-money";
import type { Norm } from "@civicsmith/substrate-norms";
import { dueAsked, isOccurrenceKey, occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { eventOf, type LimitedTo } from "@civicsmith/substrate-time";
import type {
  ChangeLimits,
  InForceRead,
  Match,
  ObligationId,
  Occurrence,
  OccurrenceKey,
  OccurrenceState,
  OccurrenceTrigger,
  OverduePosition,
  SourceUnread,
  Transition,
} from "../contract.ts";
import { answerFrom, type Behind, eventBeside, triggerFrom } from "./behind.ts";
import { conditionOf, documentsOfFacts, heldAgainst, liesOf, limitsOfFacts } from "./condition-read.ts";
import { parseTransitions } from "./declare.ts";
import { fillFeed, tell, tellUnanswered } from "./feed.ts";
import { obligorBinding } from "./fields.ts";
import { type ForceReader, forceBehind, forceReader, withPassed, withSight } from "./force.ts";
import { fieldsOf, type Held, heldIds, obligationRow, seenHeld } from "./held.ts";
import { lastAhead } from "./how-far.ts";
import { documentsOfLine, type LineBy, limitsOfLine, linesAbove, linesFound, officeCounted } from "./lines.ts";
import { givenNow, ofEvent, recorded } from "./named.ts";
import {
  comesAt,
  dayOf,
  deriveOccurrence,
  dueValue,
  evidenceFor,
  type Instance,
  instancesOf,
  isDuty,
  isEndless,
  isWithin,
  limitsOfEvent,
  limitsOnce,
  type MatchSight,
  type Measured,
  matchSeen,
  windowStart,
} from "./occurrences.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  causeOf,
  changeSight,
  changesTold,
  daysStand,
  eventSeen,
  isChange,
  isTheirs,
  type Judged,
  limitsOf,
  linesOf,
  metSeen,
  type Rests,
  recordedOf,
  type Said,
  SEEN_BY_NOBODY,
  transitionSight,
  withoutSource,
} from "./rests.ts";
import { canonical, isCalendarDateText, json, pageLimit, placeless, secondOf, text, textOrNull } from "./shapes.ts";
import { inTransaction, type ObligationsState, runIn } from "./state.ts";
import { EVENTS_UNREAD, MATCH, OBLIGATION, RUN, SOURCE_SAID, TRANSITION } from "./tables.ts";
import { isPastApart, limitsBehind, measuredIn, namedIn, readingsBy } from "./whom.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** How long one firing works before it stops and leaves its pass due: the firing's budget is shared by every
 *  consumer. */
// canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
const BUDGET_MS = 1000;
/** The most derivations one firing makes, of one instance as many as its readings have different days for it; the last
 *  instance begun is gone through to its end. The platform's clock stands still while code runs that waits on nothing, so
 *  a budget of time alone would let one obligation with thousands of events run on past what a request may take. */
const PART = 200;
/** As how many derivations a calculation asked anew counts: its figures are read for each reading of it, up to sixteen. */
const ASKED = 10;
/** How long after a pass ends the next is due while any obligation is held, so an occurrence's due date passing is
 *  recorded within this interval: an hour. */
const INTERVAL_MS = 3_600_000;
/** The consumer's phase: after the packages whose facts it reads, time's rebuild of the days that a purge left stale (40)
 *  among them. */
const PHASE = 41;
/** What the run says is due where a change waits for the next second, since one of its state has this instant, or a match is
 *  held as made in that. An act that marks a pass due at once takes its place. */
const WAITING = 2;
/** The most transitions `overdueNoticed` answers at once. */
const NOTICED_MAX = 500;

/** How many recorded changes a read takes from storage at once while it fills a page with those the call may see. */
const BATCH = 200;

/** The changes recorded for an occurrence, whoever may see them, of which the days still stand where they were read, the
 *  oldest first. */
const standingOf = (state: ObligationsState, { row: { id }, gone }: Held, key: string): readonly Row[] =>
  recordedOf(state, text(id), key).filter((one) => daysStand(state, one, gone(text(one.recorded_at) as Instant)));

/** What a source said as it is recorded: what it told the pass that something went is that call's alone, and each reader is
 *  told their own beside the duty, so nothing of it is kept. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
const untold = (said: Partial<Occurrence["derivation"]> | InForceRead): string =>
  JSON.stringify(said, (name, value) => (name === "removed" ? [] : value));

/** When a change read in the documents is recorded: after every file of theirs that gave way (`nowOf`), and no sooner than
 *  the version it is derived from was made or the change before it recorded, since what was recorded is read as in the
 *  order of time. */
function recordedAt(state: ObligationsState, { versions }: Held, documents: readonly string[]): Instant {
  const [last] = state.rows(sql`SELECT recorded_at FROM ${TRANSITION} ORDER BY write_order DESC LIMIT 1`);
  const made = versions.at(-1)?.at ?? "";
  const [latest] = [state.nowOf(documents), made, text(last?.recorded_at ?? "")].sort().reverse();
  return latest as Instant;
}

/** Marks for the obligation that its events were not read whole, or that they now were, and since when. */
// canon:8ghvb1 — Undetermined is a first-class answer
function markUnread(tx: Transaction, obligation: string, unread: Pick<SourceUnread, "why" | "code">, asOf: Instant) {
  runIn(
    tx,
    sql`INSERT INTO ${EVENTS_UNREAD} (obligation, why, code, as_of) VALUES (${obligation}, ${unread.why}, ${unread.code}, ${asOf}) ON CONFLICT (obligation) DO UPDATE SET why = CASE WHEN why = 'refused' THEN why ELSE excluded.why END, code = CASE WHEN why = 'refused' THEN code ELSE excluded.code END, as_of = excluded.as_of`,
  );
}

/** What the matches made of an occurrence say of who reads it otherwise: whom each document of what they name, of the
 *  events that date a payment, and last of the event that set it off (`setOff`), is limited to, those gone since among them; those whose limits these don't tell, since who is in all of the projects
 *  doesn't see them, as with a payment read from a table that names no document (`untold`, by `namedIn`); and every event
 *  gone through. One corrected or taken back counts too, since another may govern for whoever doesn't see that act. Read
 *  with a sight of the whole record. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function limitsOfMatches(
  state: ObligationsState,
  whole: CallContext,
  matches: readonly Match[],
  setOff: string | null,
): { readonly limits: LimitedTo; readonly untold: ReadonlySet<string>; readonly events: readonly string[] } {
  const events = new Set<string>();
  const untold = new Set<string>();
  const limitsOf = (id: string): LimitedTo => {
    const event = eventOf(state.time, whole, id);
    return limitsOnce(state, null, id, event.ok ? limitsOfEvent(state, event.value) : []);
  };
  const byEvent = (id: string): LimitedTo => {
    events.add(id);
    return limitsOf(id);
  };
  const named = matches.flatMap((match): LimitedTo => {
    const facts = match.payment ?? [];
    const own = match.event === null ? limitsOfFacts(state, whole, facts) : byEvent(match.event);
    const dating = facts.flatMap((id) => {
      const fact = factOf(state.money, whole, id);
      // One that was withdrawn for everybody is none of what the fact concerns, and dates it for nobody who could see it.
      const withdrawn = concernsWithdrawn(state.money, whole, id).map(({ event }) => event);
      const concerned = fact.ok ? fact.value.concerns.filter((one) => one.startsWith("EVT-")) : [];
      return [...concerned, ...withdrawn].flatMap(byEvent);
    });
    const within = withSight(whole, own.flat());
    if (matchSeen(state, whole, match) && !matchSeen(state, within, match)) untold.add(namedIn(match));
    return [...own, ...dating];
  });
  const limits = [...named, ...(setOff === null || matches.length === 0 ? [] : limitsOf(setOff))];
  return { limits: [...new Map(limits.map((one) => [canonical(one), one])).values()], untold, events: [...events] };
}

/** Whether the days of an event that these recorded changes turned on are being worked out again, as between a purge and
 *  time's rebuild: one that their source, where it is the one given, was in force or ended by, or that dated what met them
 *  or bounds a line that they were counted by; or one that a match names or is dated by, or that bounds a line above the
 *  office (`beside`), though no change rests on it.
 *  Beneath, such an event reads as one that nobody sees, so that an end that stands would read as none. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
function turnsOnStale(
  state: ObligationsState,
  ctx: CallContext,
  source: unknown,
  changes: readonly Row[],
  beside: readonly string[],
): boolean {
  const named = changes.flatMap((row) => {
    const { force = null, dated = [], lines = [], match } = json<Rests>(row.rests);
    const counted = lines.flatMap((one) => one.dated);
    const isOfSource = force !== null && canonical(force.source) === canonical(source);
    return [...(isOfSource ? [...force.by, ...force.events] : []), ...dated, ...counted, match?.event ?? ""];
  });
  const events = new Set([...beside, ...named.map((one) => (typeof one === "string" ? one : one.event))]);
  return [...events].some((id) => {
    const event = id.startsWith("EVT-") ? eventOf(state.time, ctx, id) : null;
    return event !== null && !event.ok && event.code === "when_stale";
  });
}

/** Orders triggers as their dates are written, those placed nowhere last. */
const byDay = (a: OccurrenceTrigger, b: OccurrenceTrigger): number => {
  const [x, y] = [a.when?.value ?? "~", b.when?.value ?? "~"];
  return x < y ? -1 : x > y ? 1 : 0;
};

/** The references of the instances recorded with an obligation's occurrences that a trigger of the kind may give outside
 *  the days it is looked in. An event trigger's events are all listed whatever their days, so it needs none; a
 *  recurrence's instances never move, so those behind the present day are what the days have left behind. */
function recordedRefs(
  state: ObligationsState,
  obligation: string,
  kind: OccurrenceTrigger["kind"],
  today: string,
): readonly string[] {
  if (kind === "event") return [];
  return state
    .rows(
      sql`SELECT DISTINCT json_extract(trigger, '$.ref') AS ref FROM ${TRANSITION} WHERE obligation = ${obligation} AND json_extract(trigger, '$.kind') = ${kind}`,
    )
    .map(({ ref }) => text(ref))
    .filter((ref) => kind !== "recurrence" || ref > today);
}

/** The instance recorded with an occurrence, as the obligation gives it now wherever its day lies; `null` where none was
 *  recorded or it is given no more. */
function stillGiven(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  kind: OccurrenceTrigger["kind"],
  ref: string,
): Instance | null {
  const { trigger, resting, unread } = recorded(
    state,
    ctx,
    held,
    occurrenceKeyOf(text(held.row.id) as ObligationId, kind, ref),
  );
  const [missed] = unread;
  if (missed !== undefined) return { unread: missed };
  return trigger?.ref === ref ? { trigger, resting } : null;
}

/** Keeps whether the obligation is answered to a sight of the whole record, `held` being what that finds: the feed is
 *  told once that it isn't, and again where it was answered since. What it rests on may go without its document being known here, as a
 *  table's money fact does. While proceedings can't be read, one that names one as its matter is not known to be gone. */
// canon:tnxf4b — The removal of cited material is never silent
function markAnswered(state: ObligationsState, ctx: CallContext, id: string, held: Held | null): void {
  const row = obligationRow(state, id);
  if (row === null || (held === null) === (Number(row.gone) === 1)) return;
  if (held === null && state.slots.proceedings === null && textOrNull(row.matter)?.startsWith("proceeding:")) return;
  inTransaction(state, ctx, (tx) => {
    if (held === null) tellUnanswered(state, tx, id as ObligationId);
    else runIn(tx, sql`UPDATE ${OBLIGATION} SET gone = 0 WHERE id = ${id}`);
    return accept(true);
  });
}

/** An instance of a trigger as some sight has it. */
type Given = Pick<Extract<Instance, { readonly trigger: unknown }>, "trigger" | "resting">;
/** What one comes to, with the evidence as the whole record has it, and as whoever is in no project does (`outsiders`). */
type Derived = Omit<ReturnType<typeof deriveOccurrence>, "unread"> & {
  readonly resting: Given["resting"];
  readonly outsiders: readonly Measured[];
};
/** By what two sights have one due date: its trigger's day, what gives that and its status, and the lines by which its
 *  calendar is found. */
const dueKey = ({ trigger, resting }: Given, lines: readonly LineBy[] | null): string =>
  canonical([trigger, resting && { ...resting, removed: [] }, lines]);

/** By which calculations an occurrence is told otherwise to some: one that who is in no project doesn't see (`measuredIn`),
 *  and each thing by which one is stale to some and not to all (the same, `by`), of those that count for anybody or that a
 *  change recorded before rests on. Any other is to each reading as it is to the whole record. A thing that leaves only
 *  whether the duty's rule stands not known (`meets` of a staling) takes from its readings that the duty was met, and not
 *  the calculation: it is then undetermined to them, and never overdue by that. So does an event that it goes by of which all
 *  that a reading saw was withdrawn, though others read it still by a paper of a project: whom such papers are limited to
 *  (`limits`) makes readings, and each is asked the calculation anew. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:m3nb22 — A count is a disclosure
function entriesOf(
  state: ObligationsState,
  ctx: CallContext,
  { evidenceHeld: evidence, outsiders, ask }: Derived,
  recorded: readonly Row[],
) {
  const named = (one: { readonly source: string; readonly calculation: string }) =>
    measuredIn(one.source, one.calculation);
  const rested = new Set(recorded.flatMap((row) => json<Rests>(row.rests).evidence ?? []).map((one) => named(one)));
  const open = new Set(outsiders.map(named));
  type Staling = NonNullable<Measured["stalings"]>[number];
  const isDoubt = (one: Staling) => one.meets !== undefined;
  const [limited, staling] = [new Set<string>(), new Map<string, readonly Staling[]>()];
  const keyOf = (one: Measured, { by }: Staling) => (by === null ? [] : [measuredIn(one.source, one.calculation, by)]);
  for (const one of evidence) {
    const standing = (one.stalings ?? []).filter(({ stands }) => stands);
    const isBySight = standing.length > 0 && !standing.some((by) => by.by === null && !isDoubt(by));
    const mayCount = one.when !== null && one.meets !== false && (one.current || isBySight);
    if (!open.has(named(one)) && (mayCount || rested.has(named(one)))) limited.add(named(one));
    if (mayCount && isBySight) staling.set(named(one), standing);
  }
  const lostTo = new Map<string, LimitedTo>();
  for (const { withdrawn = [], ...one } of outsiders) {
    const whole = evidence.find((other) => named(other) === named(one));
    if (whole === undefined || (whole.withdrawn ?? []).length > 0 || whole.when === null || whole.meets === false)
      continue;
    const limits = withdrawn.flatMap((event) => limitsOnce(state, ctx, event, []));
    if (limits.length > 0) lostTo.set(named(one), limits);
  }
  const asked = new Map<string, readonly Measured[]>();
  /** What a calculation goes by that was withdrawn for a reading, as who is in those of its projects is answered it. */
  const withdrawnFor = (one: Measured, set: readonly string[]): NonNullable<Measured["withdrawn"]> => {
    const limits = lostTo.get(named(one))?.flat() as readonly string[] | undefined;
    if (limits === undefined) return [];
    const projects = set.filter((project) => limits.includes(project)).sort();
    const key = projects.join(" ");
    const read = asked.get(key) ?? evidenceFor(state, withSight(ctx, projects), ask).evidence;
    asked.set(key, read);
    return read.find((other) => named(other) === named(one))?.withdrawn ?? [];
  };
  const all = new Set(evidence.map(named));
  const sees = (key: string, set: readonly string[]) => all.has(key) && (!limited.has(key) || set.includes(key));
  return {
    limits: [...lostTo.values()].flat(),
    keys: [...limited, ...evidence.flatMap((one) => (staling.get(named(one)) ?? []).flatMap((by) => keyOf(one, by)))],
    /** The evidence of a derivation as a reading has it. */
    of: ({ evidenceHeld }: Derived, set: readonly string[]): readonly Measured[] =>
      evidenceHeld.flatMap((one) => {
        if (!sees(named(one), set)) return [];
        const withdrawn = withdrawnFor(one, set);
        // It takes from the reading that the duty was met, and never makes the calculation stale to it: who is told of no cause
        // of that reads it as current.
        const lost = withdrawn.length > 0 ? { meets: null, withdrawn } : {};
        const all = staling.get(named(one));
        if (all === undefined) return [{ ...one, ...lost }];
        const its = all.filter((by) => by.by === null || keyOf(one, by).some((key) => set.includes(key)));
        const said = all.find(isDoubt)?.meets;
        const meets = its.some(isDoubt) ? null : said === undefined ? one.meets : said;
        return [{ ...one, current: its.every(isDoubt), meets, ...lost }];
      }),
    /** Whether a reading sees the calculation that a change rests on, stale to it or not. */
    isSeen: (one: Rests["evidence"], set: readonly string[]): boolean => one === null || sees(named(one), set),
  };
}

/** Derives a part of one standing obligation's occurrences as of the firing's instant, at most so many and those after
 *  the instance given, and appends a transition for each whose state differs from the last recorded, with what that state
 *  rests on. Where a due date can come before its trigger, triggers still ahead are gone through too (`lastAhead`). An
 *  occurrence once recorded is derived for as long as the obligation gives it, though its trigger, moved or counted from
 *  otherwise since, lies outside the days looked in: what was recorded last would else stand though it is so no more. What
 *  is no occurrence, its event lying outside the condition or its source not having been in force, is recorded only where it
 *  once was one, as owed no more, and whatever it is once it is one again; what is owed no more for its source having ended before it was due is an
 *  occurrence, and recorded as any. The day that sets it off, by which lines its office's calendar is found, whether it was in force, how the event lies by the amounts
 *  held of it, and what met it, is asked for each reading that the limited documents telling of these make (`readingsBy`), and what is
 *  recorded is told to those readings that lack it (`Rests.told`), one row for each state they come to, for each reason and
 *  each match or evidence that it rests on. A state that turns
 *  on an amount alone, or on its not being told, or that says that nothing is owed, rests on no match; one that says that
 *  nothing is owed goes with the documents that say so, so readings that each have it by another document have it in a row
 *  each. What the source was read to say goes with a row of its own (`SOURCE_SAID`). But
 *  where the source ended, what met it in time alone keeps it open, and it rests on that. A match whose limits can't be told
 *  makes readings as a project does, of who sees it and who doesn't (`limitsOfMatches`). Two rows
 *  of one state can't be of one instant: the second is recorded a second later (`WAITING`). So nothing is told twice, and no deadline or notice is lost, or
 *  hints at something, by what somebody can't see. A firing repeated appends nothing more. A withdrawn obligation is no
 *  longer adopted, so nothing more is recorded for it.
 *  What is stale of the evidence is asked anew before it is judged, where its source can (`EvidenceAgain`).
 *  Occurrences whose trigger source could not be read are not derived, so nothing is recorded for them. Nor is anything
 *  recorded of the part while the days of an event that its changes turned on are being worked out again
 *  (`turnsOnStale`): the obligation is marked so, with no code, since not everybody may see that event, and the next pass
 *  goes through it again.
 *  Until an event trigger's events are read to the last, and where one could not be read, the obligation is marked so. A
 *  contract's period is read beside a clause's obligation. Answers how many instances it went through, and the last where
 *  more are to come. */
// canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
async function recordPart(
  state: ObligationsState,
  ctx: CallContext,
  id: string,
  { after, most, asOf }: { readonly after: string; readonly most: number; readonly asOf: Instant },
  listed: Map<string, readonly Norm[]>,
): Promise<{ readonly done: number; readonly next: string | null }> {
  const held = seenHeld(state, ctx, id);
  markAnswered(state, ctx, id, held);
  if (held === null || held.row.withdrawn_at !== null) return { done: 0, next: null };
  const today = dayOf(state, asOf);
  const fields = fieldsOf(held);
  const days = { from: windowStart(state, held, today), to: lastAhead(state, fields, today), today };
  const instances = await instancesOf(state, ctx, id, fields, days);
  const { kind } = fields.trigger;
  const beside = recordedRefs(state, id, kind, today);
  const refs = beside.length === 0 ? instances.refs : [...new Set([...instances.refs, ...beside])].sort();
  const left = refs.filter((ref) => ref > after);
  const { source, obligor } = fields;
  const isAsked = source.kind === "norm" || source.kind === "court";
  const limits = isAsked && left.length > 0 ? limitsBehind(state, ctx, { source, obligor }, listed) : [];
  const limiting = new Set<string>(limits.flat());
  const readers = new Map<string, { readonly by: CallContext; readonly force: ForceReader }>();
  /** What reads the source as whoever is in the projects does; those that limit nothing of it any more change nothing. */
  const readerOf = (set: Iterable<string>) => {
    const projects = [...set].filter((one) => limiting.has(one)).sort();
    const by = withSight(ctx, projects);
    const reader = readers.get(projects.join(" ")) ?? { by, force: forceReader(state, by, fields) };
    readers.set(projects.join(" "), reader);
    return reader;
  };
  // Whoever sees every document found to tell of the source: one that was missed is told of by nobody.
  const force = isAsked ? readerOf(limiting).force : forceReader(state, ctx, fields);
  const version = Number(held.row.version);
  /** What an instance comes to by its trigger and its lines as a sight has them, with the evidence as the whole record has
   *  it. */
  const derive = (by: CallContext, { trigger, resting }: Given, lines: readonly LineBy[] | null): Derived => {
    const one = deriveOccurrence(state, by, id, version, fields, trigger, asOf, force, resting, null, ctx);
    const rests = lines === null ? one.rests : { ...one.rests, lines };
    return { ...one, rests, resting, outsiders: evidenceFor(state, withSight(ctx, []), one.ask).evidence };
  };
  /** What was asked anew already. Nothing is awaited from here to the recording, so no act comes between. */
  const asked = new Set<string>();
  /** Has what is stale to anybody of the evidence that may count asked anew, each once; how many were. */
  const askAgain = (evidence: readonly Measured[]): number => {
    const stale = evidence.filter(({ source, calculation, when, meets, stalings = [] }) => {
      const isNew = state.slots.again.has(source) && !asked.has(measuredIn(source, calculation));
      return isNew && when !== null && meets !== false && stalings.some(({ stands }) => stands);
    });
    for (const { source, calculation } of stale) {
      asked.add(measuredIn(source, calculation));
      state.slots.again.get(source)?.(ctx, calculation);
    }
    return stale.length;
  };
  const above = linesAbove(state, ctx);
  const lining = above(officeCounted(fields));
  const limitsOfLines = lining.flatMap((one) => limitsOfLine(state, ctx, one));
  /** What an instance comes to for each of its readings, those that share its trigger and its lines sharing one
   *  derivation. */
  const readBy = (given: Given) => {
    const found = linesFound(state, ctx, fields, given.trigger);
    const first = derive(ctx, given, found);
    // A mark that stands no more would else make a duty overdue to somebody for good.
    const again = askAgain(first.evidenceHeld);
    const one = again > 0 ? derive(ctx, given, found) : first;
    const { trigger } = given;
    const event = trigger.kind === "event" ? eventOf(state.time, ctx, trigger.ref) : null;
    const dating = event?.ok ? limitsOfEvent(state, event.value) : [];
    const matched = limitsOfMatches(state, ctx, one.matches, trigger.kind === "event" ? trigger.ref : null);
    const recorded = standingOf(state, held, one.occurrence.key);
    const measured = entriesOf(state, ctx, one, recorded);
    const { sets, ...among } = readingsBy(
      state,
      [
        // The day first, since all else hangs on it.
        dating,
        limitsOfLines,
        one.rests.force === null && dating.length === 0 ? [] : limits,
        // Each event's own alone, since only so many projects are told apart.
        limitsOfFacts(state, ctx, one.lies?.by ?? []),
        matched.limits,
        measured.limits,
        [...matched.untold, ...measured.keys].map((one) => [one]) as unknown as LimitedTo,
      ],
      recorded.map((one) => json<Rests>(one.rests)),
    );
    const moving = new Set<string>([...dating, ...limitsOfLines].flat());
    const bySight = new Map<string, Derived | null>([[[...moving].sort().join(" "), one]]);
    const byDue = new Map<string, Derived>([[dueKey(given, found), one]]);
    /** The derivation of who is in the projects; `null` where they don't see the event, or that it names the entity. */
    const derivedFor = (set: readonly string[]): Derived | null => {
      const projects = set.filter((one) => moving.has(one)).sort();
      const key = projects.join(" ");
      const known = bySight.get(key);
      if (known !== undefined) return known;
      const by = withSight(ctx, projects);
      const { trigger: its, resting } = trigger.kind === "event" ? ofEvent(state, by, held, trigger.ref) : given;
      if (its?.ref !== trigger.ref) {
        bySight.set(key, null);
        return null;
      }
      const as = { trigger: its, resting };
      const lines = linesFound(state, by, fields, its);
      const due = dueKey(as, lines);
      const derived = byDue.get(due) ?? derive(by, as, lines);
      byDue.set(due, derived);
      bySight.set(key, derived);
      return derived;
    };
    const bySet = sets.map((set) => ({ set, one: derivedFor(set) }));
    return {
      ...one,
      among,
      matched,
      measured,
      recorded,
      bySet,
      isDated: dating.length > 0,
      count: byDue.size + again * ASKED,
    };
  };
  const derived: ReturnType<typeof readBy>[] = [];
  const unreadNow: SourceUnread[] = [];
  let [done, last] = [0, after];
  for (const ref of left) {
    if (done >= most) break;
    last = ref;
    const given = instances.read(ref) ?? stillGiven(state, ctx, held, kind, ref);
    if (given !== null && "unread" in given) unreadNow.push(given.unread);
    const one = given === null || "unread" in given ? null : readBy(given);
    if (one !== null) derived.push(one);
    done += one?.count ?? 1;
  }
  const next = left.length > 0 && last !== left.at(-1) ? last : null;
  derived.sort((a, b) => byDay(a.occurrence.trigger, b.occurrence.trigger));
  // An answer that decides nothing is recorded as whoever is in no project reads it, and each is told their own.
  let read: InForceRead | undefined;
  const leastRead = (): InForceRead => {
    read ??= forceReader(state, withSight(ctx, []), fields)({ earliest: today, latest: today }).read;
    return read;
  };
  const turning = [
    ...derived.flatMap(({ matched }) => matched.events),
    ...lining.flatMap(({ dated }) => dated.map(({ event }) => event)),
  ];
  const isStale = turnsOnStale(
    state,
    ctx,
    source,
    derived.flatMap(({ recorded }) => recorded),
    turning,
  );
  const missed = instances.unread ?? unreadNow[0];
  const refused = missed ?? (isStale ? { why: "refused" as const, code: null } : undefined);
  const texts = json<readonly Behind[]>(held.row.behind ?? "[]").map(({ document }) => document);
  inTransaction(state, ctx, (tx) => {
    if (after === "") runIn(tx, sql`DELETE FROM ${EVENTS_UNREAD} WHERE obligation = ${id}`);
    if (refused !== undefined) markUnread(tx, id, refused, asOf);
    if (next === null) runIn(tx, sql`DELETE FROM ${EVENTS_UNREAD} WHERE obligation = ${id} AND why = 'truncated'`);
    else markUnread(tx, id, { why: "truncated", code: null }, asOf);
    for (const { occurrence, lies, among, matched, measured, recorded, bySet, isDated } of isStale ? [] : derived) {
      const { key } = occurrence;
      const amounting = new Set<string>(limitsOfFacts(state, ctx, lies?.by ?? []).flat());
      const liesTo = new Map<string, ReturnType<typeof liesOf>>();
      /** How it lies as whoever is in the projects reads it; those that limit none of its amounts change nothing. */
      const liesFor = (set: readonly string[], { occurrence: { trigger }, resting }: Derived) => {
        const projects = set.filter((one) => amounting.has(one));
        const as = canonical([projects, resting?.aliases ?? []]);
        const known = liesTo.get(as);
        if (known !== undefined) return known;
        const lies = liesOf(state, withSight(ctx, projects), fields, trigger, resting);
        liesTo.set(as, lies);
        return lies;
      };
      /** Whether some reading has no occurrence though it sees the event: its day lies outside those looked in. */
      let isElsewhere = false;
      const readings = bySet.flatMap(({ set, one: its }) => {
        if (its === null) return [];
        const { trigger } = its.occurrence;
        const { force = null, ...others } = its.rests;
        const { by, force: reader } = readerOf(set);
        const lies = liesFor(set, its);
        // Whoever is in all of them reads by the whole record.
        const own = withSight(ctx, set);
        const sight = set.length === among.projects.length ? ctx : own;
        // Its last change is asked of a match by the same, or it would lack one at every pass.
        const asks: MatchSight = (match) => {
          const name = namedIn(match);
          // A payment recorded before its match's time was kept is named without it among the projects of that change.
          const isOld = match.payment !== null && match.at === undefined && among.projects.includes(name);
          return !matched.untold.has(name) && !isOld ? sight : set.includes(name) ? ctx : null;
        };
        const evidence = measured.of(its, set);
        const standing = its.by(reader, lies, sight, asks, evidence);
        const { none, stands } = standing;
        const end = force === null || stands === "discharged" ? null : standing.sourceEnded;
        /** What an earlier change is to the reading, by the very sight that it is derived with. */
        const judge = (one: Row): Judged => {
          if (!isTheirs(state, own, one, held.gone(text(one.recorded_at) as Instant), set)) return "apart";
          const { concerning = null, governing = null, status = null, ...on } = json<Rests>(one.rests);
          const isGiven =
            trigger.kind !== "event" || eventSeen(state, sight, trigger.ref, { entity: concerning, governing, status });
          const lines = linesOf(one, on, held.versions, above);
          return isGiven && metSeen(state, sight, on, lines, asks) && measured.isSeen(on.evidence, set)
            ? "seen"
            : "hidden";
        };
        const last = changesTold(recorded, judge).at(-1)?.said;
        // An event outside the days, by a limited document, is one of theirs only where they were told of it.
        if (isDated && last === undefined && !isWithin(trigger, days)) {
          isElsewhere = true;
          return [];
        }
        // What an exception had excused already is changed by no end, so none is recorded of it.
        const { sourceEnded: _, heldAgainst: __, sourceInForce, ...rest } = its.occurrence.derivation;
        const least = force === null ? leastRead() : null;
        const isOwn = least !== null && untold(sourceInForce) !== untold(least);
        const derivation: Occurrence["derivation"] = {
          ...rest,
          sourceInForce: least ?? standing.inForce,
          ...(end === null ? {} : { sourceEnded: end }),
          ...(lies === null ? {} : { heldAgainst: heldAgainst(lies) }),
        };
        const back = none === "source" ? "back" : (none ?? (end === null ? null : "ended"));
        // What of it a match or evidence has no part in, and what alone keeps it open where they do.
        const byAmount = none === "outside" || (back === null && standing.byAmount);
        const isOpenByMet = byAmount && standing.openByMet;
        // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
        const isByMatch = back === null && (!byAmount || isOpenByMet);
        const met = isByMatch
          ? { match: standing.match, dated: standing.dated, evidence: standing.evidence }
          : { match: null, dated: [], evidence: null };
        const reached: OccurrenceState = back === null ? stands : "discharged";
        // Of the days that it may be due on the last has no end where the office's closed days aren't known.
        const hasNoLast = isEndless(dueValue(its.occurrence.due as unknown as DueDate));
        const isBetween =
          reached === "undetermined" &&
          (standing.reason === "due_between_days" || (hasNoLast && standing.reason === "due_not_computed"));
        const now: Said = {
          ...{ state: reached, ground: back, match: met.match, evidence: met.evidence, isBetween },
          ...{ lies: lies?.lies, isCalledOff: others.calledOff === true },
          // One whose source ended before that day came is undetermined by that, and not since the day passed.
          isDayUnfound:
            reached === "undetermined" &&
            (standing.reason === "due_day_not_found" || standing.reason === "event_withdrawn") &&
            (comesAt(its.occurrence.due as unknown as DueDate) ?? 0) <= Date.parse(asOf),
        };
        const as = {
          ...{ set, by, its, force, others, isOwn, holds: standing.holds, reached, back, met, lies, isBetween },
        } as const;
        return [{ ...as, isLacking: isChange(last, now), derivation, cause: causeOf(last, now) }];
      });
      type Reading = (typeof readings)[number];
      const withEnd = readings.some(({ back }) => back === "ended");
      // What was passed over by its day is named outright: whoever doesn't see it is told their own answer beside the change.
      const behind = ({ by, force, derivation: { sourceInForce } }: Pick<Reading, "by" | "force" | "derivation">) =>
        force &&
        withPassed(forceBehind(state, by, { source: force.source, obligor }, sourceInForce, force.days, withEnd));
      const amountsIn = (one: Pick<Reading, "lies">) => documentsOfFacts(state, ctx, one.lies?.by ?? []);
      /** The documents that say to a reading that nothing is owed: of its source's answer, or of its event's amounts. No
       *  other state rests on one of these. */
      const saidBy = (one: Reading): readonly string[] =>
        one.back === "outside" ? amountsIn(one) : one.back === null ? [] : (behind(one)?.documents ?? []);
      let isTold = false;
      const record = (told: readonly [Reading, ...Reading[]]): void => {
        const [first] = told;
        const { back, reached, met, cause, its, force, others, isOwn, isBetween } = first;
        const { trigger } = its.occurrence;
        const isGone = back !== null;
        // One of this very instant has the key, one that stands no more and that a hold keeps, or other readings': the
        // next pass records it, a second later.
        const same = sql`SELECT state FROM ${TRANSITION} WHERE obligation = ${id} AND occurrence = ${key} AND state = ${reached} AND as_of = ${asOf}`;
        if (runIn(tx, same).length > 0) {
          runIn(tx, sql`UPDATE ${RUN} SET due = ${WAITING} WHERE due = 0`);
          return;
        }
        // What is owed no more goes with the documents that say so, so it is recorded as those read it who see the least;
        // any other state by those who see the most.
        const as = isGone ? first : (told.at(-1) ?? first);
        const { holds, derivation, lies } = as;
        const idsOf = (one: ReturnType<typeof behind>) =>
          [...new Set([...(one?.documents ?? []), ...(one?.norms ?? [])])].sort();
        const bears = behind(as);
        const on = () =>
          told.map((one) => [
            ...new Set([...idsOf(behind(one)).filter((id) => !id.startsWith("EVT-")), ...amountsIn(one)]),
          ]);
        const condition = conditionOf(fields);
        const rests: Rests = {
          ...others,
          ...met,
          force: force && {
            ...force,
            holds,
            by: idsOf(bears),
            events: bears?.events ?? [],
            ...(back === "ended" ? { ended: true as const } : {}),
          },
          ...(isOwn ? { own: true as const } : {}),
          ...(isBetween ? { between: true as const } : {}),
          ...(lies === null || condition === null ? {} : { amounts: { condition, lies: lies.lies, by: lies.by } }),
          // Past the first four, whom a change is told to is kept though it be to all: some see more than their reading.
          ...(told.length === readings.length && !isElsewhere && !isPastApart(among)
            ? {}
            : {
                told: {
                  ...{ ...among, sets: told.map(({ set }) => set), on: on() },
                  ...(among.projects.some((one) => one.startsWith("{")) ? { ask: its.ask } : {}),
                },
              }),
        };
        // What is owed no more goes with whatever said so; any other state with what its trigger's day and the lines by which
        // its due date was counted were read from alone.
        const days = triggerFrom(state, ctx, id, { trigger }, rests);
        const lines = (rests.lines ?? []).flatMap((one) => documentsOfLine(state, ctx, one));
        const documents = [...new Set<string>([...days, ...lines, ...saidBy(as)])].sort();
        const { sourceInForce, sourceEnded } = derivation;
        const rested = {
          ...withoutSource(derivation),
          ...(derivation.heldAgainst && { heldAgainst: derivation.heldAgainst }),
        };
        const said = { sourceInForce, ...(sourceEnded === undefined ? {} : { sourceEnded }) };
        const saidIn = answerFrom(state, ctx, fields, sourceInForce);
        const at = recordedAt(state, held, [...texts, ...documents, ...saidIn]);
        const change = { obligation: id, occurrence: key, state: reached, as_of: asOf, recorded_at: at };
        if (!isTold) tell(state, tx, { obligation: id as ObligationId, occurrence: key, did: "state_recorded", at });
        isTold = true;
        must(
          append(tx, TRANSITION, {
            ...change,
            cause,
            trigger: JSON.stringify(trigger),
            derivation: untold(placeless(rested, held.gone(at))),
            rests: JSON.stringify({ ...rests, eventBeside: eventBeside(state, ctx, { trigger }, rests) }),
            documents: canonical(documents),
            author: ctx.caller,
          }),
          "a transition",
        );
        must(
          append(tx, SOURCE_SAID, {
            ...change,
            said: untold(placeless(said, held.gone(at))),
            documents: canonical(saidIn),
          }),
          "what its source said",
        );
      };
      const lacking = readings.filter((one) => one.isLacking);
      // One row rests on one day, one match or evidence and has one cause, so that none tells a reader what it is for others.
      type Alike = { readonly told: [Reading, ...Reading[]]; readonly by: readonly string[] };
      const alike = new Map<string, Alike[]>();
      for (const one of lacking) {
        const { back, reached, met, cause, its, others, isBetween } = one;
        // One whose amount isn't known is a state of its own, though another reading is undetermined by its dates.
        const isUnknown = reached === "undetermined" && one.lies?.lies === "undetermined";
        const as = JSON.stringify([back, reached, isUnknown, isBetween, met, cause, its.occurrence.trigger, others]);
        // The smallest come first, by whose documents a row goes: one that doesn't have it by all of these has its own.
        const own = saidBy(one);
        const rows = alike.get(as) ?? [];
        const row = rows.find(({ by }) => by.every((document) => own.includes(document)));
        if (row === undefined) alike.set(as, [...rows, { told: [one], by: own }]);
        else row.told.push(one);
      }
      // Where one has to wait, it is no day that passed, nor what those who see the least are told: they come first.
      const isPassed = ({ told: [{ cause }] }: Alike) =>
        Number(cause === "due_passed" || cause === "due_may_have_passed");
      for (const { told } of [...alike.values()].flat().sort((a, b) => isPassed(b) - isPassed(a))) record(told);
    }
    return accept(true);
  });
  return { done, next };
}

/** The consumer `obligation-transitions`: due at once while a pass is under way or an act marked it, a second after a pass
 *  that left a change waiting, else an interval after the last pass while any obligation is held. Each firing works through the obligations in id order, and through
 *  the instances of each one's trigger, from where the last stopped, at most `PART` of them and within its budget, at
 *  least one a firing. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function transitionsConsumer(state: ObligationsState): ConsumerSpec {
  const due = (now: Instant): Instant | null => {
    const [run] = state.rows(sql`SELECT * FROM ${RUN}`);
    if (run !== undefined && (run.cursor !== null || Number(run.due) === 1)) return now;
    if (heldIds(state).length === 0) return null;
    const last = run === undefined ? 0 : Number(run.last_ms);
    const wait = Number(run?.due) === WAITING ? 1000 : INTERVAL_MS;
    return new Date(last + wait).toISOString().replace(/\.\d{3}Z$/, "Z") as Instant;
  };
  return {
    name: "obligation-transitions",
    phase: must(parsePhase(PHASE), "the transitions' phase"),
    wake: due,
    due,
    run: async (ctx, began) => {
      const served = state.serve();
      const startMs = served.nowMs();
      const moved = (statement: Statement): void => {
        inTransaction(served, ctx, (tx) => {
          runIn(tx, statement);
          return accept(true);
        });
      };
      const [run] = served.rows(sql`SELECT * FROM ${RUN}`);
      const isUnderWay = run !== undefined && run.cursor !== null;
      const asOf = secondOf(Date.parse(began)) as Instant;
      // A match may be held as made in the next second (`keptAt` of time), which this pass doesn't read yet.
      const isAhead = () => served.rows(sql`SELECT 1 AS one FROM ${MATCH} WHERE made_at > ${asOf} LIMIT 1`).length > 0;
      if (!isUnderWay)
        inTransaction(served, ctx, (tx) => {
          fillFeed(tx);
          runIn(
            tx,
            sql`INSERT INTO ${RUN} (one, cursor, due, last_ms) VALUES (1, '', ${isAhead() ? WAITING : 0}, 0) ON CONFLICT (one) DO UPDATE SET cursor = '', due = excluded.due, under = NULL, instance = NULL`,
          );
          return accept(true);
        });
      const cursor = isUnderWay ? text(run.cursor) : "";
      const afterIn = (id: string): string => (isUnderWay && run.under === id ? text(run.instance) : "");
      const listed = new Map<string, readonly Norm[]>();
      let taken = 0;
      for (const id of heldIds(served)) {
        if (id <= cursor) continue;
        if (taken >= PART || (taken > 0 && served.nowMs() - startMs > BUDGET_MS)) return { endedRows: true };
        const { done, next } = await recordPart(
          served,
          ctx,
          id,
          { after: afterIn(id), most: PART - taken, asOf },
          listed,
        );
        // An obligation with nothing to derive is read all the same.
        taken += Math.max(done, 1);
        if (next !== null) {
          moved(sql`UPDATE ${RUN} SET under = ${id}, instance = ${next} WHERE one = 1`);
          return { endedRows: true };
        }
        moved(sql`UPDATE ${RUN} SET cursor = ${id}, under = NULL, instance = NULL WHERE one = 1`);
      }
      moved(sql`UPDATE ${RUN} SET cursor = NULL, last_ms = ${served.nowMs()} WHERE one = 1`);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

/** The position of a recorded change in every page of them: what the change says of itself, its table's own key, so
 *  that it names one change and tells nothing of how many were recorded before it, those the call may not see among
 *  them. */
// canon:m3nb22 — A count is a disclosure
const positionOf = ({ obligation, occurrence, state, asOf }: Transition): string =>
  canonical([obligation, occurrence, state, asOf]);

/** The recorded change of a key, where the call may see it. */
function changeOf(
  state: ObligationsState,
  seen: (row: Record<string, unknown>) => unknown,
  [obligation, occurrence, reached, asOf]: readonly [string, string, string, string],
): Record<string, unknown> | undefined {
  return state
    .rows(
      sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND occurrence = ${occurrence} AND state = ${reached} AND as_of = ${asOf}`,
    )
    .find((row) => seen(row) !== null);
}
/** Whether the call may see one recorded change; one never recorded answers as one it may not. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const changeSeenRead = (
  state: ObligationsState,
  ctx: CallContext,
  { obligation, occurrence, state: reached, asOf }: Pick<Transition, "obligation" | "occurrence" | "state" | "asOf">,
): boolean => changeOf(state, transitionSight(state, ctx), [obligation, occurrence, reached, asOf]) !== undefined;

/** Who may see one recorded change, asked with a sight of the whole record. */
export function changeLimitsRead(
  state: ObligationsState,
  whole: CallContext,
  { obligation, occurrence, state: reached, asOf }: Pick<Transition, "obligation" | "occurrence" | "state" | "asOf">,
): ChangeLimits {
  const row = changeOf(state, transitionSight(state, whole), [obligation, occurrence, reached, asOf]);
  return row === undefined ? SEEN_BY_NOBODY : limitsOf(state, whole, row);
}

/** Where in the order recorded a page after the position goes on from, or `null` where the position names no recorded
 *  change the call may see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function placeAfter(
  state: ObligationsState,
  seen: (row: Record<string, unknown>) => unknown,
  position: string,
): number | null {
  let named: unknown;
  try {
    named = JSON.parse(position);
  } catch {
    return null;
  }
  if (!Array.isArray(named) || named.length !== 4 || !named.every((one) => typeof one === "string")) return null;
  const made = changeOf(state, seen, named as [string, string, string, string]);
  return made === undefined ? null : Number(made.write_order);
}

/** Reads recorded changes in write order after a position, a batch at a time, keeping what the reader makes of each it
 *  takes, until the page holds one more than its limit or the rows end; a reader that answers `"stop"` ends the read. */
function scan(
  state: ObligationsState,
  after: number,
  limit: number,
  batch: (after: number) => readonly Record<string, unknown>[],
  take: (row: Record<string, unknown>) => Transition | "stop" | null,
): Transition[] {
  const out: Transition[] = [];
  let from = after;
  for (;;) {
    const rows = batch(from);
    for (const row of rows) {
      const taken = take(row);
      if (taken === "stop") return out;
      if (taken !== null) out.push(taken);
      if (out.length > limit) return out;
    }
    const last = rows.at(-1);
    if (rows.length < BATCH || last === undefined) return out;
    from = Number(last.write_order);
  }
}

/** Takes an obligation (or every one the call may see), an occurrence's key (or every one), a day (or every one), a
 *  position and a limit, and answers a page of the transitions recorded on or before that day that the call may see,
 *  in the order recorded. Read from storage a batch at a time, by obligation and occurrence where named. */
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export async function transitionsRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Transition>, "arguments_malformed" | "date_malformed" | "obligation_unknown" | "position_malformed"> {
  const args = parseTransitions(given);
  if (!args.ok) return args;
  const a = args.value;
  const limit = pageLimit(a.limit);
  if (limit === null) return refuse("arguments_malformed");
  if (a.knownOn !== null && !isCalendarDateText(a.knownOn)) return refuse("date_malformed");
  if (a.obligation !== null && seenHeld(state, ctx, a.obligation) === null) return refuse("obligation_unknown");
  const seen = transitionSight(state, ctx);
  const after = a.after === null ? 0 : placeAfter(state, seen, a.after);
  if (after === null) return refuse("position_malformed");
  const obligation = a.obligation;
  const occurrence = a.occurrence;
  const batch = (from: number) =>
    obligation === null
      ? state.rows(
          sql`SELECT * FROM ${TRANSITION} WHERE write_order > ${from} AND (${occurrence} IS NULL OR occurrence = ${occurrence}) ORDER BY write_order LIMIT ${BATCH}`,
        )
      : state.rows(
          sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND (${occurrence} IS NULL OR occurrence = ${occurrence}) AND write_order > ${from} ORDER BY write_order LIMIT ${BATCH}`,
        );
  // Rows are recorded in time order, so the first recorded after the day ends the read.
  const rows = scan(state, after, limit, batch, (row) =>
    a.knownOn !== null && dayOf(state, text(row.recorded_at)) > a.knownOn ? "stop" : seen(row),
  );
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page,
    next: rows.length > limit && last !== undefined ? positionOf(last) : null,
  });
}

/** The state recorded as known on a day that the call may see: the latest such transition recorded on or before it,
 *  or `null` where none was recorded (for an occurrence just derived too). */
// canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
export function stateKnownOnRead(
  state: ObligationsState,
  ctx: CallContext,
  obligation: ObligationId,
  occurrence: OccurrenceKey,
  day: string,
): Outcome<Transition | null, "date_malformed" | "obligation_unknown" | "occurrence_unknown"> {
  if (!isCalendarDateText(day)) return refuse("date_malformed");
  if (seenHeld(state, ctx, obligation) === null) return refuse("obligation_unknown");
  if (!isOccurrenceKey(occurrence)) return refuse("occurrence_unknown");
  const seen = transitionSight(state, ctx);
  const known = state
    .rows(
      sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND occurrence = ${occurrence} ORDER BY write_order`,
    )
    .flatMap((row) => (dayOf(state, text(row.recorded_at)) <= day ? (seen(row) ?? []) : []))
    .at(-1);
  return accept(known ?? null);
}

/** Whether nothing is owed under an obligation any more: it is withdrawn, or a revision made a power of the duty;
 *  memoised for one read. */
function owesNothingBy(state: ObligationsState): (obligation: string) => boolean {
  const memo = new Map<string, boolean>();
  return (obligation) => {
    let owesNothing = memo.get(obligation);
    if (owesNothing === undefined) {
      const [row] = state.rows(sql`SELECT withdrawn_at, modality FROM ${OBLIGATION} WHERE id = ${obligation}`);
      owesNothing = row === undefined || row.withdrawn_at !== null || text(row.modality) !== "duty";
      memo.set(obligation, owesNothing);
    }
    return owesNothing;
  };
}

/** Whether a person named obligor is, on the day the read is made, under a law `substrate/norm-binding` answers is a
 *  benchmark for them, memoised for one read: such an obligation could not be declared now, and the binding reader
 *  leaves it out, so its recorded changes reach no "Noticed" and no live deadline while that stands. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
// canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
export function benchmarkedFor(state: ObligationsState, ctx: CallContext): (obligation: string) => boolean {
  const today = dayOf(state, state.now());
  const memo = new Map<string, boolean>();
  return (obligation) => {
    let benchmarked = memo.get(obligation);
    if (benchmarked === undefined) {
      const held = seenHeld(state, ctx, obligation);
      benchmarked = held !== null && obligorBinding(state, ctx, fieldsOf(held), today)?.answer === "benchmark";
      memo.set(obligation, benchmarked);
    }
    return benchmarked;
  };
}

/** The transitions to overdue of adopted obligations recorded after the position that the call may see, each once,
 *  with the position to read after: the feed the slice that shows "Noticed" reads. A position is one this read made
 *  for a call that may see it, so one naming a transition the call may not see is refused as one this package did not
 *  make. An obligation withdrawn, a prohibition, one that a revision made a power, or a person's under a law that is a benchmark for
 *  them today, is left out. */
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function overdueNoticedRead(
  state: ObligationsState,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
): Outcome<
  { readonly items: readonly Transition[]; readonly next: OverduePosition | null },
  "arguments_malformed" | "position_malformed"
> {
  if (pageLimit(limit, NOTICED_MAX) === null) return refuse("arguments_malformed");
  const seen = transitionSight(state, ctx);
  const from = after === null ? 0 : placeAfter(state, (row) => (row.state === "overdue" ? seen(row) : null), after);
  if (from === null) return refuse("position_malformed");
  const owesNothing = owesNothingBy(state);
  const benchmarked = benchmarkedFor(state, ctx);
  const rows = scan(
    state,
    from,
    limit - 1,
    (from) =>
      state.rows(
        sql`SELECT * FROM ${TRANSITION} WHERE state = 'overdue' AND write_order > ${from} ORDER BY write_order LIMIT ${BATCH}`,
      ),
    (row) => (owesNothing(text(row.obligation)) || benchmarked(text(row.obligation)) ? null : seen(row)),
  );
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page,
    next: last === undefined ? after : (positionOf(last) as OverduePosition),
  });
}

/** The states of an occurrence whose deadline is still ahead or has passed unmet. */
const LIVE: ReadonlySet<string> = new Set(["pending", "overdue", "undetermined"]);

/** The live deadlines time reads under the name `obligations`: each occurrence of a standing obligation whose last
 *  recorded transition that the call sees leaves it pending, overdue or undetermined, where the
 *  obligation is a duty, is not a person's under a law that is a benchmark for them today and still gives what started it, with
 *  what its due date is counted from as that stands now. Which they are is read from the recorded transitions alone: the
 *  last of each occurrence that is told to the call (`Rests.told`), picked in storage. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function liveDeadlinesRead(
  state: ObligationsState,
  ctx: CallContext,
): Outcome<readonly LiveDeadline[], ForeignCode> {
  const seen = changeSight(state, ctx);
  const benchmarked = benchmarkedFor(state, ctx);
  const out: LiveDeadline[] = [];
  const byObligation = new Map<string, Held | null>();
  for (const latest of state.rows(
    sql`SELECT t.*, MAX(t.write_order) AS last FROM ${TRANSITION} AS t JOIN ${OBLIGATION} AS o ON o.id = t.obligation WHERE o.withdrawn_at IS NULL GROUP BY t.obligation, t.occurrence ORDER BY t.obligation, t.occurrence`,
  )) {
    const obligation = text(latest.obligation);
    if (!byObligation.has(obligation)) byObligation.set(obligation, seenHeld(state, ctx, obligation));
    const held = byObligation.get(obligation) ?? null;
    if (held === null || !isDuty(fieldsOf(held))) continue;
    // The last may be one that stands no more, which a hold keeps, one told to others alone, or one that rests on what the
    // call doesn't see, as a match: it counts for nothing, and the one before it for all. One that says again what the last
    // before it says (`changesTold`) says the same state, so it isn't asked for.
    const isOne = (one: Row) => seen(one).is === "seen";
    const row = isOne(latest) ? latest : recordedOf(state, obligation, text(latest.occurrence)).findLast(isOne);
    if (row === undefined || !LIVE.has(text(row.state)) || benchmarked(obligation)) continue;
    const { triggerSource } = json<Rests>(row.rests);
    const trigger = givenNow(state, ctx, held, json<OccurrenceTrigger>(row.trigger), triggerSource);
    const ask = trigger === null ? null : dueAsked(fieldsOf(held), trigger);
    if (trigger === null || ask === null) continue;
    out.push({ deadline: text(row.occurrence), ask });
  }
  return accept(out);
}
