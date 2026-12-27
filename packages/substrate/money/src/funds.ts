// A fund's type, held in money's own table and set by a member's act; the latest act governs, every earlier one kept.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type { CitationRefused, FundType, FundTypeRead } from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import { FUND_TYPES, oneOf, parseFundTypeOf, parseSetFundType } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { basisRemoved } from "./removed.ts";
import { json, passage, text } from "./shapes.ts";
import { type MoneyState, runIn } from "./state.ts";
import { FUND_TYPE } from "./tables.ts";
import { field, tells } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The type a fund holds now, or `null`. */
export function fundTypeNow(state: MoneyState, fund: string): FundType | null {
  const [row] = state.rows(sql`SELECT type FROM ${FUND_TYPE} WHERE fund = ${fund} ORDER BY seq DESC LIMIT 1`);
  return row === undefined ? null : (text(row.type) as FundType);
}

/** A fund the call names: an entity of kind `fund`, or `null`. */
function fundOf(state: MoneyState, ctx: CallContext, id: string): EntityId | null {
  const held = entityOf(state.entities, ctx, id);
  return held.ok && held.value.kind === "fund" ? held.value.id : null;
}

/** Sets a fund's type, citing the passage that states it or none for the member's own word. */
// canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
export async function setFundTypeRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly fund: EntityId; readonly type: FundType },
  "arguments_malformed" | "not_a_member" | "entity_unknown" | "vocabulary_unknown" | CitationRefused
> {
  const args = parseSetFundType(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const fund = fundOf(state, ctx, args.value.fund);
  if (fund === null) return refuse("entity_unknown");
  if (!oneOf(FUND_TYPES, args.value.type)) return refuse("vocabulary_unknown", tells(field("fund_type")));
  const type = args.value.type;
  const stated = args.value.basis === null ? null : passage(args.value.basis);
  if (args.value.basis !== null && stated === null) return refuse("arguments_malformed");
  const cited = stated === null ? null : await citePassage(state, ctx, stated);
  if (cited !== null && !cited.ok) return cited;
  if (cited !== null && !cited.value.isOfNow()) return setFundTypeRun(state, ctx, given);
  const cites = cited === null ? null : cited.value.passage;
  const basis = cites === null ? { memberWord: true } : { passage: cites };
  const done = inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, cites === null ? [] : [cites.document]);
    if (!used.ok) return used;
    runIn(
      tx,
      sql`INSERT INTO ${FUND_TYPE} (fund, type, basis, author, made_at) VALUES (${fund}, ${type}, ${JSON.stringify(basis)}, ${ctx.caller}, ${state.readAt(cites?.document ?? null)})`,
    );
    return accept(true);
  });
  return done.ok ? accept({ fund, type }) : done;
}

/** A fund's type now, with who set it, when and on what basis: the passage only to who may see its document, and while it
 *  stands there. */
export async function fundTypeOfRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<FundTypeRead, "arguments_malformed" | "entity_unknown" | "fund_type_absent"> {
  const args = parseFundTypeOf(given);
  if (!args.ok) return args;
  const fund = fundOf(state, ctx, args.value.fund);
  if (fund === null) return refuse("entity_unknown");
  const [row] = state.rows(sql`SELECT * FROM ${FUND_TYPE} WHERE fund = ${fund} ORDER BY seq DESC LIMIT 1`);
  if (row === undefined) return refuse("fund_type_absent");
  const held = json<NonNullable<FundTypeRead["basis"]>>(row.basis);
  const at = text(row.made_at) as Instant;
  const isShown = ({ document }: { readonly document: string }) =>
    state.sees(ctx, document) && state.standing()(document, at);
  const basis: FundTypeRead["basis"] =
    "memberWord" in held ? { memberWord: true } : isShown(held.passage) ? held : null;
  return accept({
    fund,
    type: text(row.type) as FundType,
    by: text(row.author) as Actor,
    at,
    basis,
    removed:
      basis === null && "passage" in held
        ? basisRemoved(state, ctx, fund, { document: held.passage.document, at })
        : [],
  });
}
