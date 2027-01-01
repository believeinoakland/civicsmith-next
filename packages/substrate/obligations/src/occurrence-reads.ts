// The reads of an obligation's occurrences over days: those of one obligation, and those of all that arise in a matter.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { type Event, eventOf, eventsBefore } from "@civicsmith/substrate-time";
import type { Arising, Matter, ObligationId, Occurrence, Occurrences, SourceUnread } from "../contract.ts";
import { parseArising, parseOccurrences } from "./declare.ts";
import { judgeMatter } from "./fields.ts";
import { fieldsOf, type Held, matterKey, seenHeld } from "./held.ts";
import { triggersBy } from "./how-far.ts";
import {
  type Days,
  dayOf,
  deriveAll,
  type EventsRead,
  eventRests,
  eventTrigger,
  instantOf,
  isOwed,
  isWithin,
  triggersOf,
  windowStart,
} from "./occurrences.ts";
import { accept, refuse } from "./outcome.ts";
import { occurrencesRemoved } from "./removed.ts";
import { entityIds, namesEntity } from "./rests.ts";
import { idText, isObject, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { EVENTS_UNREAD, OBLIGATION } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most matters one `arisingIn` takes. */
const MATTERS_MAX = 200;

/** Takes an obligation, the instant it is read as of and the window's days, and answers its occurrences; its events read
 *  as `events` says. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
export async function occurrencesRun(
  state: ObligationsState,
  ctx: CallContext,
  asked: unknown,
  events: EventsRead = "paged",
): Answer<Occurrences, "arguments_malformed" | "date_malformed" | "obligation_unknown"> {
  const args = parseOccurrences(asked);
  if (!args.ok) return args;
  const asOf = instantOf(args.value.asOf);
  if (asOf === null) return refuse("date_malformed");
  for (const day of [args.value.from, args.value.to])
    if (day !== null && !isCalendarDate(day)) return refuse("date_malformed");
  const held = seenHeld(state, ctx, args.value.obligation);
  if (held === null) return refuse("obligation_unknown");
  const fields = fieldsOf(held);
  const from = args.value.from ?? windowStart(state, held, args.value.to ?? dayOf(state, asOf));
  if (args.value.to !== null && from > args.value.to) return refuse("date_malformed");
  const { to, given } =
    args.value.to === null
      ? await triggersBy(state, ctx, held, from, asOf, events)
      : {
          to: args.value.to,
          given: await triggersOf(state, ctx, text(held.row.id), fields, { from, to: args.value.to }, events),
        };
  if (from > to) return refuse("date_malformed");
  const derived = deriveAll(state, ctx, held, given, asOf);
  const undated = (one: Occurrence) => one.trigger.kind === "event" && one.trigger.when === null;
  const withdrawn = withdrawnFrom(state, ctx, held, { from, to }, asOf);
  return accept({
    obligation: text(held.row.id) as ObligationId,
    version: Number(held.row.version),
    asOf,
    from,
    to,
    occurrences: derived.occurrences.filter((one) => !undated(one)),
    undated: derived.occurrences.filter(undated),
    outside: derived.outside,
    notOwed: derived.notOwed,
    unread: [...derived.unread, ...consumerUnread(state, text(held.row.id), derived.occurrences)],
    removed: occurrencesRemoved(state, ctx, held),
    ...(withdrawn.length === 0 ? {} : { withdrawn }),
  });
}

/** What is no occurrence of the days any more since something that the call saw of its event was withdrawn. It goes by the
 *  event as the call itself read it till then, held against the duty as it stands now, and never by what was recorded for
 *  others: an event that lay outside the condition for this call, or that it read to fall on a day on which the source
 *  wasn't in force, was no date of the duty to it. One whose day is being worked out again isn't said to be gone. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
function withdrawnFrom(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  days: Days,
  asOf: Instant,
): NonNullable<Occurrences["withdrawn"]> {
  const fields = fieldsOf(held);
  const gives = fields.trigger;
  if (gives.kind !== "event" || !isOwed(fields)) return [];
  const ids = entityIds(state, ctx, gives.entity);
  const isGiven = (event: Event) => event.kind === gives.eventKind && namesEntity(event, ids);
  const isGone = ({ id }: Event): boolean => {
    const now = eventOf(state.time, ctx, id);
    return now.ok ? !isGiven(now.value) : now.code === "event_unknown";
  };
  const before = new Map(
    [...ids].flatMap((id) => eventsBefore(state.time, ctx, id as Id<string>)).map((o) => [o.was.id, o]),
  );
  const went = [...before.values()].filter(
    ({ was }) => isGiven(was) && isWithin(eventTrigger(was), days) && isGone(was),
  );
  if (went.length === 0) return [];
  const resting = new Map(went.map(({ was }) => [was.id as string, eventRests(state, ctx, was)]));
  const read = { items: went.map(({ was }) => eventTrigger(was)), unread: [], resting };
  const counted = new Set<string>(
    deriveAll(state, ctx, held, read, asOf).occurrences.map(({ trigger }) => trigger.ref),
  );
  const key = (id: string) => occurrenceKeyOf(text(held.row.id) as ObligationId, "event", id);
  return went.flatMap(({ was: { id, aliases }, at }) =>
    counted.has(id)
      ? [id, ...aliases.filter((one) => one.startsWith("EVT-"))].map((one) => ({ key: key(one), event: id, at }))
      : [],
  );
}

/** What the transitions' consumer has not read of the obligation's events, as `transitions`, stated where its pass has
 *  gone through a part of them so far or could not read one, and the call derives an occurrence of an event with no
 *  recorded change it may see: that occurrence's changes may be missing, so it gets no "Noticed" and no live deadline
 *  from the record. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
function consumerUnread(
  state: ObligationsState,
  obligation: string,
  occurrences: readonly Occurrence[],
): readonly SourceUnread[] {
  const [row] = state.rows(sql`SELECT why, code FROM ${EVENTS_UNREAD} WHERE obligation = ${obligation}`);
  if (row === undefined) return [];
  if (!occurrences.some((one) => one.trigger.kind === "event" && one.transitions.length === 0)) return [];
  const why = text(row.why) as SourceUnread["why"];
  return [{ source: "transitions", why, code: row.code === null ? null : (text(row.code) as ForeignCode) }];
}

/** A matter from outside, or `null`. */
function matterFrom(value: unknown): Matter | null {
  if (!isObject(value) || Object.keys(value).length !== 1) return null;
  if (typeof value.proceeding === "string" && idText(value.proceeding) !== null)
    return { proceeding: value.proceeding as never };
  if (typeof value.document === "string" && idText(value.document) !== null)
    return { document: value.document as never };
  return null;
}

/** Takes up to 200 matters and an instant, and answers the standing obligations arising in them with their
 *  occurrences and what could not be read of them. Of one the call may not see it says nothing. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:fqn1kh — Only the system's own sight asks whether every duty of a kind is met
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
export async function arisingRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly obligations: readonly Arising[] },
  "arguments_malformed" | "date_malformed" | "matters_over" | "matter_unknown" | "proceedings_unreadable"
> {
  const args = parseArising(given);
  if (!args.ok) return args;
  const read = await readArising(state, ctx, args.value.matters, args.value.asOf, "paged");
  return read.ok ? accept({ obligations: read.value.obligations }) : read;
}

/** Whether every duty arising in the matters is met or met late, as the system's own sight reads them. For an event
 *  canceled, or once the source ended before the due date, there is no duty to meet, so it neither counts nor stands in the way. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:fqn1kh — Only the system's own sight asks whether every duty of a kind is met
export async function allMet(
  state: ObligationsState,
  ctx: CallContext,
  { matters, asOf }: { readonly matters: readonly Matter[]; readonly asOf: Instant },
): Answer<
  { readonly allMet: boolean },
  | "sight_not_whole"
  | "arguments_malformed"
  | "date_malformed"
  | "matters_over"
  | "matter_unknown"
  | "proceedings_unreadable"
> {
  if (ctx.sight.projects !== "all") return refuse("sight_not_whole");
  const read = await readArising(state, ctx, matters, asOf, "concerning");
  if (!read.ok) return read;
  const { whole } = read.value;
  // Nothing is owed under a power, so one says nothing of whether the duties beside it are met.
  const obligations = read.value.obligations.filter(isOwed);
  const met = (one: Arising) => {
    const owed = one.occurrences.filter((o) => !("nothingOwed" in o.due) && o.sourceEnded === undefined);
    return owed.length > 0 && owed.every((o) => o.state === "met" || o.state === "met_late");
  };
  return accept({ allMet: whole && obligations.length > 0 && obligations.every(met) });
}

/** The standing obligations of the matters that the call may see, with whether every instance of their triggers was
 *  read. */
async function readArising(
  state: ObligationsState,
  ctx: CallContext,
  given: readonly unknown[],
  at: unknown,
  events: EventsRead,
): Answer<
  { readonly obligations: readonly Arising[]; readonly whole: boolean },
  "arguments_malformed" | "date_malformed" | "matters_over" | "matter_unknown" | "proceedings_unreadable"
> {
  if (given.length > MATTERS_MAX) return refuse("matters_over");
  const matters: Matter[] = [];
  for (const one of given) {
    const read = matterFrom(one);
    if (read === null) return refuse("arguments_malformed");
    matters.push(read);
  }
  const asOf = instantOf(at);
  if (asOf === null) return refuse("date_malformed");
  for (const matter of matters) {
    const judged = judgeMatter(state, ctx, matter);
    if (judged !== null) return refuse(judged);
  }
  const out: Arising[] = [];
  let whole = true;
  const seen = new Set<string>();
  for (const matter of matters) {
    const key = matterKey(matter) as string;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const row of state.rows(
      sql`SELECT id FROM ${OBLIGATION} WHERE matter = ${key} AND withdrawn_at IS NULL ORDER BY id`,
    )) {
      const held = seenHeld(state, ctx, row.id);
      if (held === null) continue;
      const fields = fieldsOf(held);
      const from = windowStart(state, held, dayOf(state, asOf));
      const { given, arisen } = await triggersBy(state, ctx, held, from, asOf, events);
      const derived = deriveAll(state, ctx, held, { ...given, items: arisen }, asOf);
      whole &&= derived.whole;
      const dueInText = held.versions.at(-1)?.dueInText;
      out.push({
        obligation: text(held.row.id) as ObligationId,
        matter,
        modality: fields.modality,
        obligor: fields.obligor,
        ...(dueInText === undefined ? {} : { dueInText }),
        occurrences: derived.occurrences.map((o) => ({
          key: o.key,
          trigger: o.trigger,
          triggerRemoved: o.triggerRemoved,
          matchRemoved: o.matchRemoved,
          due: o.due,
          ...(o.isDueUnfound === undefined ? {} : { isDueUnfound: o.isDueUnfound }),
          state: o.state,
          reason: o.reason,
          sourceInForce: o.derivation.sourceInForce,
          ...(o.derivation.sourceEnded === undefined ? {} : { sourceEnded: o.derivation.sourceEnded }),
        })),
        unread: derived.unread,
      });
    }
  }
  return accept({ obligations: out, whole });
}
