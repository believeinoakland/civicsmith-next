// Whom those that read an event come to read in it, or read in it no more, as two are joined or one is split: whoever
// cites it may have judged by who took part, so they are told of that as of a corrected participant.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EventId } from "../contract.ts";
import type { Moved } from "./cascade.ts";
import { attestationIdSeen } from "./events.ts";
import { documentsHeld, readersAmong } from "./moves-seen.ts";
import { text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { PARTICIPANT } from "./tables.ts";

/** Those who stand in an event, each with the documents that whoever reads them there sees. */
const standingIn = (state: TimeState, tx: Transaction, event: EventId) =>
  runIn(
    tx,
    sql`SELECT entity, role, vote, attestation FROM ${PARTICIPANT} WHERE event = ${event} AND replaced_by IS NULL ORDER BY seq`,
  ).flatMap(({ entity, role, vote, attestation }) => {
    const documents = documentsHeld(state, text(attestation), tx);
    return documents === null ? [] : [{ who: [entity, role, vote].join("\n"), by: text(attestation), documents }];
  });

/** What is told to whoever cites an event by one of the ids, where somebody took part in the others' event whom its own
 *  doesn't name to all who read them there; nothing where there is nobody such. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function cameToRead(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  ids: readonly EventId[],
  { own, others }: { readonly own: EventId; readonly others: EventId },
): readonly Moved[] {
  const named = standingIn(state, tx, own);
  const news = standingIn(state, tx, others).filter(
    ({ who, documents }) =>
      !named.some((one) => one.who === who && one.documents.every((document) => documents.includes(document))),
  );
  if (news.length === 0) return [];
  const isTold = news.some(({ by }) => attestationIdSeen(state, ctx, by, tx));
  const readers = readersAmong(news.map(({ documents }) => documents));
  return [{ event: own, ids, cause: "participant_corrected", isTold, readers }];
}
