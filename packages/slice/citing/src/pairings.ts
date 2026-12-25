// The pairings of a leg and a newer copy of its document, as rows: how one stands, and what an act or a comparison makes
// of it, by `PAIRING`.
import { newerDocuments } from "@civicsmith/intake-review";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  actsHeld,
  type HeldActDone,
  type HeldLeg,
  type HeldQuestion,
  versionRole,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { isDocumentSeen, passageOf, pieceOf } from "./passages.ts";
import { isLegHeld, runIn, type State } from "./state.ts";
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
    sql`INSERT INTO ${PAIRED} (question, leg, document, state, at, answered_by) VALUES (${question}, ${leg}, ${document}, ${next}, ${at}, ${by}) ON CONFLICT (question, leg, document) DO UPDATE SET state = excluded.state, at = excluded.at, look_at = NULL, answered_by = excluded.answered_by`,
  );
  return true;
}

/** Copies what is kept of a leg's pairings to a leg, of the same question or another, but for those not asked for. With
 *  `anew`, all but what a member answered is to be compared anew there. What the leg copied to has already stays. */
function copied(
  tx: Transaction,
  from: Omit<Pair, "document">,
  to: Omit<Pair, "document">,
  isKept: (document: string, state: PairingState) => boolean,
  anew: State | null,
): void {
  const rows = runIn(
    tx,
    sql`SELECT document, state FROM ${PAIRED} WHERE question = ${from.question} AND leg = ${from.leg} ORDER BY n`,
  );
  for (const row of rows) {
    const [document, state] = [String(row.document), row.state as PairingState];
    if (!isKept(document, state)) continue;
    if (anew !== null && state !== "answered") begun(anew, tx, { ...to, document }, null);
    else
      runIn(
        tx,
        sql`INSERT INTO ${PAIRED} (question, leg, document, state, said, at, look_at, answered_by) SELECT ${to.question}, ${to.leg}, document, state, said, at, look_at, answered_by FROM ${PAIRED} WHERE question = ${from.question} AND leg = ${from.leg} AND document = ${document} ON CONFLICT DO NOTHING`,
      );
  }
}

/** Takes what is kept by the key of a leg that was narrowed along to its new key, to be compared anew there, but for
 *  what a member answered: a notice told of the words it had says nothing of those it has now. What is kept already by
 *  the new key, as where a version holds that leg, was told of those very words, and stays. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export function narrowedTo(
  state: State,
  tx: Transaction,
  after: HeldQuestion,
  leg: { readonly from: string; readonly to: string },
): void {
  const question = after.id;
  copied(tx, { question, leg: leg.from }, { question, leg: leg.to }, () => true, state);
  if (!isLegHeld(after, leg.from))
    runIn(tx, sql`DELETE FROM ${PAIRED} WHERE question = ${question} AND leg = ${leg.from}`);
}

/** What is kept by the key of a leg that was moved to a newer copy. That pairing is answered under the key it had, so
 *  that the earlier citation, wherever it stands or is cited anew, is told of it no more. What is kept of copies newer
 *  still goes along to the new key, to be compared anew; of one the leg has now passed by there is nothing more to tell. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export function movedTo(
  state: State,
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
  copied(tx, { question, leg: leg.from }, { question, leg: leg.to }, (one) => newerStill.includes(one), state);
  if (!isLegHeld(after, leg.from))
    runIn(tx, sql`DELETE FROM ${PAIRED} WHERE question = ${question} AND leg = ${leg.from} AND state <> 'answered'`);
}

/** Takes what was answered for a leg along to a question that carries it on, where nobody is asked it twice. */
export const answersCarried = (tx: Transaction, from: string, to: string, leg: string): void =>
  copied(tx, { question: from, leg }, { question: to, leg }, (_, state) => state === "answered", null);

// ---- what is found of a pairing ----

/** What a holder is told of a pairing. */
export type Said = Extract<C.CitationMovedCode, "changed" | "not_found" | "undetermined" | "text_cleared">;
/** A pairing as it is kept. */
export type Paired = Pair & {
  readonly n: number;
  readonly state: PairingState;
  readonly said: Said | null;
  readonly at: Instant;
  readonly looks: number | null;
};
export const pairedOf = (row: Row): Paired => ({
  n: Number(row.n),
  question: String(row.question),
  leg: String(row.leg),
  document: String(row.document),
  state: String(row.state) as PairingState,
  said: row.said === null ? null : (String(row.said) as Said),
  at: String(row.at) as Instant,
  looks: row.look_at === null ? null : Number(row.look_at),
});

/** Keeps that a leg and a newer copy are to be compared, where nothing is kept of the two. */
export const begun = (state: State, tx: Transaction, { question, leg, document }: Pair, said: Said | null): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${PAIRED} (question, leg, document, state, said, at, look_at) VALUES (${question}, ${leg}, ${document}, ${PAIRING.nowhere.found}, ${said}, ${state.instant()}, ${state.ms()}) ON CONFLICT DO NOTHING`,
  );

/** Writes what became of a pairing. A notice that comes to say something else is the same one, and keeps its instant. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export function happened(
  state: State,
  tx: Transaction,
  one: Paired,
  event: PairingEvent,
  said: Said | null,
  looks: number | null,
): void {
  const next = pairingAfter(one.state, event) ?? one.state;
  const isTold = (stands: PairingState) => stands === "told" || stands === "undetermined";
  const isSame = next === one.state || (isTold(one.state) && isTold(next));
  runIn(
    tx,
    sql`UPDATE ${PAIRED} SET state = ${next}, said = ${said}, at = ${isSame ? one.at : state.instant()}, look_at = ${looks} WHERE n = ${one.n}`,
  );
}

/** Has a pairing compared again, since a text of the two is another: one told stays as it is told, until it is
 *  answered or its document's text is cleared. `said` is given where it was. */
export function foundAgain(state: State, tx: Transaction, one: Paired, said: Said | null): void {
  if (one.state === "answered") return;
  if (one.state === "told") {
    if (said === "text_cleared") happened(state, tx, one, "cleared", said, state.ms());
    return;
  }
  const kept = one.state === "unaffected" ? null : one.said;
  happened(state, tx, one, "found", said ?? kept, state.ms());
}

/** Has the pairings compared that waited for a version with their leg to be back. */
export const revived = (state: State, tx: Transaction, question: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${PAIRED} SET look_at = ${state.ms()} WHERE question = ${question} AND state = 'to_compare' AND look_at IS NULL`,
  );

// ---- whose a notice is, and which are open ----

/** Who took up the account a version was suggested as, by the question's history; `null` where nobody did. */
function takenUpBy(state: State, { id }: HeldQuestion, version: string): Actor | null {
  let after: number | null = null;
  for (;;) {
    const lines: readonly HeldActDone[] = actsHeld(state.given.held, id, after, 200);
    const line = lines.find((one) => one.did === "suggestion_taken_up" && one.version === version);
    if (line !== undefined) return line.by;
    if (lines.length < 200) return null;
    after = lines.at(-1)?.place ?? null;
  }
}
/** The leg of a key where it has notices, in the live basis or in a version that has them, and who is told: who cited
 *  it, or for one taken up as the machine proposed it, who took it up; `null` where the leg has none. */
export function noticed(
  state: State,
  question: HeldQuestion,
  key: string,
): { readonly leg: HeldLeg; readonly by: () => Actor | null } | null {
  const versions = question.versions.filter((one) => versionRole(one).notices);
  for (const [name, { legs }] of [[null, question.live] as const, ...versions.map((one) => [one.name, one] as const)]) {
    const leg = legs.find((one) => one.leg === key);
    if (leg === undefined) continue;
    const { by } = leg;
    return {
      leg,
      by: () => (by.by === "member" ? (by.member as Actor) : name === null ? null : takenUpBy(state, question, name)),
    };
  }
  return null;
}

/** The notices open for a leg that a call sees, of the copies it sees. A copy that is newer no longer, as where its
 *  source went back to the one cited, and a reading that gives the passage once more, have nothing more to tell. */
export function openPairs(state: State, ctx: CallContext, question: string, leg: HeldLeg): readonly Paired[] {
  const passage = passageOf(leg);
  if (!passage.ok) return [];
  const { document: own } = passage.value;
  const newer = newerDocuments(state.given.reviewing)(own);
  return state
    .rows(
      sql`SELECT * FROM ${PAIRED} WHERE question = ${question} AND leg = ${leg.leg} AND state IN ('told', 'undetermined') ORDER BY n`,
    )
    .map(pairedOf)
    .filter(({ document }) =>
      document === own
        ? pieceOf(state, ctx, passage.value)?.current === false
        : newer === null || (newer as readonly string[]).includes(document),
    )
    .filter(({ document }) => isDocumentSeen(state, ctx, document));
}
