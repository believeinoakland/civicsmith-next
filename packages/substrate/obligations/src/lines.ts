// The lines between offices by which the calendar of an office is found, on which a due date is counted: an office with
// none of its own is counted on that of the nearest office that it is part of. A line read in a document that some don't
// see moves the due date for the others alone, so whom each is limited to makes readings, each reading's day is counted by
// the lines that it sees, and what is recorded rests on them.
import { bounds, type Validity, validAt } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { governingLines } from "@civicsmith/substrate-calendar";
import type { EntityId } from "@civicsmith/substrate-entities";
import { dueAsked } from "@civicsmith/substrate-obligation-forms";
import { type Line, lineSeenBy, linesConcerning, officeReadAs } from "@civicsmith/substrate-organisations";
import { type EventId, eventOf, knownBy, type LimitedTo, limitedTo } from "@civicsmith/substrate-time";
import type { ObligationFields, OccurrenceTrigger } from "../contract.ts";
import { attestedIn, isDayIn } from "./behind.ts";
import { openFirst } from "./event-keys.ts";
import { withSight } from "./force.ts";
import { isWithdrawn, limitsOfEvent, limitsOnce } from "./occurrences.ts";
import { type DatedBy, datedBy, datingSeen } from "./rests.ts";
import type { ObligationsState } from "./state.ts";

/** A line, and what dated each event that bounds it as it was read. */
export type LineBy = { readonly line: string; readonly dated: readonly DatedBy[] };

/** The office on whose calendar an obligation's due dates are counted, as `dueAsked` asks it, whatever sets one off; `null`
 *  where they are counted at none. */
export function officeCounted({ due, obligor, trigger }: ObligationFields): EntityId | null {
  if ("after" in due) return obligor;
  if (due.basis !== "rule" || "statedBy" in due) return null;
  const office = due.office ?? (trigger.kind === "event" ? trigger.entity : null);
  return typeof office === "string" ? office : null;
}

/** A line with what dates its events, as the call reads them; one that can't be read is dated by nothing. */
function lineBy(state: ObligationsState, ctx: CallContext, line: string): LineBy {
  const events = lineSeenBy(state.organisations, line as Id<string>)?.events ?? [];
  const dated = events.map((id): DatedBy => {
    const event = eventOf(state.time, ctx, id);
    return event.ok ? datedBy(event.value) : { event: id as Id<string> as EventId, governing: null, putOffBy: null };
  });
  return { line, dated };
}

/** The lines by which the call finds the calendar that a due date is counted on, none where it finds it by none; `null`
 *  where the date is counted at no office. */
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
export function linesFound(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  trigger: OccurrenceTrigger,
): readonly LineBy[] | null {
  if (officeCounted(fields) === null) return null;
  const ask = dueAsked(fields, trigger);
  return ask === null ? [] : governingLines(state.calendar, ctx, ask).map((line) => lineBy(state, ctx, line));
}

/** The standing lines that lead up from a body, those that the sight sees. */
function* linesUp(state: ObligationsState, sight: CallContext, body: string): Generator<Line> {
  for (let after: string | null = null; ; ) {
    const read = linesConcerning(state.organisations, sight, body as Id<string>, ["part_of"], "from", after, 1000);
    if (!read.ok) return;
    yield* read.value.lines;
    after = read.value.lines.at(-1)?.id ?? null;
    if (!read.value.more || after === null) return;
  }
}

/** Every standing line that leads up from an office, whoever may see it and whenever it held, past an office with a
 *  calendar of its own too: one that ended for some may hold still for others, so more is asked than is needed and never
 *  too little; or, with another `sight`, those that it sees, and those of so many steps up alone (`most`). Memoised for one
 *  read. Of the one kind that `app/plane` gives calendar (`registerGoverningLines`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type LinesAbove = (office: EntityId | null) => readonly LineBy[];
export function linesAbove(
  state: ObligationsState,
  ctx: CallContext,
  sight = withSight(ctx, "all"),
  most = Number.POSITIVE_INFINITY,
): LinesAbove {
  const memo = new Map<EntityId, readonly LineBy[]>();
  return (office) => {
    if (office === null) return [];
    const known = memo.get(office);
    if (known !== undefined) return known;
    const found = new Set<string>();
    // A map is gone through to those added meanwhile, each body once, the nearest first, with the steps up to it.
    const bodies = new Map<string, number>([[officeReadAs(state.organisations, office), 0]]);
    for (const [body, steps] of bodies) {
      if (steps >= most) break;
      for (const { id, to } of linesUp(state, sight, body)) {
        found.add(id);
        if ("entity" in to && !bodies.has(to.entity)) bodies.set(to.entity, steps + 1);
      }
    }
    const lines = [...found].map((line) => lineBy(state, sight, line));
    memo.set(office, lines);
    return lines;
  };
}

/** Whether each of the lines by which the call finds a calendar is known to hold on the day that the date is counted from,
 *  as `substrate/calendar` asks it: else the date is counted without it too, and so by lines further up. */
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
function areSure(
  state: ObligationsState,
  ctx: CallContext,
  office: EntityId,
  found: readonly LineBy[],
  { when }: OccurrenceTrigger,
): boolean {
  const span = when === null ? null : bounds(when);
  if (span === null || "refused" in span || span.earliest === null) return false;
  const bodies = new Set<string>([officeReadAs(state.organisations, office)]);
  for (const body of bodies)
    for (const { id, to, valid } of linesUp(state, ctx, body)) {
      if (!found.some(({ line }) => line === id)) continue;
      if (validAt(valid as unknown as Validity, span.earliest) !== "in") return false;
      if ("entity" in to) bodies.add(to.entity);
    }
  return true;
}

/** Of each line above the office that the call sees and doesn't find it by, the documents without each of which nobody sees
 *  it, and what dates the events that bound it, but where those documents give the day: whoever sees such a line and not its day may find a calendar by it. None from as far
 *  up as the office that it does find, or further, since the nearest one's calendar counts, but where it isn't known
 *  whether every line up to that holds (`areSure`). */
export function linesPassed(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  trigger: OccurrenceTrigger,
  found: readonly LineBy[],
): readonly { readonly documents: readonly string[]; readonly dated: readonly DatedBy[] }[] {
  const office = officeCounted(fields);
  if (office === null) return [];
  const isNear = found.length > 0 && areSure(state, ctx, office, found, trigger);
  const above = linesAbove(state, ctx, ctx, isNear ? found.length : undefined);
  const passed = above(office).filter(({ line }) => !found.some((one) => one.line === line));
  return passed.map(({ line, dated }) => {
    const documents = lineSeenBy(state.organisations, line as Id<string>)?.documents ?? [];
    const isUntold = (one: DatedBy) => isWithdrawn(state, ctx, one.event) || !isDayIn(state, ctx, one, documents);
    return { documents, dated: dated.filter(isUntold) };
  });
}

/** Whether the call sees a line with what it was read to be bounded by: nobody does that went with its document. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function lineSeen(state: ObligationsState, ctx: CallContext, { line, dated }: LineBy): boolean {
  const by = lineSeenBy(state.organisations, line as Id<string>);
  return (
    by !== null &&
    !by.purged &&
    by.documents.every((one) => state.sees(ctx, one)) &&
    dated.every((one) => datingSeen(state, ctx, one))
  );
}

/** The documents that a line was read in, and those that date its events. */
export const documentsOfLine = (
  state: ObligationsState,
  ctx: CallContext,
  { line, dated }: LineBy,
): readonly string[] => [
  ...(lineSeenBy(state.organisations, line as Id<string>)?.documents ?? []),
  ...dated.flatMap(({ event, governing }) => (governing === null ? [] : attestedIn(state, ctx, event, governing))),
];

/** By which documents the call knew each event that bounds a line as the line was recorded, where others were joined into
 *  that: any one of its ways is enough, and whoever sees those others alone isn't told that there is the line. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function boundsKnown(
  state: ObligationsState,
  ctx: CallContext,
  { line }: LineBy,
): readonly (readonly (readonly Id<string>[])[])[] {
  const by = lineSeenBy(state.organisations, line as Id<string>);
  return (by?.events ?? []).flatMap((id) => {
    const event = eventOf(state.time, ctx, id);
    if (event.ok && !event.value.aliases.some((one) => one.startsWith("EVT-"))) return [];
    return [openFirst(state, ctx, knownBy(state.time, ctx, id, by?.at ?? null))];
  });
}

/** Whom a line's documents, and those of its events, are limited to. Read with a sight of the whole record. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const limitsOfLine = (state: ObligationsState, whole: CallContext, { line, dated }: LineBy): LimitedTo => [
  ...(lineSeenBy(state.organisations, line as Id<string>)?.documents ?? []).flatMap((one) =>
    limitedTo(state.time, one),
  ),
  ...dated.flatMap(({ event }) => {
    const read = eventOf(state.time, whole, event);
    return limitsOnce(state, whole, event, read.ok ? limitsOfEvent(state, read.value) : []);
  }),
];
