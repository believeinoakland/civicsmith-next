// A proceeding entered twice: withdrawn by a member in favour of the one that stands, and told of on both. Nothing that
// hangs on it moves, and it reads as before; only the list of proceedings leaves it out.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type * as N from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { parseProceedingPutRight, parseWithdrawProceeding, REASON_MAX, WITHDRAWAL } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { currentRow, currentRowIn } from "./proceedings.ts";
import { memberReason } from "./shapes.ts";
import { isMember, type JudgmentsState, runIn } from "./state.ts";
import { textTold } from "./told.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

const isOut = (tx: Transaction, { proceeding, version }: Row): boolean =>
  runIn(
    tx,
    sql`SELECT 1 AS held FROM ${WITHDRAWAL} WHERE proceeding = ${String(proceeding)} AND version = ${Number(version)}`,
  ).length > 0;

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export async function withdrawProceedingRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  C.ProceedingPutRight,
  N.ArgumentsMalformed | N.NotAMember | N.TextMalformed | N.EntityUnknown | C.ProceedingAbsent | C.ProceedingWithdrawn
> {
  const args = parseWithdrawProceeding(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason, REASON_MAX);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason.trim(), REASON_MAX));
  const proceeding = entityOf(state.given.entities, ctx, args.value.proceeding);
  const stands = entityOf(state.given.entities, ctx, args.value.stands);
  if (!proceeding.ok || !stands.ok) return refuse("entity_unknown");
  const [one, other] = [proceeding.value.id, stands.value.id];
  if (one === other) return refuse("arguments_malformed");
  const done = state.inTransaction(ctx, (tx): Outcome<true, C.ProceedingAbsent | C.ProceedingWithdrawn> => {
    const [out, kept] = [currentRowIn(tx, one), currentRowIn(tx, other)];
    if (out === null || kept === null) return refuse("proceeding_absent");
    if (isOut(tx, out) || isOut(tx, kept)) return refuse("proceeding_withdrawn");
    const row = { proceeding: one, version: Number(out.version), stands: other, reason };
    const appended = append(tx, WITHDRAWAL, { ...row, author: ctx.caller, made_at: state.now() });
    if (!appended.ok) throw new TypeError(`judgments: a withdrawal was refused (${appended.code})`);
    return accept(true);
  });
  return done.ok ? accept(putRightOf(state, one)) : done;
}

/** What is told of a proceeding, by its entity: ids, a member's reason, and nothing read in a caption's paper. */
function putRightOf(state: JudgmentsState, proceeding: EntityId): C.ProceedingPutRight {
  const facet = currentRow(state, proceeding);
  const [held] = state.rows(
    sql`SELECT * FROM ${WITHDRAWAL} WHERE proceeding = ${proceeding} AND version = ${Number(facet?.version ?? 0)}`,
  );
  const also = state
    .rows(sql`SELECT proceeding, version FROM ${WITHDRAWAL} WHERE stands = ${proceeding} ORDER BY write_order`)
    .filter((row) => Number(currentRow(state, String(row.proceeding))?.version) === Number(row.version))
    .map((row) => String(row.proceeding) as EntityId);
  const withdrawn =
    held === undefined
      ? null
      : {
          stands: String(held.stands) as EntityId,
          by: String(held.author) as Actor,
          at: String(held.made_at) as Instant,
          reason: String(held.reason),
        };
  return { withdrawn, also };
}

export async function proceedingPutRightRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.ProceedingPutRight, N.ArgumentsMalformed | N.EntityUnknown | C.ProceedingAbsent> {
  const args = parseProceedingPutRight(given);
  if (!args.ok) return args;
  const entity = entityOf(state.given.entities, ctx, args.value.proceeding);
  if (!entity.ok) return refuse("entity_unknown");
  if (currentRow(state, entity.value.id) === null) return refuse("proceeding_absent");
  return accept(putRightOf(state, entity.value.id));
}
