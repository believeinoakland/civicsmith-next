// Money as the one exploration walks it: each standing fact naming an entity or fund at both ends is a flow from payer to
// payee, holding over the fact's accounting period, graded by its reading with the parties' grades as its ends. Following
// a flow is a preset of traverse's walk; money holds no walk of its own.
import type { DateTime } from "@civicsmith/found-civil-time";
import type {
  Grade,
  NeighboursAsk,
  NeighboursCursor,
  NeighboursPage,
  Relationship,
  RelationshipId,
  RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { entityOf } from "@civicsmith/substrate-entities";
import { type Walked, walk } from "@civicsmith/substrate-traverse";
import type { AccountingPeriod } from "../contract.ts";
import { PACKAGE_NAME, parseFollowFlow } from "./declare.ts";
import { factSeen, factsNamingParty, partiesGrade, readingGrade, withdrawnOf } from "./facts.ts";
import { accept, refuse } from "./outcome.ts";
import { heldAt, rowNow } from "./period.ts";
import { factsRemoved } from "./removed.ts";
import { json, text } from "./shapes.ts";
import type { MoneyState } from "./state.ts";
import { FACT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The flow kind's hub bound: the exploration's fan-out, so an entity paid by more facts is named a hub. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const HUB_BOUND = 1000;

/** A fact's flow, as of a moment (or any), or `null` where its period begins only after the moment (`heldAt`). A fact
 *  whose period is undetermined holds over no stated span, and at any moment asked its flow is undetermined, never
 *  placed by a guess. */
// canon:8ghvb1 — Undetermined is a first-class answer
function flowOf(
  state: MoneyState,
  ctx: CallContext,
  kind: RelationshipKindName,
  row: Row,
  at: Instant | null,
): Relationship | null {
  const period = json<AccountingPeriod>(rowNow(state, ctx, row).period).period as DateTime | null;
  const held = heldAt(period, at);
  if (held === null) return null;
  const reading = readingGrade(state, row);
  const grade: Grade = { scale: "connection", letter: reading.scale === "capture" ? reading.letter : null };
  const ends = partiesGrade(state, ctx, row);
  const document = row.sight_document === null ? [] : [text(row.sight_document) as Id<string>];
  return {
    id: text(row.id) as RelationshipId,
    from: String(row.payer_entity ?? row.payer_fund) as Id<string>,
    to: String(row.payee_entity ?? row.payee_fund) as Id<string>,
    kind,
    owner: PACKAGE_NAME,
    valid: held.valid,
    grounds: { basis: { cites: document }, grade, ...(ends === null ? {} : { ends }) },
    undeterminedAt: held.undetermined,
  };
}

/** Money's read for traversal: one page of the node's flows, payer to payee, standing and seen by the call, holding or
 *  undetermined at the moment asked, by fact id; or, past the hub bound, the size of the node's set. */
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
export function neighboursOf(
  state: MoneyState,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const kind = state.flowKind();
  if (ask.kinds !== null && !ask.kinds.includes(kind)) return accept({ items: [], next: null, hub: null });
  const node = ask.node as string;
  const stands = state.standing();
  const rows = state
    .rows(
      sql`SELECT * FROM ${FACT} WHERE (payer_entity = ${node} OR (payer_entity IS NULL AND payer_fund = ${node}) OR payee_entity = ${node} OR (payee_entity IS NULL AND payee_fund = ${node})) AND COALESCE(payer_entity, payer_fund) IS NOT NULL AND COALESCE(payee_entity, payee_fund) IS NOT NULL ORDER BY id`,
    )
    .filter((row) => withdrawnOf(state, text(row.id)) === null && factSeen(state, ctx, row, stands));
  const items = rows.flatMap((row) => flowOf(state, ctx, kind, row, ask.at) ?? []);
  if (items.length > HUB_BOUND) return accept({ items: [], next: null, hub: { setSize: items.length } });
  const after = ask.after as string | null;
  const listed = items.filter((item) => after === null || (item.id as string) > after);
  const page = listed.slice(0, ask.limit);
  const last = page.at(-1);
  return accept({
    items: page,
    next: listed.length > ask.limit && last !== undefined ? (last.id as string as NeighboursCursor) : null,
    hub: null,
  });
}

/** What the call is told went of a node's flows: the facts that named it as a party. */
// canon:tnxf4b — The removal of cited material is never silent
export const flowsRemoved = (state: MoneyState, ctx: CallContext, node: string): readonly RemovedNote[] =>
  bundlesGaveWay(state.record, ctx).size === 0 ? [] : factsRemoved(state, ctx, node, factsNamingParty(state, node));

/** Follows flows from an entity, as of a moment: traverse's walk over the flow kind alone. */
// canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
export async function followFlowRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Walked, "arguments_malformed" | "entity_unknown" | "depth_over" | "kind_unregistered"> {
  const args = parseFollowFlow(given);
  if (!args.ok) return args;
  const at = parseInstant(args.value.at);
  if (!at.ok) return refuse("arguments_malformed");
  const from = entityOf(state.entities, ctx, args.value.from);
  const to = args.value.to === null ? null : entityOf(state.entities, ctx, args.value.to);
  if (!from.ok || (to !== null && !to.ok)) return refuse("entity_unknown");
  const answer = walk(state.traverse, ctx, {
    from: from.value.id,
    to: to === null ? null : to.ok ? to.value.id : null,
    kinds: [state.flowKind()],
    at: at.value,
    depth: args.value.depth,
  });
  if (answer.ok) return accept(answer.value);
  if (answer.code === "depth_over" || answer.code === "kind_unregistered" || answer.code === "arguments_malformed")
    return refuse(answer.code);
  throw new TypeError(`money: a walk over the flow kind alone was refused (${answer.code})`);
}
