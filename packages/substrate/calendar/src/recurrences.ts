// A body's recurrences on this copy, such as a committee's meeting days, and its expected meetings against the meeting
// events held, expanded by `found/civil-time` within its bounds and derived on read.
import { bounds, type DateTime, expandRecurrence, localDay } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, sql } from "@civicsmith/kernel-store";
import type { CitationRefused, CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import {
  dateGiven,
  eventIdsConcerning,
  eventOf,
  eventPutOffFrom,
  noHypothesisCited,
  type TeamEvent,
  teamTime,
} from "@civicsmith/substrate-time";
import type { ExpectedMeetings, LocalFactPath, Recurrence, RecurrenceId } from "../contract.ts";
import { entityHeld, inTransaction, isMember, nextSeq } from "./acts.ts";
import { mayCite } from "./citing.ts";
import { days } from "./dates.ts";
import { parseExpectedMeetings, parseHoldRecurrence, parseWithdrawRecurrence, RECURRENCE_ID } from "./declare.ts";
import { zoneGoverned } from "./local-facts.ts";
import { accept, must, refuse } from "./outcome.ts";
import { heldBound, isObject, json, keysAre, memberReason, passage, text, uncheckedOf } from "./shapes.ts";
import { type CalendarState, runIn } from "./state.ts";
import { RECURRENCE } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

const START = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;

/** The path of a profile's recurrence: `<profile>/recurrences/body=<body>,dtstart=<start>`, each name
 *  percent-encoded. */
export const recurrencePath = (profile: string, body: string, dtstart: string): LocalFactPath =>
  `${profile}/recurrences/body=${encodeURIComponent(body)},dtstart=${encodeURIComponent(dtstart)}` as LocalFactPath;

/** Whether the active profiles hold the recurrence a path names. */
function profileHolds(state: CalendarState, path: string): boolean {
  const list = state.jurisdiction().view.recurrences;
  return (Array.isArray(list) ? list : []).some(
    (entry) =>
      isObject(entry) &&
      typeof entry.body === "string" &&
      typeof entry.dtstart === "string" &&
      [entry.profile, ...(Array.isArray(entry.bases) ? entry.bases.map((b) => (isObject(b) ? b.profile : null)) : [])]
        .filter((p): p is string => typeof p === "string")
        .some((profile) => recurrencePath(profile, String(entry.body), String(entry.dtstart)) === path),
  );
}

const startOf = (start: string, zone: string): DateTime => ({
  value: start,
  precision: start.length > 10 ? "minute" : "day",
  zone,
});

function recurrenceOf(row: Readonly<Record<string, unknown>>): Recurrence {
  return {
    id: text(row.id) as RecurrenceId,
    body: text(row.body) as EntityId,
    rule: text(row.rule),
    start: text(row.start),
    zone: text(row.zone),
    from: json<Recurrence["from"]>(row.origin),
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    ...uncheckedOf(row),
  };
}

/** Holds a body's recurrence on this copy as the member's act: from a profile's entry, resolved by the member to this
 *  copy's entity, or observed from a cited passage. */
// canon:960hvr — A shipped profile names bodies by its own names, and a recurrence observed on a copy resolves to that copy's entity
// canon:9z0z3r — Recurrence
export async function holdRecurrenceRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Recurrence,
  | "arguments_malformed"
  | "not_a_member"
  | "entity_unknown"
  | "recurrence_malformed"
  | "fact_unknown"
  | "passage_unknown"
  | CitationRefused
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseHoldRecurrence(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { from } = args.value;
  const judged = await mayCite(state, ctx, [isObject(from) ? passage(from.observed) : null]);
  if (!judged.ok) return judged;
  const body = entityHeld(state, ctx, args.value.body);
  if (body === null) return refuse("entity_unknown");
  const { rule, start, zone } = args.value;
  if (!START.test(start)) return refuse("recurrence_malformed");
  const day = start.slice(0, 10);
  const expanded = expandRecurrence({
    rrule: rule,
    dtstart: startOf(start, zone),
    zone,
    from: { value: day, precision: "day", zone },
    to: { value: day, precision: "day", zone },
  });
  if ("refused" in expanded || "undetermined" in expanded) return refuse("recurrence_malformed");
  let origin: Recurrence["from"];
  if (isObject(from) && keysAre(from, ["profile"]) && typeof from.profile === "string") {
    if (!profileHolds(state, from.profile)) return refuse("fact_unknown");
    origin = { profile: from.profile as LocalFactPath };
  } else if (isObject(from) && keysAre(from, ["observed"])) {
    const at = passage(from.observed);
    if (at === null) return refuse("arguments_malformed");
    if (!state.sees(ctx, at.document)) return refuse("passage_unknown");
    origin = { observed: at as CitedPassage };
  } else return refuse("arguments_malformed");
  const named: readonly string[] = "observed" in origin ? [body, origin.observed.document] : [body];
  const fence = noHypothesisCited(state.time, named as readonly Id<string>[]);
  if (!fence.ok) return fence;
  return inTransaction(state, ctx, (tx) => {
    const seq = nextSeq(tx, RECURRENCE);
    const id = must(allocateId(tx, RECURRENCE_ID, state.year(), null), "a recurrence's id");
    runIn(
      tx,
      sql`INSERT INTO ${RECURRENCE} (seq, id, body, rule, start, zone, origin, unchecked, author, made_at) VALUES (${seq}, ${id}, ${body}, ${rule}, ${start}, ${zone}, ${canonicalJson(origin as unknown as JsonValue)}, ${heldBound(judged.value[0] ?? null)}, ${ctx.caller}, ${state.now()})`,
    );
    const [row] = runIn(tx, sql`SELECT * FROM ${RECURRENCE} WHERE id = ${id}`);
    return accept(recurrenceOf(row ?? {}));
  });
}

/** Withdraws a standing recurrence, the withdrawal kept with who, when and why. */
export async function withdrawRecurrenceRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly recurrence: RecurrenceId },
  "arguments_malformed" | "not_a_member" | "recurrence_unknown" | "text_malformed"
> {
  const args = parseWithdrawRecurrence(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const [row] = state.rows(
    sql`SELECT id FROM ${RECURRENCE} WHERE id = ${args.value.recurrence} AND withdrawn_at IS NULL`,
  );
  if (row === undefined) return refuse("recurrence_unknown");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${RECURRENCE} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${state.now()}, withdrawn_reason = ${reason} WHERE id = ${text(row.id)}`,
    );
    return accept({ recurrence: text(row.id) as RecurrenceId });
  });
}

/** The local day a when falls on in the zone, or `null` where its span is open or crosses days. */
function dayOf(when: DateTime | null, zone: string): string | null {
  if (when === null) return null;
  const span = bounds(when);
  if ("refused" in span || span.earliest === null || span.latest === null) return null;
  const first = localDay(span.earliest, zone);
  const last = localDay(new Date(Date.parse(span.latest) - 1).toISOString().replace(/\.\d+Z$/, "Z"), zone);
  return typeof first === "string" && first === last ? first : null;
}

/** Whether the call may see where a recurrence comes from: a profile, or a document it sees. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const recurrenceSeen = (state: CalendarState, ctx: CallContext, from: Recurrence["from"]): boolean =>
  "profile" in from || state.sees(ctx, from.observed.document);

/** A meeting as either sight reads it, with the days it was put off from. */
type Meeting = Pick<TeamEvent, "id" | "status" | "putOff" | "when" | "putOffFrom">;

/** The meetings linked to a body, as the call may see them, with the old days that are others in the zones named; one
 *  whose when is stale is left out until it is rebuilt. */
function meetingsSeen(
  state: CalendarState,
  ctx: CallContext,
  body: EntityId,
  zones: readonly string[],
): readonly Meeting[] {
  const ids = eventIdsConcerning(state.time, ctx, body, "meeting");
  return (ids.ok ? ids.value : []).flatMap((id) => {
    const event = eventOf(state.time, ctx, id);
    return event.ok ? [{ ...event.value, putOffFrom: eventPutOffFrom(state.time, ctx, event.value, zones) }] : [];
  });
}

/** The local day a meeting is held on in the zone; `null` where it is put off or canceled, or its day is not settled. */
const heldOn = (meeting: Meeting, zone: string): string | null => dayOf(dateGiven(meeting) as DateTime | null, zone);

/** Whether a meeting was to be on the local day in the zone and isn't: put off from it, or canceled on it. */
const wasToBeOn = (meeting: Meeting, day: string, zone: string): boolean =>
  heldOn(meeting, zone) !== day &&
  [...meeting.putOffFrom, meeting.status === "canceled" ? meeting.when : null].some(
    (when) => dayOf(when as DateTime | null, zone) === day,
  );

/** A body's expected meetings against its observed ones over inclusive local days, under the sight asked: each instance
 *  its standing recurrences expand to, with the meeting held on that day, else one put off from it or canceled on it,
 *  else `null` (an absence at the record's meaning, never an event); the meetings on no expected day; and whether an
 *  expansion stopped at its bound. The scheduler's own sight is every project's, so it reads as the whole team alone. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:m3nb22 — A count is a disclosure
// canon:r87r8y — How far time reaches: six rungs
// canon:aat24v — How far events reach: six rungs
// canon:1c53r8 — Absence is never an event
// canon:r6qz6p — A statement of absence names the search level it was found at
export async function expectedMeetingsRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<ExpectedMeetings, "arguments_malformed" | "entity_unknown" | "date_malformed"> {
  const args = parseExpectedMeetings(given);
  if (!args.ok) return args;
  const { sight } = args.value;
  if (sight !== "team" && (sight !== "own" || ctx.class === "scheduler")) return refuse("arguments_malformed");
  const team = sight === "team" ? teamTime(state.time, ctx) : null;
  const body = entityHeld(state, ctx, args.value.body);
  if (body === null) return refuse("entity_unknown");
  const range = days(args.value.from, args.value.to);
  if (range === undefined || range.from === null || range.to === null) return refuse("date_malformed");
  const { from, to } = range;
  const recurrences = state
    .rows(sql`SELECT * FROM ${RECURRENCE} WHERE body = ${body} AND withdrawn_at IS NULL ORDER BY seq`)
    .map(recurrenceOf)
    .filter(({ from: origin }) =>
      team === null || "profile" in origin
        ? recurrenceSeen(state, ctx, origin)
        : team.document(origin.observed.document as Id<string>) !== null,
    );
  // The body's meetings are those linked to it by an attestation within the sight asked. Their old days are told by the
  // zones of the recurrences seen alone, so that one not seen changes nothing.
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const zones = [...new Set(recurrences.map((one) => one.zone))];
  const meetings: readonly Meeting[] =
    team === null ? meetingsSeen(state, ctx, body, zones) : teamTime(state.time, ctx, zones).events(body, "meeting");
  const zone = zoneGoverned(state) ?? "UTC";
  const instances: ExpectedMeetings["expected"][number]["instance"][] = [];
  let truncated = false;
  for (const recurrence of recurrences) {
    const expansion = expandRecurrence({
      rrule: recurrence.rule,
      dtstart: startOf(recurrence.start, recurrence.zone),
      zone: recurrence.zone,
      from: { value: from, precision: "day", zone: recurrence.zone },
      to: { value: to, precision: "day", zone: recurrence.zone },
    });
    if ("refused" in expansion || "undetermined" in expansion) continue;
    truncated ||= expansion.truncated;
    for (const { value, precision, zone, instant } of expansion.instances)
      instances.push({ value, precision, zone, instant });
  }
  // The meetings held are matched first, over every instance, and among them those never put off: where a meeting was
  // moved to a day that has its own, that one is named there, and the one moved at the day it was put off from.
  const neverMoved = (one: Meeting) => one.putOffFrom.length === 0;
  const inOrder = [...meetings.filter(neverMoved), ...meetings.filter((one) => !neverMoved(one))];
  const matched = new Set<string>();
  const held = instances.map(({ value, zone }) => {
    const meeting = inOrder.find((one) => !matched.has(one.id) && heldOn(one, zone) === value.slice(0, 10));
    if (meeting !== undefined) matched.add(meeting.id);
    return meeting;
  });
  // A meeting put off more than once is named at each day it was put off from. Where two instances fall on one day, as
  // where a profile's recurrence and an observed one expect the same meeting, each names a meeting not named that day
  // yet, and one is named again where none is left: only a day that no meeting was to be on is an absence.
  const named = new Set<string>();
  const expected = instances.map((instance, i): ExpectedMeetings["expected"][number] => {
    const here = held[i];
    if (here !== undefined) return { instance, meeting: here.id, held: true };
    const day = instance.value.slice(0, 10);
    const wereToBe = meetings.filter((one) => wasToBeOn(one, day, instance.zone));
    const unnamed = wereToBe.find((one) => !named.has(`${one.id} ${day}`));
    const again = unnamed ? undefined : inOrder.find((one) => heldOn(one, instance.zone) === day);
    if (again !== undefined) return { instance, meeting: again.id, held: true };
    const off = unnamed ?? wereToBe[0];
    if (off === undefined) return { instance, meeting: null, held: false };
    named.add(`${off.id} ${day}`);
    matched.add(off.id);
    return { instance, meeting: off.id, held: false };
  });
  const unexpected = meetings
    .filter((one) => !matched.has(one.id))
    .filter((one) => {
      const day = heldOn(one, zone);
      return day !== null && day >= from && day <= to;
    })
    .map((one) => one.id);
  return accept({
    body,
    recurrences: recurrences.map((r) => r.id),
    expected,
    unexpected,
    level: "meaning",
    truncated,
    from,
    to,
    asOf: state.now(),
  });
}
