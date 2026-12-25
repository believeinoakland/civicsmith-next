// The pairings of a leg and a newer copy of its document, as rows: how one stands, and what an act or a comparison makes
// of it, by `PAIRING`.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { HeldQuestion } from "@civicsmith/slice-question-keeping";
import { isLegHeld, runIn } from "./state.ts";
import { PAIRING } from "./states.ts";
import { PAIRED } from "./tables.ts";

export type PairingState = keyof typeof PAIRING;
/** What is found of a pairing, or done with it. */
export type PairingEvent = { [S in PairingState]: keyof (typeof PAIRING)[S] }[PairingState];
export type Pair = { readonly question: string; readonly leg: string; readonly document: string };

/** Where a pairing stands after an event, or `null` where the event changes nothing there. */
export const pairingAfter = (state: PairingState, event: PairingEvent): PairingState | null =>
  (PAIRING[state] as Partial<Record<PairingEvent, PairingState>>)[event] ?? null;

/** Answers a pairing for good, by the act of a member; `false` where there is nothing to answer. */
// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
export function answered(
  tx: Transaction,
  { question, leg, document }: Pair,
  did: "adopted" | "kept",
  by: Actor,
  at: Instant,
): boolean {
  const [row] = runIn(
    tx,
    sql`SELECT state FROM ${PAIRED} WHERE question = ${question} AND leg = ${leg} AND document = ${document}`,
  );
  const next = pairingAfter((row?.state ?? "nowhere") as PairingState, did);
  if (next === null) return false;
  runIn(
    tx,
    sql`INSERT INTO ${PAIRED} (question, leg, document, state, at, answered_by) VALUES (${question}, ${leg}, ${document}, ${next}, ${at}, ${by}) ON CONFLICT (question, leg, document) DO UPDATE SET state = excluded.state, at = excluded.at, answered_by = excluded.answered_by`,
  );
  return true;
}

/** Copies what is kept of a leg's pairings to a leg, of the same question or another, but for those not asked for. */
function copied(
  tx: Transaction,
  from: Omit<Pair, "document">,
  to: Omit<Pair, "document">,
  isKept: (document: string, state: PairingState) => boolean,
): void {
  const rows = runIn(
    tx,
    sql`SELECT document, state FROM ${PAIRED} WHERE question = ${from.question} AND leg = ${from.leg} ORDER BY n`,
  );
  for (const { document, state } of rows) {
    if (!isKept(String(document), state as PairingState)) continue;
    runIn(
      tx,
      sql`INSERT INTO ${PAIRED} (question, leg, document, state, said, at, answered_by) SELECT ${to.question}, ${to.leg}, document, state, said, at, answered_by FROM ${PAIRED} WHERE question = ${from.question} AND leg = ${from.leg} AND document = ${String(document)} ON CONFLICT DO NOTHING`,
    );
  }
}

/** What is kept by the key of a leg that was moved to a newer copy. That pairing is answered under the key it had, so
 *  that the earlier citation, wherever it stands or is cited anew, is told of it no more. What is kept of copies newer
 *  still goes along to the new key; of one the leg has now passed by there is nothing more to tell. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export function movedTo(
  tx: Transaction,
  after: HeldQuestion,
  leg: { readonly from: string; readonly to: string },
  document: string,
  newerStill: readonly string[],
  by: Actor,
  at: Instant,
): void {
  const question = after.id;
  answered(tx, { question, leg: leg.from, document }, "adopted", by, at);
  copied(tx, { question, leg: leg.from }, { question, leg: leg.to }, (one) => newerStill.includes(one));
  if (!isLegHeld(after, leg.from))
    runIn(tx, sql`DELETE FROM ${PAIRED} WHERE question = ${question} AND leg = ${leg.from} AND state <> 'answered'`);
}

/** Takes what was answered for a leg along to a question that carries it on, where nobody is asked it twice. */
export const answersCarried = (tx: Transaction, from: string, to: string, leg: string): void =>
  copied(tx, { question: from, leg }, { question: to, leg }, (_, state) => state === "answered");
