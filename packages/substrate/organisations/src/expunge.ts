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
import { isTie, lineRow, lineView } from "./lines.ts";
import { accept, refuse } from "./outcome.ts";
import { factView } from "./people.ts";
import { isObject, keysAre, text } from "./shapes.ts";
import type { OrgState } from "./state.ts";
import {
  IDENTITY_CLAIM,
  LINE,
  LINE_WITHDRAWAL,
  PERSON_FACT,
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
  | "hold_in_place"
  | "hold_unknown";

/** One table's rows under the key, removed through the store, where any is held. */
type Removal = { readonly table: TableDeclaration; readonly key: Row; readonly held: boolean };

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
    removals = [
      { ...has(LINE, sql`SELECT 1 AS h FROM ${LINE} WHERE id = ${line}`), key: { id: line } },
      { ...has(LINE_WITHDRAWAL, sql`SELECT 1 AS h FROM ${LINE_WITHDRAWAL} WHERE line = ${line}`), key: { line } },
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
    const documents = row === undefined ? [] : (JSON.parse(text(row.documents)) as string[]);
    if (row === undefined || !documents.every((document) => state.sees(ctx, document))) return refuse("claim_unknown");
    removals = [{ table: IDENTITY_CLAIM, key: { id: text(row.id) }, held: true }];
  } else if (keysAre(item, ["fact"])) {
    const [row] = state.rows(sql`SELECT * FROM ${PERSON_FACT} WHERE id = ${String(item.fact)}`);
    if (row === undefined || factView(state, ctx, row) === null) return refuse("fact_unknown");
    removals = [{ table: PERSON_FACT, key: { id: text(row.id) }, held: true }];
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
    return accept({ expunged: true as const });
  });
}
