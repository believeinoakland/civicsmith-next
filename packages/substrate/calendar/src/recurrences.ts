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
import { nameMeetings } from "./naming.ts";
import { accept, must, refuse } from "./outcome.ts";
import { recurrencesRemoved } from "./removed.ts";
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
  if (!judged.value.isOfNow()) return holdRecurrenceRun(state, ctx, given);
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
      sql`INSERT INTO ${RECURRENCE} (seq, id, body, rule, start, zone, origin, document, unchecked, author, made_at) VALUES (${seq}, ${id}, ${body}, ${rule}, ${start}, ${zone}, ${canonicalJson(origin as unknown as JsonValue)}, ${"observed" in origin ? origin.observed.document : null}, ${heldBound(judged.value.bounds[0] ?? null)}, ${ctx.caller}, ${state.readAt(...("observed" in origin ? [origin.observed.document] : []))})`,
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
    sql`SELECT * FROM ${RECURRENCE} WHERE id = ${args.value.recurrence} AND withdrawn_at IS NULL`,
  );
  if (row === undefined || !recurrenceStands(state, recurrenceOf(row))) return refuse("recurrence_unknown");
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

/** Whether a recurrence held at that instant still comes from somewhere: a profile, or a passage read in the file that
 *  its document has now. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const recurrenceStands = (state: CalendarState, { from, at }: Pick<Recurrence, "from" | "at">): boolean =>
  "profile" in from || state.stands(from.observed, at);

/** Whether the call may see where a recurrence comes from, and it still comes from there: a profile, or a document it
 *  sees. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const recurrenceSeen = (
  state: CalendarState,
  ctx: CallContext,
  held: Pick<Recurrence, "from" | "at">,
): boolean => recurrenceStands(state, held) && ("profile" in held.from || state.sees(ctx, held.from.observed.document));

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

/** The local days in the zone that a meeting was to be on and isn't: those it was put off from or canceled on. */
const daysLeft = (meeting: Meeting, zone: string): readonly string[] =>
  [...meeting.putOffFrom, meeting.status === "canceled" ? meeting.when : null]
    .map((when) => dayOf(when as DateTime | null, zone))
    .filter((day): day is string => day !== null && day !== heldOn(meeting, zone));

/** A body's expected meetings against its observed ones over inclusive local days, under the sight asked: each instance
 *  its standing recurrences expand to, with the meeting held on that day, else one put off from it or canceled on it,
 *  else `null` (an absence at the record's meaning, never an event); the meetings held that no instance names; and
 *  whether an expansion stopped at its bound. The scheduler's own sight is every project's, so it reads as the whole
 *  team alone. */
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
    .filter((one) =>
      team === null || "profile" in one.from
        ? recurrenceSeen(state, ctx, one)
        : recurrenceStands(state, one) && team.document(one.from.observed.document as Id<string>) !== null,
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
  // Only a meeting held on a day of the range can be unexpected, so those are placed first: of them the ones never put
  // off, then the ones put off from no expected day.
  const dayHeld = new Map(meetings.map((one) => [one, heldOn(one, zone)]));
  const inRange = (one: Meeting) => {
    const day = dayHeld.get(one) ?? null;
    return day !== null && day >= from && day <= to;
  };
  const onDays = instances.map((one) => ({ day: one.value.slice(0, 10), zone: one.zone }));
  const { named, placed } = nameMeetings(onDays, meetings, {
    heldOn,
    daysLeft,
    rank: (one, left) => (!inRange(one) ? 3 : one.putOffFrom.length === 0 ? 0 : left ? 2 : 1),
  });
  const expected = instances.map((instance, i): ExpectedMeetings["expected"][number] => ({
    instance,
    meeting: named[i]?.meeting.id ?? null,
    held: named[i]?.held ?? false,
  }));
  const unexpected = meetings.filter((one) => inRange(one) && !placed.has(one)).map((one) => one.id);
  // What the caller may be told isn't what every member may, so nothing is said of it in the whole team's sight.
  // canon:m3nb22 — A count is a disclosure
  const removed = team === null ? recurrencesRemoved(state, ctx, body) : [];
  return accept({
    body,
    recurrences: recurrences.map((r) => r.id),
    removed,
    expected,
    unexpected,
    level: "meaning",
    truncated,
    from,
    to,
    asOf: state.now(),
  });
}
