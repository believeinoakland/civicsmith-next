// Each change of an occurrence's state, recorded append-only in obligations' own scope by the consumer
// `obligation-transitions` alone, and the reads of what was recorded: by date (`transitionsOf`,
// `transitionsFor`, `stateKnownOn`), the feed of overdue occurrences that reaches members once as "Noticed"
// (`overdueNoticed`), and the live deadlines time reads.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { LiveDeadline } from "@civicsmith/substrate-calendar";
import type { Page } from "@civicsmith/substrate-entities";
import type { Norm } from "@civicsmith/substrate-norms";
import { dueAsked, isOccurrenceKey, occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { eventOf } from "@civicsmith/substrate-time";
import type {
  ChangeLimits,
  ObligationId,
  Occurrence,
  OccurrenceKey,
  OccurrenceState,
  OccurrenceTrigger,
  OverduePosition,
  SourceUnread,
  Transition,
  TransitionCause,
} from "../contract.ts";
import { type Behind, daysFrom, eventBeside } from "./behind.ts";
import { conditionOf, documentsOfFacts, heldAgainst, liesOf, limitsOfFacts } from "./condition-read.ts";
import { parseTransitions } from "./declare.ts";
import { fillFeed, tell, tellUnanswered } from "./feed.ts";
import { obligorBinding } from "./fields.ts";
import { type ForceReader, forceBehind, forceReader, withSight } from "./force.ts";
import { fieldsOf, type Held, heldIds, obligationRow, seenHeld } from "./held.ts";
import { lastAhead } from "./how-far.ts";
import { givenNow, recorded } from "./named.ts";
import { dayOf, deriveOccurrence, type Instance, instancesOf, windowStart } from "./occurrences.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  daysStand,
  isTheirs,
  limitsOf,
  type Rests,
  SEEN_BY_NOBODY,
  sameMatch,
  takenBack,
  transitionSight,
} from "./rests.ts";
import { canonical, isCalendarDateText, json, pageLimit, placeless, secondOf, text, textOrNull } from "./shapes.ts";
import { inTransaction, type ObligationsState, runIn } from "./state.ts";
import { EVENTS_UNREAD, OBLIGATION, RUN, TRANSITION } from "./tables.ts";
import { limitsBehind, readingsBy } from "./whom.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** How long one firing works before it stops and leaves its pass due: the firing's budget is shared by every
 *  consumer. */
// canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
const BUDGET_MS = 1000;
/** The most instances one firing goes through. The platform's clock stands still while code runs that waits on nothing, so
 *  a budget of time alone would let one obligation with thousands of events run on past what a request may take. */
const PART = 200;
/** How long after a pass ends the next is due while any obligation is held, so an occurrence's due date passing is
 *  recorded within this interval: an hour. */
const INTERVAL_MS = 3_600_000;
/** The consumer's phase: after the packages whose facts it reads, time's rebuild of the days that a purge left stale (40)
 *  among them. */
const PHASE = 41;
/** The most transitions `overdueNoticed` answers at once. */
const NOTICED_MAX = 500;

/** How many recorded changes a read takes from storage at once while it fills a page with those the call may see. */
const BATCH = 200;

/** Why a state changed, from the last recorded (its state and what it rested on) and what is derived now: an amount, where
 *  the event lies otherwise by it to the trigger's condition, or that was given or taken away; else a match is
 *  the cause where the governing match differs from the one the last change rested on, whatever second it was made in. */
// canon:35b01g — Transition, of an occurrence
function causeOf(
  last: { readonly state: string; readonly rests: Rests } | undefined,
  now: OccurrenceState,
  rests: Rests,
): TransitionCause {
  if (last === undefined) return "first_derived";
  if (last.rests.amounts?.lies !== rests.amounts?.lies) return "source_changed";
  if (rests.match !== null && rests.match.isTakenBack !== true && !sameMatch(rests.match, last.rests.match))
    return "matched";
  if (rests.evidence !== null && (now === "met" || now === "met_late")) return "evidence_read";
  if (last.state === "pending" && now === "overdue") return "due_passed";
  return "source_changed";
}

/** The changes recorded for an occurrence, whoever may see them, of which the days still stand where they were read, the
 *  last first. */
const recordedOf = (state: ObligationsState, { row: { id }, gone }: Held, key: string): readonly Row[] =>
  state
    .rows(
      sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${text(id)} AND occurrence = ${key} ORDER BY write_order DESC`,
    )
    .filter((one) => daysStand(state, one, gone(text(one.recorded_at) as Instant)));

/** A derivation as it is recorded: what a source told the pass that something went is that call's alone, and each reader is
 *  told their own beside the duty, so nothing of it is kept. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
const untold = (derivation: Occurrence["derivation"]): string =>
  JSON.stringify(derivation, (name, value) => (name === "removed" ? [] : value));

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

/** Whether the days of an event that these recorded changes turned on are being worked out again, as between a purge and
 *  time's rebuild: one that their source, where it is the one given, was in force or ended by, or that dated what met them.
 *  Beneath, such an event reads as one that nobody sees, so that an end that stands would read as none. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
function turnsOnStale(state: ObligationsState, ctx: CallContext, source: unknown, changes: readonly Row[]): boolean {
  const named = changes.flatMap((row) => {
    const { force = null, dated = [], match } = json<Rests>(row.rests);
    const isOfSource = force !== null && canonical(force.source) === canonical(source);
    return [...(isOfSource ? [...force.by, ...force.events] : []), ...dated, match?.event ?? ""];
  });
  const events = new Set(named.map((one) => (typeof one === "string" ? one : one.event)));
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

/** Derives a part of one standing obligation's occurrences as of the firing's instant, at most so many and those after
 *  the instance given, and appends a transition for each whose state differs from the last recorded, with what that state
 *  rests on. Where a due date can come before its trigger, triggers still ahead are gone through too (`lastAhead`). An
 *  occurrence once recorded is derived for as long as the obligation gives it, though its trigger, moved or counted from
 *  otherwise since, lies outside the days looked in: what was recorded last would else stand though it is so no more. What
 *  is no occurrence, its event lying outside the condition or its source not having been in force, is recorded only where it
 *  once was one, as owed no more, and whatever it is once it is one again; what is owed no more for its source having ended before it was due is an
 *  occurrence, and recorded as any. Whether it was in force, and how the event lies by the amounts
 *  held of it, is asked for each reading that the limited documents telling of these make (`readingsBy`), and what is
 *  recorded is told to those readings that lack it (`Rests.told`), one row for each state they come to. A state that turns
 *  on an amount alone, or on its not being told, rests on no match, which may be to an event that the reader can't see; but
 *  where the source ended, what met it in time alone keeps it open, and it rests on that. So nothing is told twice, and no deadline or notice is lost, or
 *  hints at something, by what somebody can't see. A firing repeated appends nothing more. A withdrawn obligation is no
 *  longer adopted, so nothing more is recorded for it.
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
  const part = left.slice(0, most);
  const next = left.length > part.length ? (part.at(-1) ?? null) : null;
  const read = part
    .map((ref) => instances.read(ref) ?? stillGiven(state, ctx, held, kind, ref))
    .filter((one) => one !== null);
  const { source } = fields;
  const isAsked = source.kind === "norm" || source.kind === "court";
  const limits = isAsked && read.length > 0 ? limitsBehind(state, ctx, source, listed) : [];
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
  const derived = read
    .flatMap((one) => ("unread" in one ? [] : [one]))
    .sort((a, b) => byDay(a.trigger, b.trigger))
    .map(({ trigger, resting }) => {
      const one = deriveOccurrence(
        state,
        ctx,
        id,
        Number(held.row.version),
        fields,
        trigger,
        asOf,
        force,
        resting,
        null,
      );
      // Each event's own alone, since only so many projects are told apart.
      const limitedTo = limitsOfFacts(state, ctx, one.lies?.by ?? []);
      return { ...one, resting, amounts: limitedTo };
    });
  const changes = new Map(derived.map(({ occurrence: { key } }) => [key, recordedOf(state, held, key)]));
  const isStale = turnsOnStale(state, ctx, source, [...changes.values()].flat());
  const missed = instances.unread ?? read.flatMap((one) => ("unread" in one ? [one.unread] : []))[0];
  const refused = missed ?? (isStale ? { why: "refused" as const, code: null } : undefined);
  const texts = json<readonly Behind[]>(held.row.behind ?? "[]").map(({ document }) => document);
  inTransaction(state, ctx, (tx) => {
    if (after === "") runIn(tx, sql`DELETE FROM ${EVENTS_UNREAD} WHERE obligation = ${id}`);
    if (refused !== undefined) markUnread(tx, id, refused, asOf);
    if (next === null) runIn(tx, sql`DELETE FROM ${EVENTS_UNREAD} WHERE obligation = ${id} AND why = 'truncated'`);
    else markUnread(tx, id, { why: "truncated", code: null }, asOf);
    for (const { occurrence, by: standsBy, rests: read, takenBack: matchBack, resting, amounts } of isStale
      ? []
      : derived) {
      const { key, trigger } = occurrence;
      // What an exception had excused already is changed by no end, so none is recorded of it.
      const { sourceEnded: _, heldAgainst: __, ...own } = occurrence.derivation;
      const { force = null, ...others } = read;
      const recorded = changes.get(key) ?? [];
      const { sets, ...among } = readingsBy(
        state,
        [force === null ? [] : limits, amounts],
        [...recorded].reverse().map((one) => json<Rests>(one.rests)),
      );
      const amounting = new Set<string>(amounts.flat());
      const liesTo = new Map<string, ReturnType<typeof liesOf>>();
      /** How it lies as whoever is in the projects reads it; those that limit none of its amounts change nothing. */
      const liesFor = (set: readonly string[]) => {
        const projects = set.filter((one) => amounting.has(one));
        const known = liesTo.get(projects.join(" "));
        if (known !== undefined) return known;
        const lies = liesOf(state, withSight(ctx, projects), fields, trigger, resting);
        liesTo.set(projects.join(" "), lies);
        return lies;
      };
      const readings = sets.map((set) => {
        const { by, force: reader } = readerOf(set);
        const lies = liesFor(set);
        const its = standsBy(reader, lies);
        const { none, stands } = its;
        const end = force === null || stands === "discharged" ? null : its.sourceEnded;
        const sight = withSight(ctx, set);
        const last = recorded.find((one) => isTheirs(state, sight, one, held.gone(text(one.recorded_at) as Instant)));
        const derivation: Occurrence["derivation"] = {
          ...own,
          ...(force === null ? {} : { sourceInForce: its.inForce }),
          ...(end === null ? {} : { sourceEnded: end }),
          ...(lies === null ? {} : { heldAgainst: heldAgainst(lies) }),
        };
        const back = none === "source" ? "back" : (none ?? (end === null ? null : "ended"));
        // What of it a match or evidence has no part in, and what alone keeps it open where they do.
        const byAmount = none === "outside" || (back === null && its.byAmount);
        const isOpenByMet = byAmount && its.openByMet;
        const isByMatch = !byAmount || isOpenByMet;
        // What the taking back of a match makes is told to those alone who may know of the match: the change it makes,
        // and, while another governs for whoever sees only that, every one after it. What changes later is told to all.
        // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
        const lastMatch = last === undefined ? null : json<Rests>(last.rests).match;
        const isMade = isByMatch && matchBack !== null && lastMatch !== null && lastMatch.isTakenBack !== true;
        const on = matchBack?.isOver === true && matchBack.match !== null ? matchBack.match : isMade ? lastMatch : null;
        const match = !isByMatch ? null : on === null ? others.match : { ...on, isTakenBack: true as const };
        const shared = { set, by, holds: its.holds, stands, back, byAmount, isOpenByMet, lies, last, derivation };
        return { ...shared, match, isMade } as const;
      });
      type Reading = (typeof readings)[number];
      const withEnd = readings.some(({ back }) => back === "ended");
      const isLacking = ({ back, last, stands, isMade }: Reading): boolean => {
        // Recorded though the state is the same, or the change after it would be taken for the one it makes.
        if (isMade) return true;
        const was = last === undefined ? null : takenBack(last);
        if (back === "outside") return last !== undefined && text(last.state) !== "discharged";
        if (back === "back") return last !== undefined && (text(last.state) !== "discharged" || was === "ended");
        return last === undefined || was !== back || (was === null && text(last.state) !== stands);
      };
      let isTold = false;
      const record = (told: readonly [Reading, ...Reading[]]): void => {
        const [{ back, last, stands, byAmount, isOpenByMet, match }] = told;
        const isGone = back !== null;
        const reached = isGone ? "discharged" : stands;
        // One of this very instant has the key, one that stands no more and that a hold keeps, or other readings': the
        // next pass records it.
        const same = sql`SELECT state FROM ${TRANSITION} WHERE obligation = ${id} AND occurrence = ${key} AND state = ${reached} AND as_of = ${asOf}`;
        if (runIn(tx, same).length > 0) return;
        // What is owed no more goes with the documents that say so, so it is recorded as those read it who see the least;
        // any other state by those who see the most.
        const { holds, derivation, lies, ...as } = isGone ? told[0] : (told.at(-1) ?? told[0]);
        const behind = ({ by, derivation: { sourceInForce } }: Pick<Reading, "by" | "derivation">) =>
          force && forceBehind(state, by, force.source, sourceInForce, force.days, withEnd);
        const idsOf = (one: ReturnType<typeof behind>) =>
          [...new Set([...(one?.documents ?? []), ...(one?.norms ?? [])])].sort();
        const amountsIn = (one: Pick<Reading, "lies">) => documentsOfFacts(state, ctx, one.lies?.by ?? []);
        const bears = behind({ ...as, derivation });
        const on = () =>
          told.map((one) => [
            ...new Set([...idsOf(behind(one)).filter((id) => !id.startsWith("EVT-")), ...amountsIn(one)]),
          ]);
        const condition = conditionOf(fields);
        const rests: Rests = {
          ...others,
          ...(byAmount && !isOpenByMet ? { dated: [], evidence: null } : {}),
          match,
          force: force && {
            ...force,
            holds,
            by: idsOf(bears),
            events: bears?.events ?? [],
            ...(back === "ended" ? { ended: true as const } : {}),
          },
          ...(lies === null || condition === null ? {} : { amounts: { condition, lies: lies.lies, by: lies.by } }),
          ...(told.length === readings.length
            ? {}
            : { told: { ...among, sets: told.map(({ set }) => set), on: on() } }),
        };
        // Only what is owed no more goes with whatever said so, its source's answer or its event's amounts: no other state
        // rests on that.
        const turnedOn = back === "outside" ? amountsIn({ lies }) : isGone ? (bears?.documents ?? []) : [];
        const days = daysFrom(state, ctx, id, fields, { trigger, derivation }, rests);
        const documents = [...new Set([...days, ...(turnedOn as readonly Id<string>[])])].sort();
        const at = recordedAt(state, held, [...texts, ...documents]);
        const before = last && { state: text(last.state), rests: json<Rests>(last.rests) };
        if (!isTold) tell(state, tx, { obligation: id as ObligationId, occurrence: key, did: "state_recorded", at });
        isTold = true;
        must(
          append(tx, TRANSITION, {
            obligation: id,
            occurrence: key,
            state: reached,
            as_of: asOf,
            recorded_at: at,
            cause: isGone && last !== undefined ? "source_changed" : causeOf(before, reached, rests),
            trigger: JSON.stringify(trigger),
            derivation: untold(placeless(derivation, held.gone(at))),
            rests: JSON.stringify({ ...rests, eventBeside: eventBeside(state, ctx, occurrence, rests) }),
            documents: canonical(documents),
            author: ctx.caller,
          }),
          "a transition",
        );
      };
      const lacking = readings.filter(isLacking);
      for (const back of [null, "ended", "outside", "back"] as const) {
        const its = lacking.filter((one) => one.back === back);
        // Of what stands, that whose amount can't be told is a state of its own, and so is that which what met it keeps open.
        for (const is of [
          ({ byAmount }: Reading) => !byAmount,
          ({ byAmount, isOpenByMet }: Reading) => byAmount && !isOpenByMet,
          ({ isOpenByMet }: Reading) => isOpenByMet,
        ]) {
          // One row rests on one match, so those that the taking back of one made are apart from the others.
          const byMatch = new Map<string, [Reading, ...Reading[]]>();
          for (const one of its.filter(is)) {
            const those = byMatch.get(canonical(one.match));
            if (those === undefined) byMatch.set(canonical(one.match), [one]);
            else those.push(one);
          }
          for (const those of byMatch.values()) record(those);
        }
      }
    }
    return accept(true);
  });
  return { done: part.length, next };
}

/** The consumer `obligation-transitions`: due at once while a pass is under way or an act marked it, else an interval
 *  after the last pass while any obligation is held. Each firing works through the obligations in id order, and through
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
    return new Date(last + INTERVAL_MS).toISOString().replace(/\.\d{3}Z$/, "Z") as Instant;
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
      if (!isUnderWay)
        inTransaction(served, ctx, (tx) => {
          fillFeed(tx);
          runIn(
            tx,
            sql`INSERT INTO ${RUN} (one, cursor, due, last_ms) VALUES (1, '', 0, 0) ON CONFLICT (one) DO UPDATE SET cursor = '', due = 0, under = NULL, instance = NULL`,
          );
          return accept(true);
        });
      const cursor = isUnderWay ? text(run.cursor) : "";
      const afterIn = (id: string): string => (isUnderWay && run.under === id ? text(run.instance) : "");
      const asOf = secondOf(Date.parse(began)) as Instant;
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
      owesNothing = row === undefined || row.withdrawn_at !== null || text(row.modality) === "power";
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
 *  make. An obligation withdrawn, one that a revision made a power, or a person's under a law that is a benchmark for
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
 *  obligation is not a person's under a law that is a benchmark for them today and still gives what started it, with
 *  what its due date is counted from as that stands now. Which they are is read from the recorded transitions alone: the
 *  last of each occurrence that is told to the call (`Rests.told`), picked in storage. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function liveDeadlinesRead(
  state: ObligationsState,
  ctx: CallContext,
): Outcome<readonly LiveDeadline[], ForeignCode> {
  const seen = transitionSight(state, ctx);
  const benchmarked = benchmarkedFor(state, ctx);
  const out: LiveDeadline[] = [];
  const byObligation = new Map<string, Held | null>();
  for (const latest of state.rows(
    sql`SELECT t.*, MAX(t.write_order) AS last FROM ${TRANSITION} AS t JOIN ${OBLIGATION} AS o ON o.id = t.obligation WHERE o.withdrawn_at IS NULL GROUP BY t.obligation, t.occurrence ORDER BY t.obligation, t.occurrence`,
  )) {
    const obligation = text(latest.obligation);
    if (!byObligation.has(obligation)) byObligation.set(obligation, seenHeld(state, ctx, obligation));
    const held = byObligation.get(obligation) ?? null;
    if (held === null) continue;
    // The last may be one that stands no more, which a hold keeps, one told to others alone, or one that rests on what the
    // call doesn't see, as a match: it counts for nothing, and the one before it for all.
    const isOne = (one: Row) =>
      isTheirs(state, ctx, one, held.gone(text(one.recorded_at) as Instant)) && seen(one) !== null;
    const stands = daysStand(state, latest, held.gone(text(latest.recorded_at) as Instant)) && isOne(latest);
    const row = stands ? latest : recordedOf(state, held, text(latest.occurrence)).find(isOne);
    if (row === undefined || !LIVE.has(text(row.state)) || benchmarked(obligation)) continue;
    const { triggerSource } = json<Rests>(row.rests);
    const trigger = givenNow(state, ctx, held, json<OccurrenceTrigger>(row.trigger), triggerSource);
    const ask = trigger === null ? null : dueAsked(fieldsOf(held), trigger);
    if (trigger === null || ask === null) continue;
    out.push({ deadline: text(row.occurrence), ask });
  }
  return accept(out);
}
