// What a call must see to be told how an obligation stood on some days: what its source's answer turned on and, with an
// occurrence, what its state did.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DueDate } from "@civicsmith/substrate-calendar";
import { concernsWithdrawn } from "@civicsmith/substrate-money";
import { type EventId, eventOf, eventWithdrawn, isDayUnfound } from "@civicsmith/substrate-time";
import type { EvidenceAsk, InForceRead, Occurrence, standsOn } from "../contract.ts";
import { answerFrom, attestedIn, factIn, portionsIn, triggerFrom } from "./behind.ts";
import { matchCame } from "./came.ts";
import { liesOf } from "./condition-read.ts";
import { isLost, readBy } from "./event-keys.ts";
import { type Days, forceBehind, forceReader, mayReadEnded } from "./force.ts";
import { fieldsOf, seenHeld } from "./held.ts";
import { boundsKnown, documentsOfLine, linesFound, linesPassed } from "./lines.ts";
import {
  countedOf,
  dueDays,
  dueOf,
  eventRests,
  eventTrigger,
  evidenceFor,
  factDate,
  governingMatch,
  isByWithdrawn,
  matchDate,
  ruleOf,
  setOffOn,
  timedFromTrigger,
} from "./occurrences.ts";
import type { DatedBy } from "./rests.ts";
import { canonical, dayBand } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** Whether an occurrence's state surely rests on its match, and on no calculation, as the occurrence itself tells it, which
 *  doesn't say as of when it was read: the match is to an exception, to something without a day, or to what had happened by
 *  the day that it was met. Of any other the calculation is named beside the match. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
function isByMatch(state: ObligationsState, ctx: CallContext, { match, met, reason }: Occurrence): boolean {
  if (match === null) return false;
  if (match.exception !== null || reason === "match_undated") return true;
  if (met === null || matchCame(state, ctx, match, state.now()) !== "yes") return false;
  return canonical(met) === canonical(matchDate(state, ctx, match).when);
}

/** The ids that a call must see to be told the source's answer for the days and, with an occurrence that it derived, that
 *  one's state, or, with an event that lies outside, that it does; each once, in order. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function standsOnRead(
  state: ObligationsState,
  ctx: CallContext,
  { obligation, days, occurrence, event: outside = null }: Parameters<typeof standsOn>[2],
): ReturnType<typeof standsOn> {
  const held = seenHeld(state, ctx, obligation);
  if (held === null) return { on: [obligation as Id<string>], sourceInForce: null };
  const fields = fieldsOf(held);
  const { source, obligor, trigger: set } = fields;
  const on = new Set<string>();
  const take = (ids: readonly string[]): void => {
    for (const id of ids) on.add(id);
  };
  // Any one of several ways to see a thing is enough: where none is taken already, the first.
  const takeWay = (ways: readonly (readonly string[])[]): void => {
    if (!ways.some((way) => way.every((id) => on.has(id)))) take(ways[0] ?? []);
  };
  // Of an event of which the call sees only what was withdrawn, the papers by which it saw it too: whoever sees that event
  // by another paper reads otherwise, and would learn here that one that they can't see was withdrawn.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const takeEvents = (ids: readonly string[]): void => {
    take(ids);
    for (const id of ids) take(eventWithdrawn(state.time, ctx, id, true).flatMap(({ documents }) => documents));
  };
  const takeAnswer = (read: InForceRead, asked: Days, withEnd: boolean): void => {
    if (source.kind !== "norm" && source.kind !== "court") return;
    const behind = forceBehind(state, ctx, { source, obligor }, read, asked, withEnd);
    take([...behind.documents, ...behind.norms, ...behind.events.map(({ event }) => event)]);
    takeEvents(behind.withdrawn);
    take(portionsIn(state, ctx, behind.portions));
  };
  const takeDated = ({ event, governing, putOffBy }: DatedBy): void => {
    take([event, ...[governing, putOffBy].flatMap((by) => (by === null ? [] : attestedIn(state, ctx, event, by)))]);
  };
  // Where the passage cited for an event's day was found not to give it, the state goes by it only since another paper does:
  // whoever doesn't see that one reads that it can't be told.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const takeGiving = (id: EventId): void => {
    const event = eventOf(state.time, ctx, id);
    const cited = event.ok ? event.value.attestations.filter((one) => one.governs) : [];
    if (!event.ok || cited[0]?.inText !== false) return;
    const { when, attestations } = event.value;
    for (const one of attestations)
      if (!isDayUnfound(state.time, ctx, { when, attestations: [...cited, one] }))
        take(attestedIn(state, ctx, event.value.id, one.id));
  };
  // One whose document isn't told, as a table's, stands for itself.
  const takeFacts = (facts: readonly string[]): void => {
    for (const fact of facts) {
      const documents = factIn(state, ctx, fact);
      take(documents.length === 0 ? [fact] : documents);
    }
  };
  // What a payment was made by has no day where an event that says it was withdrawn.
  const takePayment = (facts: NonNullable<NonNullable<Occurrence["match"]>["payment"]>): void => {
    takeFacts(facts);
    for (const fact of facts)
      if (factDate(state, ctx, fact).isWithdrawn === true)
        takeEvents(concernsWithdrawn(state.money, ctx, fact).map(({ event }) => event));
  };
  // Whoever doesn't see a line by which a due date was counted, or the day by which one was passed over, may read another.
  const takeLines = (trigger: Occurrence["trigger"]): void => {
    const found = linesFound(state, ctx, fields, trigger);
    if (found === null) return;
    for (const line of found) {
      take(documentsOfLine(state, ctx, line));
      boundsKnown(state, ctx, line).forEach(takeWay);
    }
    [...found.flatMap(({ dated }) => dated), ...linesPassed(state, ctx, fields, trigger, found)].forEach(takeDated);
  };
  const sourceInForce = forceReader(state, ctx, fields)(days).read;
  takeAnswer(sourceInForce, days, false);
  const triggerSource = set.kind === "source" ? set.source : null;
  take(answerFrom(state, ctx, fields, sourceInForce));
  // How an event lies to the condition, whether it set one running or lies outside.
  const ref = occurrence === null ? outside : occurrence.trigger.kind === "event" ? occurrence.trigger.ref : null;
  const event = ref === null ? null : eventOf(state.time, ctx, ref);
  const resting = event?.ok ? eventRests(state, ctx, event.value) : null;
  const governing = resting?.governing ?? null;
  if (ref !== null) take([ref]);
  if (event?.ok) {
    takeDated({ event: event.value.id, governing, putOffBy: event.value.statusBy });
    const setOff = eventTrigger(event.value);
    takeFacts(liesOf(state, ctx, fields, setOff, resting)?.by ?? []);
    // Of one that sets none running, that it doesn't may be told by the day its due date would have been.
    const { due } = dueOf(state, ctx, fields, setOff, resting);
    const setOn = occurrence === null ? setOffOn(setOff, due) : null;
    if (setOn !== null && setOff.when !== null) {
      takeAnswer(forceReader(state, ctx, fields)(setOn).read, setOn, false);
      // By which lines that was counted bears on it only where it may come before the event, or on its day.
      const [from, { latest }] = [dueDays(due)?.earliest ?? null, dayBand(setOff.when)];
      if (from === null || latest === null || from <= latest) takeLines(setOff);
    }
  }
  if (occurrence !== null) {
    const { trigger, derivation, match, matchTakenBack, evidence } = occurrence;
    const due = occurrence.due as unknown as DueDate;
    if (event?.ok && timedFromTrigger(fields.due)) takeGiving(event.value.id);
    // Of one that wasn't met in time it is told too that its source hadn't ended before it was due, however it stands.
    const { sourceEnded } = derivation;
    const dueFrom = occurrence.state === "met" ? null : dueDays(due)?.earliest;
    const isOpen =
      dueFrom != null &&
      (source.kind === "norm" || source.kind === "court") &&
      mayReadEnded(state, ctx, source, dueFrom);
    const isUntold = occurrence.reason === "event_withdrawn";
    takeAnswer(
      derivation.sourceInForce,
      setOffOn(trigger, due) ?? days,
      sourceEnded !== undefined || isOpen || isUntold,
    );
    if (trigger.kind === "source") take([trigger.ref]);
    take(triggerFrom(state, ctx, obligation, occurrence, { governing, triggerSource }));
    take(answerFrom(state, ctx, fields, derivation.sourceInForce));
    // Whoever sees an earlier match, and not the one taken back, reads that the earlier one stands.
    const of = { obligation, trigger, resting };
    const over = matchTakenBack === undefined ? [] : governingMatch(state, ctx, of, matchTakenBack.at).over;
    for (const { event, payment } of over) {
      if (event !== null) takeEvents([event]);
      takePayment(payment ?? []);
    }
    // Of a match that the occurrence tells nothing of, since its event's id is another's now (`isLost`), its papers.
    const untold = isUntold && match === null ? governingMatch(state, ctx, of, state.now()).match : null;
    if (untold !== null && isLost(state, ctx, untold)) takeEvents([untold.event as EventId]);
    if (match !== null) {
      for (const one of matchDate(state, ctx, match).from) {
        takeDated(one);
        takeGiving(one.event);
      }
      if (match.event !== null) takeEvents([match.event]);
      takePayment(match.payment ?? []);
    }
    // What an exception excuses is so whenever it was due.
    if (!("nothingOwed" in due) && match?.exception == null) takeLines(trigger);
    if (!("nothingOwed" in due) && !isByMatch(state, ctx, occurrence)) {
      const { met, reason } = occurrence;
      const mayCount = evidence.filter((one) => one.current && one.when !== null && one.meets !== false);
      const first = countedOf(evidence);
      // One that isn't judged by the duty's own rule decides nothing until the duty was due. Which of several did, or was
      // still to come, the occurrence doesn't tell, so each of them then counts.
      const counted =
        reason === "measure_not_judged"
          ? mayCount
          : met !== null
            ? mayCount.filter((one) => one.meets === true && canonical(one.when) === canonical(met))
            : first?.meets === true
              ? [first]
              : [];
      take(counted.map(({ calculation }) => calculation));
      // One that would say that the duty was met, but for an event withdrawn, says so to whoever sees that event still.
      for (const { calculation, withdrawn = [] } of mayCount.filter(isByWithdrawn)) {
        take([calculation]);
        takeEvents(withdrawn);
      }
      // Of one that the occurrence doesn't tell, as it is withheld, the events alone.
      if (isUntold) {
        const its = { trigger, due: occurrence.due as unknown as EvidenceAsk["due"], rule: ruleOf(fields) };
        const ask = { obligation, version: Number(held.row.version), occurrence: occurrence.key, ...its };
        for (const { withheld, withdrawn = [] } of evidenceFor(state, ctx, ask).evidence)
          if (withheld === true) takeEvents(withdrawn);
      }
    }
    // Of what was matched before an event had a paper, or was one with another, whoever sees that alone is told nothing.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    for (const one of match === null ? over : [match]) readBy(state, ctx, of, one).forEach(takeWay);
  }
  return { on: [...on].sort() as Id<string>[], sourceInForce };
}
