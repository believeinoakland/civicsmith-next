// What a call may see: an entity, and what a claim or something since removed was seen by.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { expungedSeen } from "@civicsmith/kernel-record";
import { type Entity, entityOf } from "@civicsmith/substrate-entities";
import { lineSeenBy } from "@civicsmith/substrate-organisations";
import { eventAttestedOnce, eventOf } from "@civicsmith/substrate-time";
import type { PeopleState } from "./state.ts";

/** The entity an id from outside names, as the call reads it, or `null`. */
export function entityAt(state: PeopleState, ctx: CallContext, id: unknown): Entity | null {
  const found = entityOf(state.entities, ctx, id);
  return found.ok ? found.value : null;
}

/** The person an id from outside names, or `null` for none and for an entity of another kind. */
export function personOf(state: PeopleState, ctx: CallContext, id: unknown): Entity | null {
  const found = entityAt(state, ctx, id);
  return found?.kind === "person" ? found : null;
}

/** Whether the call may see an event, one whose when is stale included. */
const eventSeen = (state: PeopleState, ctx: CallContext, id: string): boolean => {
  const event = eventOf(state.time, ctx, id);
  return event.ok || event.code === "when_stale";
};

/** Whether the call sees an event, or saw it till what attested it went, where it sees the documents of any one
 *  attestation of it still, or could as they went. */
export const eventSaw = (state: PeopleState, ctx: CallContext, id: string): boolean =>
  eventSeen(state, ctx, id) ||
  eventAttestedOnce(state.time, id as Id<string>).some(
    (on) => on.length > 0 && on.every((one) => seenWhenHeld(state, ctx, one)),
  );

/** Whether the call may see a document by which something since removed was seen: one held, as the record judges it; one
 *  removed itself, as it was limited when it went; and one purged, never. */
const seenWhenHeld = (state: PeopleState, ctx: CallContext, id: string): boolean =>
  state.sees(ctx, id) || expungedSeen(state.record, ctx, id as Id<string>) !== null;

/** What something since removed was seen by, and whether a document of these was purged since. */
export type SeenBy = {
  readonly purged: boolean;
  readonly documents: readonly string[];
  readonly events: readonly string[];
};

/** Whether the call may see all that something since removed was seen by; no call may, once a document was purged. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const sawAll = (state: PeopleState, ctx: CallContext, by: SeenBy): boolean =>
  !by.purged &&
  by.documents.every((document) => seenWhenHeld(state, ctx, document)) &&
  by.events.every((event) => eventSeen(state, ctx, event));

/** Whether the call sees a line, given what it is seen by, or saw it till what attested an event that bounds it went: by
 *  this is judged who is told what went, and never what is shown. */
// canon:tnxf4b — The removal of cited material is never silent
export const lineSaw = (state: PeopleState, ctx: CallContext, by: SeenBy | null): boolean =>
  by !== null &&
  !by.purged &&
  by.documents.every((one) => seenWhenHeld(state, ctx, one)) &&
  by.events.every((one) => eventSaw(state, ctx, one));

/** Whether the call may see a line that a claim names, held or since expunged; never what is no line. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function lineSeen(state: PeopleState, ctx: CallContext, line: string): boolean {
  const by = lineSeenBy(state.organisations, line as Id<string>);
  if (by === null) return false;
  if (!by.held) return sawAll(state, ctx, by);
  return by.documents.every((one) => state.sees(ctx, one)) && by.events.every((one) => eventSeen(state, ctx, one));
}
