// Events and documents as the whole team sees them, whoever asks: what `teamTime` answers, each read as though time held
// nothing but the attestations open to every member.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { EventId, EventKind, TeamDocument, TeamEvent, TeamTime } from "../contract.ts";
import { plain } from "./dates.ts";
import {
  attestationSeen,
  attestationsSeen,
  concernsSeen,
  datedInOrder,
  dateGiven,
  daysPutOffFrom,
  deriveWhen,
  entityHeld,
  eventIdOf,
  linkedEvents,
  seenStanding,
  standing,
  statusSeen,
} from "./events.ts";
import { OpenToTeam } from "./open-to-team.ts";
import { text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ATTESTATION, DATED_FACT, RELATION } from "./tables.ts";

/** The ends of the standing `answers` relations of an event, each resting on an attestation the call may see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function answersSeen(state: TimeState, ctx: CallContext, event: EventId): readonly string[] {
  return state
    .rows(
      sql`SELECT r.to_event, a.form, a.passage, f.document AS fact_document, a.made_at FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE r.from_event = ${event} AND r.kind = 'answers' AND r.withdrawn_at IS NULL`,
    )
    .filter((row) => attestationSeen(state, ctx, row))
    .map((row) => text(row.to_event));
}

/** An event by the attestations open to the team, its when given by the one that governs among them. */
// canon:m3nb22 — A count is a disclosure
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
function eventIn(open: OpenToTeam, ctx: CallContext, id: Id<string>, zones: readonly string[]): TeamEvent | null {
  const event = standing(open, id);
  if (event === null) return null;
  const seen = attestationsSeen(open, ctx, event);
  if (seen.length === 0) return null;
  const { when } = deriveWhen(datedInOrder(open, null, event), new Set(seen.map((att) => text(att.id))));
  const { status, putOff } = statusSeen(open, ctx, event, when);
  const held = when === null ? null : plain(when);
  // An event with no status that the team sees was put off by none.
  const putOffFrom =
    status === null ? [] : daysPutOffFrom(open, ctx, event, dateGiven({ putOff, status, when: held }), zones);
  let namesUnseen = false;
  const named = (ids: readonly string[]): readonly string[] => {
    const shown = ids.flatMap((one) => {
      if (eventIdOf(one) === null) return [one];
      const seenAs = seenStanding(open, ctx, one);
      if (seenAs === null) namesUnseen = true;
      return seenAs ?? [];
    });
    return [...new Set(shown)].sort();
  };
  const concerns = named(concernsSeen(open, ctx, event)) as readonly Id<string>[];
  const answers = named(answersSeen(open, ctx, event)) as readonly EventId[];
  return { id: event, status, putOff, putOffFrom, when: held, concerns, answers, namesUnseen };
}

/** A document open to the team: what it states of its publication, and the events it attests. */
// canon:m3nb22 — A count is a disclosure
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
function documentIn(open: OpenToTeam, ctx: CallContext, document: Id<string>): TeamDocument | null {
  if (!open.sees(ctx, document)) return null;
  const published = open
    .standing(
      open.rows(
        sql`SELECT document, made_at, value, precision, zone FROM ${DATED_FACT} WHERE document = ${document} AND kind = 'published' ORDER BY id`,
      ),
    )
    .map((row) => ({ value: text(row.value), precision: text(row.precision), zone: text(row.zone) }));
  // Each half is looked up by its own index, since a reading may ask this of thousands of documents.
  const attests = open
    .rows(
      sql`SELECT a.event, a.form, a.passage, f.document AS fact_document, a.made_at FROM ${DATED_FACT} f JOIN ${ATTESTATION} a ON a.dated_fact = f.id WHERE f.document = ${document} AND a.event IS NOT NULL UNION SELECT a.event, a.form, a.passage, f.document AS fact_document, a.made_at FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.passage IS NOT NULL AND json_extract(a.passage, '$.document') = ${document} AND a.event IS NOT NULL`,
    )
    .filter((row) => attestationSeen(open, ctx, row))
    .flatMap((row) => standing(open, row.event) ?? []);
  return { published: published as TeamDocument["published"], attests: [...new Set(attests)].sort() };
}

/** Answers what is asked of an id once for a reading. */
function once<T>(read: (id: Id<string>) => T): (id: Id<string>) => T {
  const known = new Map<string, { readonly answer: T }>();
  return (id) => {
    const held = known.get(id) ?? { answer: read(id) };
    known.set(id, held);
    return held.answer;
  };
}

// canon:m3nb22 — A count is a disclosure
export function teamTimeOf(state: TimeState, ctx: CallContext, zones: readonly string[]): TeamTime {
  const open = new OpenToTeam(state);
  const event = once((id) => eventIn(open, ctx, id, zones));
  return {
    event,
    events: (entity: EntityId, kind: EventKind) =>
      entityHeld(open, ctx, entity) === null
        ? []
        : linkedEvents(open, ctx, entity, [kind], null).flatMap((id) => event(id) ?? []),
    document: once((id) => documentIn(open, ctx, id)),
  };
}
