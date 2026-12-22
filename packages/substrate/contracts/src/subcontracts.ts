// Subcontracts: the join of a subcontract to the contract it falls under, by `subcontract_of`, a relationship from
// contract to contract, its withdrawal, and its presentation to the one exploration.
import type { Validity } from "@civicsmith/found-civil-time";
import type {
  NeighboursAsk,
  NeighboursCursor,
  NeighboursPage,
  Relationship,
  RelationshipId,
  RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, transact } from "@civicsmith/kernel-store";
import type { CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  CitationRefused,
  NotAContract,
  PositionMalformed,
  SubcontractAbsent,
  SubcontractHeld,
  SubcontractSelf,
  TextMalformed,
} from "../contract.ts";
import { contractOf } from "./acts.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import { PACKAGE_NAME, PRODUCED_BY, parseJoin, parseWithdraw } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { passage } from "./passages.ts";
import { type ContractsState, runIn, text } from "./state.ts";
import { SUBCONTRACT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most characters a reason holds. */
const REASON_MAX = 2000;

/** The hub bound of `subcontract_of`. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export const HUB_BOUND = 1000;

/** A join holds over no period of its own: at any moment asked it is undetermined, never "always". */
const UNDATED: Validity = { valid: { from: null, to: null } };

/** The standing join of the two, read through the transaction. */
function standing(
  tx: Parameters<typeof runIn>[0],
  subcontract: EntityId,
  contract: EntityId,
): { readonly seq: number } | null {
  const [row] = runIn(
    tx,
    sql`SELECT seq FROM ${SUBCONTRACT} WHERE subcontract = ${subcontract} AND contract = ${contract} AND withdrawn_by IS NULL`,
  );
  return row === undefined ? null : { seq: Number(row.seq) };
}

/** Joins a subcontract to its contract, citing the passage of a document the call may see that states it. Neither
 *  needs a record of its own. */
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export async function joinSubcontractRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly subcontract: EntityId; readonly contract: EntityId },
  ArgumentsMalformed | NotAContract | CitationRefused | SubcontractSelf | SubcontractHeld
> {
  const args = parseJoin(given);
  if (!args.ok) return args;
  const stated = passage(args.value.cites);
  if (stated === null) return refuse("arguments_malformed");
  const subcontract = contractOf(state, ctx, args.value.subcontract);
  const contract = contractOf(state, ctx, args.value.contract);
  if (subcontract === null || contract === null) return refuse("not_a_contract");
  if (subcontract === contract) return refuse("subcontract_self");
  const cited = await citePassage(state.record, ctx, stated);
  if (!cited.ok) return cited;
  const cites = cited.value;
  type Joined = { readonly subcontract: EntityId; readonly contract: EntityId };
  return transact<Joined, SubcontractHeld | CitationRefused>(
    state.store,
    { producedBy: PRODUCED_BY, actor: ctx.caller },
    (tx) => {
      if (standing(tx, subcontract, contract) !== null) return refuse("subcontract_held");
      const used = documentsInUse(state.record, ctx, [cites.document]);
      if (!used.ok) return used;
      runIn(
        tx,
        sql`INSERT INTO ${SUBCONTRACT} (subcontract, contract, cites, author) VALUES (${subcontract}, ${contract}, ${JSON.stringify(cites)}, ${ctx.caller})`,
      );
      return accept({ subcontract, contract });
    },
  );
}

/** Withdraws a standing join, keeping it with who withdrew it and why. */
export async function withdrawSubcontractRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly subcontract: EntityId }, ArgumentsMalformed | NotAContract | SubcontractAbsent | TextMalformed> {
  const args = parseWithdraw(given);
  if (!args.ok) return args;
  const subcontract = contractOf(state, ctx, args.value.subcontract);
  const contract = contractOf(state, ctx, args.value.contract);
  if (subcontract === null || contract === null) return refuse("not_a_contract");
  const reason = args.value.reason.trim();
  if (reason.length === 0 || reason.length > REASON_MAX) return refuse("text_malformed");
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const held = standing(tx, subcontract, contract);
    if (held === null) return refuse("subcontract_absent");
    runIn(
      tx,
      sql`UPDATE ${SUBCONTRACT} SET withdrawn_by = ${ctx.caller}, withdrawn_reason = ${reason} WHERE seq = ${held.seq}`,
    );
    return accept({ subcontract });
  });
}

/** The walk's refusal of a position this read did not make, declared in contracts' contract. */
const POSITION_MALFORMED: PositionMalformed = "position_malformed";

/** The read for traversal: the standing joins with the node at one end, from the subcontract to its contract, graded
 *  B on the connection scale as an explicit textual reference in a captured document, their basis the document cited
 *  where the call may see it, and undated. */
// canon:fdx1z9 — An explicit link or an explicit textual reference is not a hunch, but an earned connection of grade A or B
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function neighboursOf(
  state: ContractsState,
  kind: RelationshipKindName,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  state.serve();
  if (ask.kinds !== null && !ask.kinds.includes(kind)) return accept({ items: [], next: null, hub: null });
  const after = ask.after === null ? 0 : Number(ask.after);
  if (!Number.isSafeInteger(after) || after < 0) return refuse(POSITION_MALFORMED as ForeignCode);
  const node = ask.node;
  const [count] = state.rows(
    sql`SELECT count(*) AS n FROM ${SUBCONTRACT} WHERE (subcontract = ${node} OR contract = ${node}) AND withdrawn_by IS NULL`,
  );
  const size = Number(count?.n ?? 0);
  if (size > HUB_BOUND) return accept({ items: [], next: null, hub: { setSize: size } });
  const rows = state.rows(
    sql`SELECT seq, subcontract, contract, cites FROM ${SUBCONTRACT} WHERE (subcontract = ${node} OR contract = ${node}) AND withdrawn_by IS NULL AND seq > ${after} ORDER BY seq LIMIT ${ask.limit + 1}`,
  );
  const page = rows.slice(0, ask.limit);
  const items = page.map((row): Relationship => {
    const cited = JSON.parse(text(row.cites)) as CitedPassage;
    return {
      id: `subcontract_of:${text(row.seq)}` as RelationshipId,
      from: text(row.subcontract) as Id<string>,
      to: text(row.contract) as Id<string>,
      kind,
      owner: PACKAGE_NAME,
      valid: UNDATED,
      grounds: {
        basis: { cites: state.sees(ctx, cited.document) ? [cited.document] : [] },
        grade: { scale: "connection", letter: "B" },
      },
      undeterminedAt: ask.at !== null,
    };
  });
  const last = page.at(-1);
  return accept({
    items,
    next: rows.length > ask.limit && last !== undefined ? (text(last.seq) as NeighboursCursor) : null,
    hub: null,
  });
}
