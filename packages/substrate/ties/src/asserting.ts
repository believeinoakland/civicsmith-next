// A member's connections, their withdrawal, and the reads of a node's connections: every connection of an entity or a
// document, and a document's connections asserted apart from derivation.
import { gradeRank, type RelationshipId } from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, transact } from "@civicsmith/kernel-store";
import {
  type DocumentId,
  type EntityId,
  type Page,
  type PositionMalformed,
  type Removed,
  referencesIn,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  Connection,
  ConnectionKind,
  ConnectionSelf,
  ConnectionUnknown,
  DocumentNotInUse,
  EndUnknown,
  HypothesesUnreadable,
  HypothesisCited,
  NotAMember,
  NotTheAuthor,
  TextMalformed,
} from "../contract.ts";
import { notInUse } from "./citing.ts";
import { connectionOf, heldWith, linksWith, standingConnection, testimony, writeConnection } from "./connections.ts";
import type { AssertArgs, AssertedArgs, ConnectionsOfArgs, WithdrawArgs } from "./declare.ts";
import { derivationCut } from "./derive.ts";
import { isGivenAll, referencesKept, toldTo } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";
import { connectionsRemoved } from "./removed.ts";
import { memberReason } from "./shapes.ts";
import { isMember, runIn, type TiesState } from "./state.ts";
import { CONNECTION } from "./tables.ts";
import { textTold } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most connections one page of `connectionsOf` holds. */
const CONNECTIONS_MAX = 5000;
/** The most connections each list of `asserted` holds, as `themes` and `readTheme` bound theirs, so one answer of
 *  three lists stays within a Worker's memory. */
const ASSERTED_MAX = 2000;

/** Records a member's connection at D, with its author and stated basis, apart from every derived connection. The
 *  same member asserting the same ends and nature again writes nothing and answers the connection held. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
// canon:rqwfmm — What grade D lacks is a captured document, not a basis
// canon:a76azx — Grade is not credibility
// canon:4r3bz2 — A connection's grade is the one the record earns from how it was established
// canon:5gcabv — A temporal connection is strictly directional
export async function assertRun(
  state: TiesState,
  ctx: CallContext,
  args: AssertArgs,
): Answer<
  Connection,
  | ArgumentsMalformed
  | NotAMember
  | EndUnknown
  | DocumentNotInUse
  | ConnectionSelf
  | TextMalformed
  | HypothesisCited
  | HypothesesUnreadable
> {
  if (args.nature !== "referential" && args.nature !== "temporal") return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const test = state.hypothesis;
  if (test === null) return refuse("hypotheses_unreadable");
  const memo = new Map<string, boolean>();
  const unseen = [args.from, args.to].filter((end) => !state.sees(ctx, end, memo));
  if (unseen.length > 0) return refuse("end_unknown");
  if (args.from === args.to) return refuse("connection_self");
  const outOfUse = notInUse(state, ctx, [args.from, args.to]);
  if (outOfUse !== null) return outOfUse;
  // The basis is the reason of the act.
  const basis = memberReason(args.basis);
  if (basis === null) return refuse("text_malformed", textTold("basis", args.basis));
  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  const hypotheses = [args.from, args.to].filter((end) => test(end as Id<string>)) as Id<string>[];
  if (hypotheses.length > 0) return refuse("hypothesis_cited", { items: hypotheses });
  const kind: ConnectionKind = args.nature === "temporal" ? "asserted_temporal" : "asserted_referential";
  const pairKey = `${args.from}>${args.to}`;
  return transact(state.store, state.attribution(ctx), (tx) => {
    const [held] = runIn(
      tx,
      sql`SELECT * FROM ${CONNECTION} WHERE kind = ${kind} AND pair_key = ${pairKey} AND author = ${ctx.caller} AND withdrawn_at IS NULL`,
    );
    if (held !== undefined) return accept(connectionOf(state, ctx, held));
    const at = state.now();
    const id = writeConnection(state, tx, {
      kind,
      from: args.from,
      to: args.to,
      assertedBy: { by: "member", member: ctx.caller },
      grade: testimony(ctx.caller),
      basis,
      pairKey,
      recordedBy: ctx.caller,
      at,
    });
    const [row] = runIn(tx, sql`SELECT * FROM ${CONNECTION} WHERE id = ${id}`);
    if (row === undefined) throw new TypeError("ties: a connection written was not read back");
    return accept(connectionOf(state, ctx, row));
  });
}

/** Withdraws a standing connection of one of the kinds given, as the act of the member who asserted or attached it,
 *  the withdrawal kept beside it. Another member's connection stands on their word until they withdraw it; an
 *  administrator's powers do not include withdrawing it. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
// canon:xx89t3 — Every authored act is attributed
// canon:e59nnh — Only the member who made a connection, attached a source or placed material in a theme withdraws it
export async function withdrawRun(
  state: TiesState,
  ctx: CallContext,
  args: WithdrawArgs,
  kinds: readonly ConnectionKind[],
): Answer<
  { readonly connection: RelationshipId },
  ArgumentsMalformed | NotAMember | ConnectionUnknown | NotTheAuthor | TextMalformed
> {
  if (!isMember(ctx)) return refuse("not_a_member");
  const held = standingConnection(state, ctx, args.connection, kinds);
  if (held === null) return refuse("connection_unknown");
  const author = held.assertedBy.by === "member" ? held.assertedBy.member : null;
  if (author !== ctx.caller) return refuse("not_the_author");
  const reason = memberReason(args.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.reason));
  return transact(state.store, state.attribution(ctx), (tx) => {
    runIn(
      tx,
      sql`UPDATE ${CONNECTION} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${state.now()}, withdrawn_reason = ${reason} WHERE id = ${held.id} AND withdrawn_at IS NULL`,
    );
    return accept({ connection: held.id });
  });
}

const byStrength = (a: Connection, b: Connection): number =>
  gradeRank(b.grade) - gradeRank(a.grade) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

const positionOf = (connection: Connection): string => `${gradeRank(connection.grade)}:${connection.id}`;

/** A page of the node's connections as the call is told them, strongest first and then by id: those held with it at an
 *  end or through it, and a document's links. That one may be left out is said to every call that anything may be kept
 *  from, or it would tell that a kept text names the entity. Every page says whether the list is truncated: whether the derivation through the entity asked,
 *  one a connection runs through or one the document resolves to was, as the call's sight reaches it, cut or is
 *  incomplete. */
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function connectionsOfRun(
  state: TiesState,
  ctx: CallContext,
  args: ConnectionsOfArgs,
): Answer<
  Page<Connection> & Removed & { readonly truncated: boolean; readonly membersOnly?: true },
  ArgumentsMalformed | EndUnknown | PositionMalformed
> {
  if (!Number.isInteger(args.limit) || args.limit < 1 || args.limit > CONNECTIONS_MAX)
    return refuse("arguments_malformed");
  const after = args.after === null ? null : /^([0-4]):(.+)$/.exec(args.after);
  if (after === undefined || (args.after !== null && after === null)) return refuse("position_malformed");
  const memo = new Map<string, boolean>();
  if (!state.sees(ctx, args.of, memo)) return refuse("end_unknown");
  const told = toldTo(state, ctx);
  const all = [
    ...heldWith(state, ctx, args.of, null, memo).flatMap((one) => told(one) ?? []),
    ...linksWith(state, ctx, args.of, memo),
  ].sort(byStrength);
  const rest =
    after === null
      ? all
      : all.filter((connection) => {
          const rank = gradeRank(connection.grade);
          const afterRank = Number(after[1]);
          return rank < afterRank || (rank === afterRank && connection.id > (after[2] ?? ""));
        });
  const items = rest.slice(0, args.limit);
  const last = items[items.length - 1];
  // A document left out of every pair through an entity has no connection to show for it, so its resolutions are asked.
  // canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
  const isKept = referencesKept(state, ctx)(args.of as DocumentId);
  const through = new Set([
    args.of as EntityId,
    ...all.flatMap((one) => (one.kind === "mentioned_together" && one.through !== null ? [one.through] : [])),
    ...referencesIn(state.entities, ctx, args.of as DocumentId).flatMap((one) =>
      "entity" in one && isKept?.(one) !== true ? [one.entity] : [],
    ),
  ]);
  const truncated = [...through].some((entity) => derivationCut(state, ctx, entity));
  return accept({
    items,
    next: rest.length > args.limit && last !== undefined ? positionOf(last) : null,
    truncated,
    ...(isGivenAll(ctx) ? {} : { membersOnly: true as const }),
    removed: args.after === null ? connectionsRemoved(state, ctx, args.of) : [],
  });
}

/** A document's connections asserted apart from derivation, in three lists each at most the limit: by members, by the
 *  source's own links, and by containment. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export async function assertedRun(
  state: TiesState,
  ctx: CallContext,
  args: AssertedArgs,
): Answer<
  {
    readonly member: readonly Connection[];
    readonly source: readonly Connection[];
    readonly containment: readonly Connection[];
  },
  ArgumentsMalformed | EndUnknown
> {
  if (!Number.isInteger(args.limit) || args.limit < 1 || args.limit > ASSERTED_MAX)
    return refuse("arguments_malformed");
  const memo = new Map<string, boolean>();
  if (!state.sees(ctx, args.document, memo)) return refuse("end_unknown");
  const held = heldWith(state, ctx, args.document, ["asserted_referential", "asserted_temporal", "file_member"], memo);
  return accept({
    member: held.filter((c) => c.kind !== "file_member").slice(0, args.limit),
    source: linksWith(state, ctx, args.document, memo).slice(0, args.limit),
    containment: held.filter((c) => c.kind === "file_member").slice(0, args.limit),
  });
}
