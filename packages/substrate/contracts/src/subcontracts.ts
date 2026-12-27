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
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type Row, sql, transact } from "@civicsmith/kernel-store";
import type { CitedPassage, DocumentId, EntityId } from "@civicsmith/substrate-entities";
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
import { citing, documentsInUse } from "./citations.ts";
import { PACKAGE_NAME, PRODUCED_BY, parseJoin, parseWithdraw } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { passage } from "./passages.ts";
import { type ContractsState, runIn, text } from "./state.ts";
import { SUBCONTRACT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most characters a reason holds. */
const REASON_MAX = 2000;

/** A member's own reason, trimmed, or `null` where it is blank, longer than its limit or begins with a web address:
 *  whatever keeps a reason here keeps it where nothing can cut it later. Every reason a member gives is read by this. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: string): string | null {
  const reason = value.trim();
  return reason.length === 0 || reason.length > REASON_MAX || beginsWithAddress(reason) ? null : reason;
}

/** The hub bound of `subcontract_of`. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export const HUB_BOUND = 1000;

/** A join holds over no period of its own: at any moment asked it is undetermined, never "always". */
const UNDATED: Validity = { valid: { from: null, to: null } };

/** A standing join as the call sees it: its place in the order joined, its two ends and the document stating it. */
type Join = {
  readonly seq: number;
  readonly subcontract: string;
  readonly contract: string;
  readonly document: DocumentId;
};

/** When a join was made; one that doesn't say was made before any document's file could give way. */
export const joinMade = (row: Row): Instant => text(row.made_at ?? "1970-01-01T00:00:00.000Z") as Instant;

/** Of the rows given, the joins whose stating document the call may see, each read in the file that document has now. A
 *  join stated only by a document it may not see is as one not made: to the walk, to an act, and in what is counted. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:m3nb22 — A count is a disclosure
function* joinsSeen(state: ContractsState, ctx: CallContext, rows: Iterable<Row>): Iterable<Join> {
  const memo = new Map<string, boolean>();
  for (const row of rows) {
    const cites = JSON.parse(text(row.cites)) as CitedPassage;
    const { document } = cites;
    const seen = memo.get(document) ?? state.sees(ctx, document);
    memo.set(document, seen);
    if (seen && state.stands(cites, joinMade(row)))
      yield { seq: Number(row.seq), subcontract: text(row.subcontract), contract: text(row.contract), document };
  }
}

/** The standing joins of the two that the call sees, read through the transaction: one, but where another was made by a
 *  member who could not see the first. */
const standing = (
  state: ContractsState,
  ctx: CallContext,
  tx: Parameters<typeof runIn>[0],
  subcontract: EntityId,
  contract: EntityId,
): readonly Join[] => [
  ...joinsSeen(
    state,
    ctx,
    runIn(
      tx,
      sql`SELECT * FROM ${SUBCONTRACT} WHERE subcontract = ${subcontract} AND contract = ${contract} AND withdrawn_by IS NULL ORDER BY seq`,
    ),
  ),
];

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
  type Joined = { readonly subcontract: EntityId; readonly contract: EntityId };
  return citing<Joined, SubcontractHeld | CitationRefused>(state, ctx, [stated], (cited) => {
    if (!cited.ok) return cited;
    const [cites = stated] = cited.value;
    return transact<Joined, SubcontractHeld | CitationRefused>(
      state.store,
      { producedBy: PRODUCED_BY, actor: ctx.caller },
      (tx) => {
        if (standing(state, ctx, tx, subcontract, contract).length > 0) return refuse("subcontract_held");
        const used = documentsInUse(state.record, ctx, [cites.document]);
        if (!used.ok) return used;
        runIn(
          tx,
          sql`INSERT INTO ${SUBCONTRACT} (subcontract, contract, cites, author, made_at) VALUES (${subcontract}, ${contract}, ${JSON.stringify(cites)}, ${ctx.caller}, ${state.readAt(cites.document)})`,
        );
        return accept({ subcontract, contract });
      },
    );
  });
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
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const held = standing(state, ctx, tx, subcontract, contract);
    if (held.length === 0) return refuse("subcontract_absent");
    for (const { seq } of held)
      runIn(
        tx,
        sql`UPDATE ${SUBCONTRACT} SET withdrawn_by = ${ctx.caller}, withdrawn_reason = ${reason} WHERE seq = ${seq}`,
      );
    return accept({ subcontract });
  });
}

/** The walk's refusal of a position this read did not make, declared in contracts' contract. */
const POSITION_MALFORMED: PositionMalformed = "position_malformed";

/** A join's id as a hop: its two ends, never its place among the joins, which would tell how many were made. */
const hopId = (join: Join): RelationshipId => `subcontract_of:${join.subcontract}:${join.contract}` as RelationshipId;

/** The read for traversal: the standing joins the call sees with the node at one end, each pair once, in the order
 *  joined, from the subcontract to its contract; graded B on the connection scale as an explicit textual reference in a
 *  captured document, their basis the document stating them, and undated. A position is the last hop's id. */
// canon:fdx1z9 — An explicit link or an explicit textual reference is not a hunch, but an earned connection of grade A or B
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function neighboursOf(
  state: ContractsState,
  kind: RelationshipKindName,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  state.serve();
  if (ask.kinds !== null && !ask.kinds.includes(kind)) return accept({ items: [], next: null, hub: null });
  const { node } = ask;
  const rows = state.rows(
    sql`SELECT * FROM ${SUBCONTRACT} WHERE (subcontract = ${node} OR contract = ${node}) AND withdrawn_by IS NULL ORDER BY seq`,
  );
  const joins = new Map<RelationshipId, Join>();
  for (const join of joinsSeen(state, ctx, rows)) if (!joins.has(hopId(join))) joins.set(hopId(join), join);
  const ids = [...joins.keys()];
  const after = ask.after === null ? -1 : ids.indexOf(ask.after as string as RelationshipId);
  if (ask.after !== null && after === -1) return refuse(POSITION_MALFORMED as ForeignCode);
  if (joins.size > HUB_BOUND) return accept({ items: [], next: null, hub: { setSize: joins.size } });
  const page = [...joins].slice(after + 1, after + 1 + ask.limit);
  const items = page.map(
    ([id, join]): Relationship => ({
      id,
      from: join.subcontract as Id<string>,
      to: join.contract as Id<string>,
      kind,
      owner: PACKAGE_NAME,
      valid: UNDATED,
      grounds: { basis: { cites: [join.document] }, grade: { scale: "connection", letter: "B" } },
      undeterminedAt: ask.at !== null,
    }),
  );
  const last = items.at(-1);
  return accept({
    items,
    next: joins.size > after + 1 + ask.limit && last !== undefined ? (last.id as string as NeighboursCursor) : null,
    hub: null,
  });
}
