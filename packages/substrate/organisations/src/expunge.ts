// Expunging: a named member's act, in their own session, on one of the four grounds, through `kernel/store`, leaving a
// tombstone and never the content. Expunging a member's declared tie expunges its disclosures and what the machine
// noticed of it in the same act.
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
import { claimSeen } from "./identity.ts";
import { isTie, lineRow, lineView, moveLinesMark } from "./lines.ts";
import { accept, refuse } from "./outcome.ts";
import { factRow, factView } from "./people.ts";
import { isObject, keysAre, text } from "./shapes.ts";
import type { OrgState } from "./state.ts";
import {
  IDENTITY_CLAIM,
  LINE,
  LINE_WITHDRAWAL,
  MEMBER_TIE,
  MEMBER_TIE_WITHDRAWAL,
  SOURCE_LINK,
  SOURCE_LINK_REPLACED,
  TIE_DISCLOSURE,
  TIE_NOTICED,
} from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

type Code =
  | "arguments_malformed"
  | "not_a_member"
  | "line_unknown"
  | "claim_unknown"
  | "fact_unknown"
  | "source_unknown"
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

/** Expunges a line, an identity claim, a person fact or a source link the caller may see, on the ground named. No row
 *  here belongs to one bundle, so the hold asked is any over the whole store. */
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
  let removals: readonly Removal[];
  if (keysAre(item, ["line"])) {
    const row = lineRow(state, item.line);
    if (row === null || lineView(state, ctx, row, "ties") === null) return refuse("line_unknown");
    const line = text(row.id);
    const withdrawals = isTie(row) ? MEMBER_TIE_WITHDRAWAL : LINE_WITHDRAWAL;
    removals = [
      { table: isTie(row) ? MEMBER_TIE : LINE, key: { id: line }, held: true },
      { ...has(withdrawals, sql`SELECT 1 AS h FROM ${withdrawals} WHERE line = ${line}`), key: { line } },
      ...(isTie(row)
        ? [
            {
              ...has(TIE_DISCLOSURE, sql`SELECT 1 AS h FROM ${TIE_DISCLOSURE} WHERE tie = ${line}`),
              key: { tie: line },
            },
            { ...has(TIE_NOTICED, sql`SELECT 1 AS h FROM ${TIE_NOTICED} WHERE tie = ${line}`), key: { tie: line } },
          ]
        : []),
    ];
  } else if (keysAre(item, ["claim"])) {
    const [row] = state.rows(sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE id = ${String(item.claim)}`);
    if (row === undefined || !claimSeen(state, ctx, row)) return refuse("claim_unknown");
    removals = [{ table: IDENTITY_CLAIM, key: { id: text(row.id) }, held: true }];
  } else if (keysAre(item, ["fact"])) {
    const held = factRow(state, item.fact);
    if (held === null || factView(state, ctx, held.row) === null) return refuse("fact_unknown");
    removals = [{ table: held.table, key: { id: text(held.row.id) }, held: true }];
  } else if (keysAre(item, ["source", "person"])) {
    const source = String(item.source);
    const person = String(item.person);
    const [row] = state.rows(sql`SELECT sight FROM ${SOURCE_LINK} WHERE source = ${source} AND person = ${person}`);
    if (row === undefined || !(JSON.parse(text(row.sight)) as string[]).includes(ctx.caller))
      return refuse("source_unknown");
    removals = [
      { table: SOURCE_LINK, key: { source, person }, held: true },
      {
        ...has(
          SOURCE_LINK_REPLACED,
          sql`SELECT 1 AS h FROM ${SOURCE_LINK_REPLACED} WHERE source = ${source} AND person = ${person}`,
        ),
        key: { source, person },
      },
    ];
  } else return refuse("arguments_malformed");
  // A demand that is not named whole is the store's to refuse, as every ground is.
  const { ground: named, demandKind: kind, demand } = ground as { readonly [part: string]: unknown };
  if (named === "lawful_demand" && isSaid(kind) && isSaid(demand) && !demandListed(state, kind))
    return refuse("demand_kind_unlisted");
  return inTransaction(state, ctx, (tx: Transaction) => {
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
    if (removals.some(({ table }) => table === LINE)) moveLinesMark(tx);
    return accept({ expunged: true as const });
  });
}
