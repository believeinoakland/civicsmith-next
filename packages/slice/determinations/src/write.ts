// How a member's act is kept: that it was done, on which record, and in the feed the packages above read.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascade } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Determination, HeldRest } from "./held.ts";
import { drawnAct } from "./ids.ts";
import { type Answer, type Judged, must } from "./outcome.ts";
import type { Penned } from "./penned.ts";
import { restNow } from "./standing.ts";
import { type DeterminationsState, nextPosition, runIn } from "./state.ts";
import { ACT, CHANGED, RESTED } from "./tables.ts";

/** What was done in an act, as its row says. */
type Did =
  | "determined"
  | "looked_again"
  | "consequence_recorded"
  | "addressed_stated"
  | "cure_linked"
  | "cure_ended"
  | "success_recorded"
  | "outcome_carried"
  | "expunged";

/** Keeps an act on a record with the words it wrote. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function keepAct(
  state: DeterminationsState,
  tx: Transaction,
  ctx: CallContext,
  on: { readonly bundle: string; readonly project: string },
  did: Did,
  penned: Penned,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, bundle, project, did, by_actor, at) VALUES (${penned.act}, ${on.bundle}, ${on.project}, ${did}, ${ctx.caller}, ${state.instant()})`,
  );
  penned.keep(tx, on.bundle, on.project);
}

/** Says in the feed that something happened to a determination. */
export function tell(
  state: DeterminationsState,
  tx: Transaction,
  on: { readonly id: string; readonly project: string },
  did: C.DeterminationsChanged["did"],
  at: Instant = state.instant(),
): void {
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, determination, project, did, at) VALUES (${nextPosition(state, tx, "changed")}, ${on.id}, ${on.project}, ${did}, ${at})`,
  );
}

/** Has the record flag whatever cites a determination, since how it stands changed: an action that rests on it is
 *  marked meanwhile. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export function markWhatRestsOn(state: DeterminationsState, tx: Transaction, ctx: CallContext, id: string): void {
  must(
    cascade(state.given.record, tx, ctx, { cause: "source_status", source: id as Id<string> }),
    "the marking of what rests on a determination",
  );
}

/** Says once in the feed that a held case a determination rests on was published. */
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export function noteRepublished(
  state: DeterminationsState,
  tx: Transaction,
  on: Pick<Determination, "id" | "project" | "says">,
): void {
  for (const [place, rest] of on.says.rests.entries()) {
    if (rest.from !== "held" || restNow(state, on.project, rest).from !== "published") continue;
    const noted = runIn(
      tx,
      sql`UPDATE ${RESTED} SET republished = 1 WHERE determination = ${on.id} AND place = ${place} AND republished = 0 RETURNING place`,
    );
    if (noted.length > 0) tell(state, tx, on, "republished");
  }
}

/** Keeps which findings a determination rests on, by which it is found when one moves. */
export function keepRests(tx: Transaction, id: string, rests: readonly HeldRest[]): void {
  runIn(tx, sql`DELETE FROM ${RESTED} WHERE determination = ${id}`);
  for (const [place, rest] of rests.entries()) {
    const at = rest.from === "published" ? rest.at : rest.from === "held" ? rest.as : null;
    const finding = rest.from === "accepted" ? rest.finding.finding : rest.finding;
    runIn(
      tx,
      sql`INSERT INTO ${RESTED} (determination, place, kind, finding, in_case, edition, preparation, imported, republished) VALUES (${id}, ${place}, ${rest.from}, ${finding}, ${at?.case ?? null}, ${at?.edition ?? null}, ${rest.from === "held" ? rest.preparation : null}, ${rest.from === "accepted" ? rest.finding.imported : null}, 0)`,
    );
  }
}

export const newAct = (state: DeterminationsState): C.DeterminationActId => drawnAct(state.given.randomness);

/** Runs an act as one transaction, and has what follows of it done. */
export async function act<T, C extends string>(
  state: DeterminationsState,
  ctx: CallContext,
  work: (tx: Transaction) => Judged<T, C>,
): Answer<T, C> {
  const done = state.transact(ctx, work);
  if (done.ok) await arm(state.given.scheduler);
  return done;
}
