// Whom those that read an event come to read in it, or read in it no more, as two are joined or one is split: whoever
// cites it may have judged by who took part, so they are told of that as of a corrected participant. And what one of two
// that are joined states no more, since it was withdrawn from the other.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EventId } from "../contract.ts";
import type { Moved } from "./cascade.ts";
import { attestationIdSeen, documentsOnce } from "./events.ts";
import { documentsHeld, readersAmong } from "./moves-seen.ts";
import { text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { ATTESTATION, CONCERN, PARTICIPANT, STATED, WITHIN } from "./tables.ts";

/** Those who stand in an event, each with the documents that whoever reads them there sees. */
const standingIn = (state: TimeState, tx: Transaction, event: EventId) =>
  runIn(
    tx,
    sql`SELECT entity, role, vote, attestation FROM ${PARTICIPANT} WHERE event = ${event} AND replaced_by IS NULL ORDER BY seq`,
  ).flatMap(({ entity, role, vote, attestation }) => {
    const documents = documentsHeld(state, text(attestation), tx);
    return documents === null ? [] : [{ who: [entity, role, vote].join("\n"), by: text(attestation), documents }];
  });

/** Whoever sees something of an event, by the documents of each of its attestations. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const readersOfEvent = (state: TimeState, tx: Transaction, event: EventId) =>
  readersAmong(
    runIn(tx, sql`SELECT id FROM ${ATTESTATION} WHERE event = ${event}`).flatMap(({ id }) => {
      const documents = documentsHeld(state, text(id), tx);
      return documents === null ? [] : [documents];
    }),
  ).by;

/** What is told to whoever cites an event by one of the ids, where somebody took part in the others' event whom its own
 *  doesn't name to all who read them there; nothing where there is nobody such. As it is about to be joined
 *  (`isToJoin`), it is told to nobody who saw nothing of it: to them no event was ever read with others. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function cameToRead(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  ids: readonly EventId[],
  { own, others, isToJoin }: { readonly own: EventId; readonly others: EventId; readonly isToJoin: boolean },
): readonly Moved[] {
  const named = standingIn(state, tx, own);
  const news = standingIn(state, tx, others).filter(
    ({ who, documents }) =>
      !named.some((one) => one.who === who && one.documents.every((document) => documents.includes(document))),
  );
  if (news.length === 0) return [];
  const isTold = news.some(({ by }) => attestationIdSeen(state, ctx, by, tx));
  const readers = {
    ...readersAmong(news.map(({ documents }) => documents)),
    ...(isToJoin ? { among: readersOfEvent(state, tx, own) } : {}),
  };
  return [{ event: own, ids, cause: "participant_corrected", isTold, readers }];
}

/** What is told to whoever cites an event by one of the ids, as it is about to be joined with another from which something
 *  was withdrawn that this one states by the same attestation, as after a split: the two being one, it states that no more
 *  until it is brought back. Told to whoever could see such an attestation and reads this event by one of its own. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function statedNoMore(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  ids: readonly EventId[],
  { own, others }: { readonly own: EventId; readonly others: EventId },
): readonly Moved[] {
  const lost = runIn(
    tx,
    sql`SELECT id FROM ${ATTESTATION} WHERE event = ${others} AND withdrawn_at IS NOT NULL AND id IN (SELECT attestation FROM ${CONCERN} WHERE event = ${own} UNION SELECT attestation FROM ${STATED} WHERE event = ${own} AND part <> 'kind' UNION SELECT attestation FROM ${WITHIN} WHERE event = ${own}) ORDER BY seq`,
  ).map(({ id }) => text(id));
  if (lost.length === 0) return [];
  const before = state.asBefore();
  const isTold = lost.some((id) => attestationIdSeen(before, ctx, id, tx));
  const readers = readersAmong(lost.map((id) => documentsOnce(state, id, tx)));
  return [
    {
      event: own,
      ids,
      cause: "event_withdrawn",
      isTold,
      readers: { ...readers, among: readersOfEvent(state, tx, own) },
    },
  ];
}
