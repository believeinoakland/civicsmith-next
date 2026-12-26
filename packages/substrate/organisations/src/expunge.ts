// Expunging: a named member's act, in their own session, on one of the four grounds, through `kernel/store`, leaving a
// tombstone and never the content, and beside it by what the line was seen. Expunging a member's declared tie expunges
// its disclosures and what the machine noticed of it in the same act; a line taken up from a proposal, that proposal.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { inTransaction, isMember } from "./acts.ts";
import { parseExpunge } from "./declare.ts";
import { isTie, keepRemoved, lineRow, lineView, moveLinesMark, moveMarksOf } from "./lines.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, keysAre, text } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import {
  LINE,
  LINE_GIVEN,
  LINE_WITHDRAWAL,
  MEMBER_TIE,
  MEMBER_TIE_WITHDRAWAL,
  PROPOSAL,
  TIE_DISCLOSURE,
  TIE_ITEM,
  TIE_NOTICED,
} from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

type Code =
  | "arguments_malformed"
  | "not_a_member"
  | "line_unknown"
  | "ground_incomplete"
  | "demand_kind_unlisted"
  | "hold_in_place"
  | "hold_unknown";

/** One table's rows under the key, removed through the store, where any is held. */
type Removal = { readonly table: TableDeclaration; readonly key: Row; readonly held: boolean };

/** Whether an active profile lists a lawful demand of the kind, though the profiles differ on what it covers. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:sqnf2v — No jurisdiction in the product's code
function demandListed(state: OrgState, kind: string): boolean {
  const { view, conflicts } = state.jurisdiction();
  const listed = (view.lawful_demands ?? []) as unknown as readonly { readonly kind: string }[];
  return listed.some((one) => one.kind === kind) || conflicts.some(({ at }) => at === `lawful_demands[${kind}]`);
}

const isSaid = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/** Expunges a line the caller may see, on the ground named. No row here belongs to one bundle, so the hold asked is any
 *  over the whole store. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeRun = (
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly expunged: true }, Code> =>
  askHold(state.store, { form: "whole" }, (hold) => expungeUnder(state, ctx, given, hold));

function expungeUnder(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
  hold: HoldAnswer,
): Outcome<{ readonly expunged: true }, Code, OffendingItems> {
  const args = parseExpunge(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const item = args.value.item;
  const ground = args.value.ground;
  if (!isObject(item) || !isObject(ground) || typeof ground.ground !== "string") return refuse("arguments_malformed");
  const has = (table: TableDeclaration, statement: ReturnType<typeof sql>) =>
    ({ table, held: state.rows(statement).length > 0 }) as const;
  if (!keysAre(item, ["line"])) return refuse("arguments_malformed");
  const row = lineRow(state, item.line);
  if (row === null || lineView(state, ctx, row, "ties") === null) return refuse("line_unknown");
  const line = text(row.id);
  const withdrawals = isTie(row) ? MEMBER_TIE_WITHDRAWAL : LINE_WITHDRAWAL;
  const removals: readonly Removal[] = [
    { table: isTie(row) ? MEMBER_TIE : LINE, key: { id: line }, held: true },
    { ...has(withdrawals, sql`SELECT 1 AS h FROM ${withdrawals} WHERE line = ${line}`), key: { line } },
    ...(isTie(row)
      ? [
          { ...has(TIE_DISCLOSURE, sql`SELECT 1 AS h FROM ${TIE_DISCLOSURE} WHERE tie = ${line}`), key: { tie: line } },
          { ...has(TIE_NOTICED, sql`SELECT 1 AS h FROM ${TIE_NOTICED} WHERE tie = ${line}`), key: { tie: line } },
        ]
      : // The proposal a line was taken up from holds all that the line says.
        // canon:d5kpaf — An expunging leaves a tombstone, never the content
        state
          .rows(sql`SELECT id FROM ${PROPOSAL} WHERE made = ${line}`)
          .map(({ id }) => ({ table: PROPOSAL, key: { id: text(id) }, held: true }))),
  ];
  // A demand that is not named whole is the store's to refuse, as every ground is.
  const { ground: named, demandKind: kind, demand } = ground as { readonly [part: string]: unknown };
  if (named === "lawful_demand" && isSaid(kind) && isSaid(demand) && !demandListed(state, kind))
    return refuse("demand_kind_unlisted");
  return inTransaction(state, ctx, (tx: Transaction) => {
    if (isTie(row)) moveMarksOf(state, tx, line);
    for (const removal of removals) {
      if (!removal.held) continue;
      const done = expunge(tx, removal.table, removal.key, ground as unknown as ExpungeGround, ctx.caller, hold);
      if (!done.ok) {
        // Every removal names a row read in this same call with nothing awaited between, so the store's
        // `nothing_to_expunge` cannot arise: it would be a defect here.
        if (done.code === "ground_incomplete" || done.code === "hold_in_place" || done.code === "hold_unknown") {
          return refuse(done.code);
        }
        throw new TypeError(`organisations: an expunging was refused (${done.code})`);
      }
    }
    keepRemoved(state, tx, row);
    if (!isTie(row)) {
      moveLinesMark(tx);
      runIn(tx, sql`DELETE FROM ${LINE_GIVEN} WHERE line = ${line}`);
    } else {
      // What an item was muted by goes with the last tie it told of, a withdrawn one counted.
      const [member, entity] = [text(row.from_member), text(row.to_entity)];
      runIn(
        tx,
        sql`DELETE FROM ${TIE_ITEM} WHERE member = ${member} AND entity = ${entity} AND NOT EXISTS (SELECT 1 FROM ${MEMBER_TIE} WHERE from_member = ${member} AND to_entity = ${entity})`,
      );
    }
    return accept({ expunged: true as const });
  });
}
