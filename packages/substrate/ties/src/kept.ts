// Which of a connection's references are kept from a call, by the one slot that the composition root fills with what
// tells which texts are kept inside the team.
import { readExtent } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type DocumentId, mentionAt, type Reference } from "@civicsmith/substrate-entities";
import type { Connection, KeptReader } from "../contract.ts";
import type { TiesState } from "./state.ts";

/** Whether nothing is ever kept from a call: a member's own session, a member who is away, and the scheduler's own call,
 *  which answers nobody. */
const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);

/** Tells a connection to a call: without each reference whose words are kept from it, and saying so. The place of one
 *  that a later reading no longer gives is of an earlier reading, and nothing tells where that is by the current one, so
 *  it is kept wherever anything of its document is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function toldTo(state: TiesState, ctx: CallContext): (connection: Connection) => Connection {
  if (isGivenAll(ctx)) return (connection) => connection;
  // Until the slot is filled nothing says which texts are kept, so all are.
  const keptIn: ReturnType<KeptReader> = state.kept?.(ctx) ?? (() => () => true);
  const isKept = (document: DocumentId, reference: Reference, through: Connection["through"]): boolean => {
    const kept = keptIn(document);
    if (kept === null) return false;
    const now = through === null ? null : mentionAt(state.entities, ctx, document, through, reference);
    const place = readExtent(reference.passage.extent);
    return now === null || now.stale !== undefined || !place.ok || kept(place.extent);
  };
  return (connection) => {
    const { through } = connection;
    const { from, to } = connection.references;
    const given = {
      from: from !== null && isKept(from.passage.document, from, through) ? null : from,
      to: to !== null && isKept(to.passage.document, to, through) ? null : to,
    };
    return given.from === from && given.to === to
      ? connection
      : { ...connection, references: given, membersOnly: true };
  };
}
