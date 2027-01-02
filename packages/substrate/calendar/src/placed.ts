// What stands in a stage, as one call reads it: the id an item placed stands under, and whether the call is told of the
// placing at all. An event may have been joined to another since, so a placing is told to whoever knew the event by the id
// that it was placed by, before any joining or by when it was placed: every read of `placement` and `taken_out` for a call
// goes through `placingSeen`, and every judgment for the whole team through `isOpenPlacing`.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type Event,
  eventIdsSeen,
  eventKnownAs,
  eventListed,
  eventLost,
  eventWithdrawn,
  keptAt,
  knownBy,
  type TeamTime,
} from "@civicsmith/substrate-time";
import { text } from "./shapes.ts";
import type { CalendarState } from "./state.ts";
import { PLACEMENT, TAKEN_OUT } from "./tables.ts";
import { eventIdOf } from "./time.ts";

/** The id an item stands under now, the event's or the document's, or `null` where the call may not see it: what may be
 *  placed. */
export function seenAs(state: CalendarState, ctx: CallContext, item: string): Id<string> | null {
  if (eventIdOf(item) !== null) return eventListed(state.time, ctx, item as Id<string>)?.id ?? null;
  return state.sees(ctx, item) ? (item as Id<string>) : null;
}

/** The id that an event had as what the call saw of it was withdrawn, or `null` of any other. */
const withdrawnAs = (state: CalendarState, ctx: CallContext, item: string): Id<string> | null =>
  eventIdOf(item) === null ? null : (eventWithdrawn(state.time, ctx, item)[0]?.event ?? null);

/** Whether an item is an event of which what the call saw was withdrawn. */
export const isWithdrawn = (state: CalendarState, ctx: CallContext, item: string): boolean =>
  withdrawnAs(state, ctx, item) !== null;

/** The id an item stands under, and that of an event of which what the call saw was withdrawn, which was placed all the
 *  same: the stage isn't called empty for that, and a member can take it out. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const standsAs = (state: CalendarState, ctx: CallContext, item: string): Id<string> | null =>
  seenAs(state, ctx, item) ?? withdrawnAs(state, ctx, item);

/** Whether the call is told of a placing, given its item and when it was placed, and the event placed, where it sees one:
 *  asked of an event that others were joined into, or that the call sees no more, since of any other whoever sees it is
 *  told. A document has one id alone, and who sees it is asked beside this. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function placingSeen(
  state: CalendarState,
  ctx: CallContext,
  { item, made_at }: Row,
): { readonly isTold: boolean; readonly event: Event | null } {
  const placed = text(item) as Id<string>;
  if (eventIdOf(placed) === null) return { isTold: true, event: null };
  const event = eventListed(state.time, ctx, placed);
  const isAlone = event !== null && !event.aliases.some((one) => eventIdOf(one) !== null);
  return { isTold: isAlone || knownBy(state.time, ctx, placed, text(made_at) as Instant).length > 0, event };
}

/** Whether a placing that the call isn't told of is of an event of which all that it saw had been withdrawn as another, which
 *  it reads, was joined into it (`eventLost`): its stage is no emptier for that, and it is named to nobody. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isLostPlacing = (state: CalendarState, ctx: CallContext, { item, made_at }: Row): boolean =>
  eventIdOf(item) !== null &&
  eventLost(state.time, ctx, text(item) as Id<string>, text(made_at) as Instant) === "withdrawn";

/** The id a placing's item stands under for the call, as `standsAs` has it; or `null` where the call isn't told of it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function placedAs(state: CalendarState, ctx: CallContext, row: Row): Id<string> | null {
  const { isTold, event } = placingSeen(state, ctx, row);
  return isTold ? (event?.id ?? standsAs(state, ctx, text(row.item))) : null;
}

/** Whether an item is open to the whole team, or was till what was open of it was withdrawn: either way nobody reads the
 *  stage it stands in overdue. */
// canon:m3nb22 — A count is a disclosure
const isOpen = (team: TeamTime, item: Id<string>): boolean =>
  eventIdOf(item) === null ? team.document(item) !== null : team.event(item) !== null || team.withdrawn(item);

/** The same of a placing: an event joined to another is open by what that one's papers say, though this was placed by an id
 *  that not every member knew. */
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isOpenPlacing(state: CalendarState, ctx: CallContext, team: TeamTime, row: Row): boolean {
  const item = text(row.item) as Id<string>;
  if (!isOpen(team, item)) return false;
  if (eventIdOf(item) === null) return true;
  // By the sight of who is in no project, which a paper purged since is kept from as it was before.
  const anybody = { ...ctx, sight: { ...ctx.sight, projects: [] } };
  return (
    knownBy(state.time, anybody, item, text(row.made_at) as Instant).length > 0 || isLostPlacing(state, anybody, row)
  );
}

/** As what an item is placed by the call, and when: an event by the id that the caller knows it by, so that they have
 *  their placing still once it is parted from another; and no sooner than what is kept of it is told to them, since a
 *  clock that hasn't moved since it was joined, or went back, would hide their own placing from them, and let them place
 *  it again. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function writtenAs(
  state: CalendarState,
  ctx: CallContext,
  item: string,
): { readonly id: string; readonly at: Instant } {
  const at = state.now();
  if (eventIdOf(item) === null) return { id: item, at };
  const event = item as Id<string>;
  return { id: eventKnownAs(state.time, ctx, event), at: keptAt(state.time, ctx, [event], at) };
}

/** What a scan keeps of how an event stood where it did, if others were joined into it: the number of the placing, which
 *  that keeps when it is taken out; nothing of any other event, nor of a document. */
export type Placed = { readonly placed?: number };

export const placedBy = (state: CalendarState, ctx: CallContext, item: Id<string>, { seq }: Row): Placed =>
  isJoined(state, ctx, item) ? { placed: Number(seq) } : {};

const isJoined = (state: CalendarState, ctx: CallContext, item: Id<string>): boolean =>
  eventIdOf(item) !== null && eventIdsSeen(state.time, ctx, item).length > 1;

/** Whether the call is told that an item stood somewhere as a scan found it: by the placing kept with it; or, of an event
 *  that was joined to another only since, where the call knew it by that id before. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function wasPlaced(
  state: CalendarState,
  ctx: CallContext,
  { item, placed }: Placed & { readonly item: Id<string> },
): boolean {
  if (placed === undefined) return !isJoined(state, ctx, item) || knownBy(state.time, ctx, item, null).length > 0;
  return state
    .rows(
      sql`SELECT item, made_at FROM ${PLACEMENT} WHERE seq = ${placed} UNION ALL SELECT item, made_at FROM ${TAKEN_OUT} WHERE seq = ${placed}`,
    )
    .some((row) => placingSeen(state, ctx, row).isTold);
}
