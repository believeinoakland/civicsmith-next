// The acts on facts: a member records a fact, withdraws one, attests another member's typed figure; and the machine
// writes facts from a table a member bound, at a member's request, for the rows whose payer and payee resolve.
import { localDay } from "@civicsmith/found-civil-time";
import type { Instant, Outcome, Refused } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { append, parseActor, type Row, sql } from "@civicsmith/kernel-store";
import { type EntityId, entityByIdentifier } from "@civicsmith/substrate-entities";
import type {
  AdoptedBinding,
  BoundRow,
  MoneyFactId,
  MoneyGrade,
  RowRefusal,
  RowWritten,
  Withdrawal,
} from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { documentsInUse } from "./citations.ts";
import { parseFactArgs, parseRecordFact, parseWithdrawFact, parseWriteFromTable } from "./declare.ts";
import { factRow, factSight, gradeOf, seenRow, withdrawnOf } from "./facts.ts";
import { nextPosition } from "./feed.ts";
import { foundInText } from "./in-text.ts";
import {
  holdFact,
  hypothesisFence,
  type InRow,
  refused as isRefused,
  type JudgeCode,
  type Judged,
  judgeFact,
  type Matched,
  readFigure,
} from "./judge.ts";
import { accept, must, refuse } from "./outcome.ts";
import { spanOf } from "./period.ts";
import { idText, isObject, keysAre, LIST_MAX, memberReason, text } from "./shapes.ts";
import { standingInRow } from "./standing.ts";
import { type MoneyState, runIn } from "./state.ts";
import { ATTESTATION, FACT, WITHDRAWAL } from "./tables.ts";
import { textTold } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The actor every fact written from a table is attributed to: the machine, never the member who asked. */
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
const MACHINE = must(parseActor("machine:substrate-money"), "the machine's actor");

/** Records a fact as the member's act; its grade is earned from its source and method, never given. */
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
// canon:gcc1fk — Each money fact cites exactly one source
// canon:ttn97y — Money a person gave or received is a money fact with that person as payer or payee
export async function recordFactRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly fact: MoneyFactId }, JudgeCode | "not_a_member"> {
  const args = parseRecordFact(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const judged = await judgeFact(state, ctx, args.value);
  if (!judged.ok) return judged;
  const matched = await matchedSides(state, ctx, judged.value);
  const inText = await foundInText(state, ctx, judged.value);
  if (!judged.value.isOfNow()) return recordFactRun(state, ctx, given);
  const held = inTransaction(state, ctx, (tx) =>
    holdFact(state, ctx, tx, judged.value, ctx.caller, false, null, matched, inText),
  );
  return held.ok ? accept({ fact: held.value }) : held;
}

/** Which sides state an identifier that entities resolves, in the identifier's space and on the period's first day (or
 *  now, where the period is undetermined or open at its start), to the entity the side names: compared as entities reads identifiers, whatever form the source wrote. */
// canon:gt5tke — A vendor is matched by an identifier at both ends, or by a member's attribution at the lowest grade, never by name alone
export async function matchedSides(state: MoneyState, ctx: CallContext, fact: Judged): Promise<Matched> {
  const zone = fact.period.period.period?.zone ?? state.zone();
  const instant = fact.period.start ?? state.now();
  const at = zone === null ? instant : dayAt(instant, zone);
  const side = async (party: Judged["payer"]): Promise<boolean> => {
    if (!party.stated || party.identifier === null) return false;
    const named = party.entity ?? party.fund ?? party.account;
    if (named === null) return false;
    const found = await byIdentifier(state, ctx, party.identifier.space, party.identifier.value, at);
    return found === named;
  };
  return { payer: await side(fact.payer), payee: await side(fact.payee) };
}

/** Withdraws a fact with the member's reason; nothing is deleted. */
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
export async function withdrawFactRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly fact: MoneyFactId; readonly withdrawn: Withdrawal },
  "arguments_malformed" | "not_a_member" | "text_malformed" | "fact_unknown" | "fact_withdrawn"
> {
  const args = parseWithdrawFact(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));
  const row = seenRow(state, ctx, args.value.fact);
  if (row === null) return refuse("fact_unknown");
  const fact = text(row.id) as MoneyFactId;
  if (withdrawnOf(state, fact) !== null) return refuse("fact_withdrawn");
  const done = inTransaction(state, ctx, (tx) => {
    must(append(tx, WITHDRAWAL, { fact, reason, author: ctx.caller, made_at: state.now() }), "a withdrawal");
    runIn(tx, sql`UPDATE ${FACT} SET withdrawn_position = ${nextPosition(state, tx)} WHERE id = ${fact}`);
    return accept(true);
  });
  if (!done.ok) return done;
  return accept({ fact, withdrawn: withdrawnOf(state, fact) as Withdrawal });
}

/** Records a second member's attestation that a typed figure is as its source prints it. */
// canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
export async function attestFigureRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly fact: MoneyFactId; readonly grade: MoneyGrade },
  "arguments_malformed" | "not_a_member" | "fact_unknown" | "fact_withdrawn" | "attestation_refused"
> {
  const args = parseFactArgs(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const row = seenRow(state, ctx, args.value.fact);
  if (row === null) return refuse("fact_unknown");
  const fact = text(row.id) as MoneyFactId;
  if (withdrawnOf(state, fact) !== null) return refuse("fact_withdrawn");
  const already = state.rows(sql`SELECT 1 AS held FROM ${ATTESTATION} WHERE fact = ${fact} AND author = ${ctx.caller}`);
  if (row.method !== "typed" || row.author === ctx.caller || already.length > 0) return refuse("attestation_refused");
  const done = inTransaction(state, ctx, (tx) => {
    must(append(tx, ATTESTATION, { fact, author: ctx.caller, made_at: state.now() }), "an attestation");
    return accept(true);
  });
  if (!done.ok) return done;
  return accept({ fact, grade: gradeOf(state, ctx, factRow(state, fact) ?? row) });
}

const ROW_CODES: ReadonlySet<string> = new Set([
  "binding_refused",
  "document_not_in_use",
  "figure_malformed",
  "text_malformed",
  "vocabulary_unknown",
  "stage_mismatch",
  "period_malformed",
  "balance_class_refused",
  "entity_unknown",
  "event_unknown",
  "hypothesis_cited",
]);

/** A row not written, by the code its fact was refused with, and the item it names or else the code of the first thing it
 *  tells: the field, or what is wrong with the period. A document gone from the caller's sight as the rows were
 *  written leaves the binding none it may use, as at the start. */
function rowRefused(row: string, refused: Refused<JudgeCode, OffendingItems>): RowWritten {
  const code = refused.code === "passage_unknown" ? "binding_refused" : refused.code;
  // A row's fields fill only what its column roles give, so no other code of `judgeFact` can be met here.
  if (!ROW_CODES.has(code)) throw new TypeError(`money: a bound row was refused ${code}`);
  return { row, refused: code as RowRefusal, detail: refused.items?.[0] ?? refused.facts?.[0]?.code ?? null };
}

/** A row from outside: its key, the decimal form of its sheet's row number, and its fields as written. */
function boundRow(value: unknown): BoundRow | null {
  if (!isObject(value) || !keysAre(value, ["row", "fields"])) return null;
  if (typeof value.row !== "string" || !/^(0|[1-9]\d{0,9})$/.test(value.row) || !isObject(value.fields)) return null;
  const fields: Record<string, string> = {};
  for (const [key, field] of Object.entries(value.fields)) {
    if (typeof field !== "string") return null;
    fields[key] = field;
  }
  return { row: value.row, fields };
}

/** The local day an instant falls on in a zone, which entities reads an identifier's holding on (a day-long holding
 *  cannot settle an instant without a zone); the instant itself where civil time cannot place it. */
const dayAt = (instant: string, zone: string): string => {
  // Civil time reads an instant to the second; the day is the same without its fraction.
  const day = localDay(instant.replace(/\.\d+Z$/, "Z"), zone);
  return typeof day === "string" ? day : instant;
};

/** The entity holding an identifier in a space on a date, as entities answers it, or `null`. */
async function byIdentifier(
  state: MoneyState,
  ctx: CallContext,
  space: string | undefined,
  value: string | undefined,
  at: string,
): Promise<EntityId | null> {
  if (space === undefined || value === undefined || value.trim().length === 0) return null;
  const found = await call(state.ops, ctx, entityByIdentifier, { space, value: value.trim(), at });
  return found.ok && found.value.found === "entity" ? found.value.entity : null;
}

/** One row read into a fact's arguments under the binding: its figure in the row's currency, its axes, what its cell says of its standing, its period (a
 *  day or a band in the jurisdiction's zone, else a fiscal year's label, which names no body and so is placed by the
 *  team's own statement or its jurisdiction's, never by the payer's year), and its payer and payee each resolved
 *  through the identifier its column gives, in the space the column resolves through, with the fund each side names
 *  where the binding gives one, resolved the same way. A row whose payer, payee or named fund resolves through no
 *  identifier is refused `binding_refused`. */
// canon:5zrebd — The machine may write a fact from a table a member bound, with identifiers at both ends
async function rowFact(
  state: MoneyState,
  ctx: CallContext,
  table: string,
  binding: string,
  bound: BoundRow,
): Promise<
  | { readonly args: Parameters<typeof judgeFact>[2]; readonly inRow: InRow }
  | { readonly refused: RowRefusal; readonly detail: string }
> {
  const f = bound.fields;
  const currency = f.currency === undefined ? null : f.currency.trim().toUpperCase();
  const figure = readFigure(f.amount, currency);
  if (isRefused(figure) || f.amount === undefined) return { refused: "figure_malformed", detail: "amount" };
  const zone = state.zone();
  if (zone === null) return { refused: "period_malformed", detail: "zone" };
  const value = (f.period ?? "").trim();
  const asDate = value.length === 10 ? "day" : "edtf";
  const dated = value.length > 0 && spanOf({ value, precision: asDate, zone }) !== null;
  const start = dayAt(dated ? (spanOf({ value, precision: asDate, zone })?.start ?? state.now()) : state.now(), zone);
  const payer = await byIdentifier(state, ctx, f.payerSpace, f.payer, start);
  if (payer === null) return { refused: "binding_refused", detail: "payer" };
  const payee = await byIdentifier(state, ctx, f.payeeSpace, f.payee, start);
  if (payee === null) return { refused: "binding_refused", detail: "payee" };
  // A side's fund, where the binding names one, resolves through its own identifier, or the row is refused.
  const payerFund =
    f.payerFund === undefined ? null : await byIdentifier(state, ctx, f.payerFundSpace, f.payerFund, start);
  if (f.payerFund !== undefined && payerFund === null) return { refused: "binding_refused", detail: "payerFund" };
  const payeeFund =
    f.payeeFund === undefined ? null : await byIdentifier(state, ctx, f.payeeFundSpace, f.payeeFund, start);
  if (f.payeeFund !== undefined && payeeFund === null) return { refused: "binding_refused", detail: "payeeFund" };
  const party = (entity: EntityId, space: string | undefined, written: string | undefined, fund: EntityId | null) => ({
    stated: true,
    entity,
    ...(fund === null ? {} : { fund }),
    asWritten: written?.trim() ?? null,
    identifier: { space: space ?? "", value: written?.trim() ?? "" },
  });
  return {
    inRow: { currency, standing: standingInRow(f.standing) },
    args: {
      figure: f.amount,
      kind: f.kind ?? "",
      phase: f.phase ?? "",
      stage: f.stage === undefined || f.stage.trim() === "" ? null : f.stage.trim(),
      adjusts: null,
      basis: f.basis ?? "",
      period: dated
        ? { period: { value, precision: asDate, zone }, fiscal: null }
        : { period: null, fiscal: { label: value, body: null } },
      standing: null,
      debtPart: null,
      payer: party(payer, f.payerSpace, f.payer, payerFund),
      payee: party(payee, f.payeeSpace, f.payee, payeeFund),
      balanceClass: null,
      buys: null,
      concerns: [],
      source: { tableRow: { table, row: bound.row, binding } },
      method: "table_binding",
      inquiry: null,
    },
  };
}

/** Whether a fact still stands for the row it was written from: not one withdrawn, nor one gone with what the table was
 *  read from. Where the fact's own binding isn't answered, nothing names its document, so one older than the present
 *  file of the document that the binding asked with names is taken for gone. */
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function isLive(state: MoneyState, ctx: CallContext, { passage }: AdoptedBinding, held: Row): boolean {
  if (withdrawnOf(state, text(held.id)) !== null) return false;
  const stands = state.standing();
  const sight = factSight(state, ctx, held, stands);
  if (sight !== "unseen") return sight === "seen";
  return passage === undefined || stands(passage.document, text(held.made_at) as Instant);
}

/** Writes a fact from one row of a table, or answers the live one held for it, or why it is refused. */
async function writeRow(
  state: MoneyState,
  ctx: CallContext,
  table: string,
  adopted: AdoptedBinding,
  bound: BoundRow,
): Promise<RowWritten> {
  const key = `${table}:${bound.row}`;
  const liveOf = (rows: readonly Row[]) => rows.find((held) => isLive(state, ctx, adopted, held));
  const byKey = sql`SELECT * FROM ${FACT} WHERE row_key = ${key} ORDER BY id`;
  const live = liveOf(state.rows(byKey));
  if (live !== undefined) return { row: bound.row, alreadyWritten: text(live.id) as MoneyFactId };
  const read = await rowFact(state, ctx, table, adopted.binding, bound);
  if ("refused" in read) return { row: bound.row, refused: read.refused, detail: read.detail };
  const judged = await judgeFact(state, ctx, read.args, read.inRow);
  if (!judged.ok) return rowRefused(bound.row, judged);
  if (!judged.value.isOfNow()) return writeRow(state, ctx, table, adopted, bound);
  // Both sides resolved through their identifiers before the row was read into a fact.
  const matched = { payer: true, payee: true };
  const held = inTransaction<RowWritten, JudgeCode>(state, ctx, (tx) => {
    // Another call may have written the row while this one waited to resolve its sides.
    const already = liveOf(runIn(tx, byKey));
    if (already !== undefined) return accept({ row: bound.row, alreadyWritten: text(already.id) as MoneyFactId });
    const made = holdFact(state, ctx, tx, judged.value, MACHINE, true, key, matched);
    return made.ok ? accept({ row: bound.row, written: made.value }) : made;
  });
  return held.ok ? held.value : rowRefused(bound.row, held);
}

/** Writes a fact from each row whose payer and payee resolve, citing its row, attributed to the machine; a row whose
 *  live fact is held, under this binding or another of the same table, is listed with it, and a refused row with its
 *  code. Called at a member's request, never alone. */
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
// canon:eme5kh — A check over unread rows is a calculation, and writes money facts only when a member asks
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
export async function writeFactsFromTableRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  readonly RowWritten[],
  | "arguments_malformed"
  | "rows_over"
  | "binding_refused"
  | "bindings_unreadable"
  | "document_not_in_use"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseWriteFromTable(given);
  if (!args.ok) return args;
  const fence = hypothesisFence(state, [args.value.table, args.value.binding]);
  if (fence !== null) return fence;
  if (args.value.rows.length > LIST_MAX) return refuse("rows_over");
  const table = idText(args.value.table);
  const binding = idText(args.value.binding);
  if (table === null || binding === null || !/^[0-9a-f]{64}$/.test(table) || !/^[0-9a-f]{64}$/.test(binding))
    return refuse("arguments_malformed");
  const rows: BoundRow[] = [];
  for (const one of args.value.rows) {
    const bound = boundRow(one);
    if (bound === null) return refuse("arguments_malformed");
    rows.push(bound);
  }
  const resolver = state.slots.bindings;
  if (resolver === null) return refuse("bindings_unreadable");
  const adopted = resolver(ctx, table as never, binding as never);
  if (!adopted.ok || adopted.value === null) return refuse("binding_refused");
  if (adopted.value.passage !== undefined) {
    const used = documentsInUse(state.record, ctx, [adopted.value.passage.document]);
    if (!used.ok) return used.code === "document_not_in_use" ? { ...used, code: used.code } : refuse("binding_refused");
  }
  const out: RowWritten[] = [];
  for (const bound of rows) out.push(await writeRow(state, ctx, table, adopted.value, bound));
  return accept(out);
}
