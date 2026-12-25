// The reads of facts: one fact with its adjustments beside it, an entity's facts, the facts read from a passage, and
// for the packages above, one fact and a party's facts. Every read answers facts the call may see, never a total.
import { extentCovers, readExtent } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type CitedPassage, type EntityId, entityOf, type Page } from "@civicsmith/substrate-entities";
import type {
  AccountingPeriod,
  FactLabel,
  FactRead,
  FactSource,
  MoneyFact,
  MoneyFactId,
  Party,
  Reconciled,
  SideLabel,
  Summable,
} from "../contract.ts";
import {
  MONEY_KINDS,
  oneOf,
  PHASES,
  parseFactArgs,
  parseFactLabelsOf,
  parseFactsFromPassage,
  parseMoneyOf,
  parseReconcile,
  parseSummable,
} from "./declare.ts";
import { factSeen, factView, figureOf, seenRow, withdrawnOf } from "./facts.ts";
import { refused } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { isUndetermined, readPeriod, rowNow, rowUndetermined, spanOf } from "./period.ts";
import { idText, json, LIST_MAX, pageLimit, passage, text, textOrNull } from "./shapes.ts";
import type { MoneyState } from "./state.ts";
import { reconciled, summableOf } from "./sums.ts";
import { CONCERN, FACT } from "./tables.ts";
import { fault, field, tells } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Whether two spans overlap; an open end overlaps whatever lies past it. */
export function overlaps(
  a: { readonly start: unknown; readonly end: unknown },
  b: { readonly start: string | null; readonly end: string | null },
): boolean {
  const aStart = a.start === null ? null : String(a.start);
  const aEnd = a.end === null ? null : String(a.end);
  if (aEnd !== null && b.start !== null && Date.parse(aEnd) <= Date.parse(b.start)) return false;
  if (b.end !== null && aStart !== null && Date.parse(b.end) <= Date.parse(aStart)) return false;
  return true;
}

/** Whether a fact may lie in a period asked: its period overlaps it, or is undetermined, so it cannot be shown to lie
 *  outside it and is listed, never dropped by a guess. */
// canon:8ghvb1 — Undetermined is a first-class answer
const within = (row: Row, period: { readonly start: string | null; readonly end: string | null }): boolean =>
  rowUndetermined(row) || overlaps({ start: row.period_start, end: row.period_end }, period);

/** The order facts are read in, oldest period first, a fact whose period is undetermined after every placed one, and
 *  the position after a fact. */
const startOf = (row: Row): string => (rowUndetermined(row) ? "~" : String(row.period_start ?? ""));
const positionOf = (row: Row): string => `${startOf(row)}|${text(row.id)}`;
function afterPosition(after: string | null): { readonly start: string; readonly id: string } | null | undefined {
  if (after === null) return null;
  const at = after.lastIndexOf("|");
  return at < 0 ? undefined : { start: after.slice(0, at), id: after.slice(at + 1) };
}
const byPeriod = (a: Row, b: Row): number => {
  const sa = startOf(a);
  const sb = startOf(b);
  return sa !== sb ? (sa < sb ? -1 : 1) : text(a.id) < text(b.id) ? -1 : text(a.id) > text(b.id) ? 1 : 0;
};

/** One fact, with the signed adjustments of it beside it, never netted. */
// canon:m6svhy — A money fact follows its source's visibility
// canon:1atyyt — A fact's adjustments are answered beside it, never netted into it
// canon:5nm0qr — A figure's revision history is evidence
export async function readFactRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<FactRead, "arguments_malformed" | "fact_unknown"> {
  const args = parseFactArgs(given);
  if (!args.ok) return args;
  const row = seenRow(state, ctx, args.value.fact);
  if (row === null) return refuse("fact_unknown");
  const adjustments = state
    .rows(sql`SELECT * FROM ${FACT} WHERE adjusts = ${text(row.id)} ORDER BY made_at, id`)
    .filter((one) => factSeen(state, ctx, one))
    .map((one) => factView(state, ctx, rowNow(state, ctx, one)));
  return accept({ fact: factView(state, ctx, row), adjustments });
}

/** The facts naming an entity as a party (its entity, fund or account) or among what they concern. */
function factsNaming(state: MoneyState, entity: string): readonly Row[] {
  return state.rows(
    sql`SELECT * FROM ${FACT} WHERE payer_entity = ${entity} OR payer_fund = ${entity} OR payer_account = ${entity} OR payee_entity = ${entity} OR payee_fund = ${entity} OR payee_account = ${entity} OR id IN (SELECT fact FROM ${CONCERN} WHERE target = ${entity})`,
  );
}

/** A page of an entity's facts, oldest period first, filtered by period (overlapping it), kinds and phases. */
// canon:swmen6 — A total is a calculation, never entered again as a money fact; a read answers facts, never a total
export async function moneyOfRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<MoneyFact>,
  "arguments_malformed" | "entity_unknown" | "period_malformed" | "vocabulary_unknown" | "position_malformed"
> {
  const args = parseMoneyOf(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  if (limit === null) return refuse("arguments_malformed");
  const entity = entityOf(state.entities, ctx, args.value.entity);
  if (!entity.ok) return refuse("entity_unknown");
  const period = args.value.period === null ? null : readPeriod(state, ctx, args.value.period);
  if (period !== null && refused(period))
    return period.code === "arguments_malformed" ? refuse("period_malformed", tells(field("period"))) : period;
  if (period !== null && "undetermined" in period.period && isUndetermined(period.period))
    return refuse("period_malformed", tells(fault(period.period.undetermined.why)));
  const kinds = args.value.kinds;
  const phases = args.value.phases;
  if (kinds !== null && !kinds.every((kind) => oneOf(MONEY_KINDS, kind)))
    return refuse("vocabulary_unknown", tells(field("kind")));
  if (phases !== null && !phases.every((phase) => oneOf(PHASES, phase)))
    return refuse("vocabulary_unknown", tells(field("phase")));
  const after = afterPosition(args.value.after);
  if (after === undefined) return refuse("position_malformed");
  const rows = factsNaming(state, entity.value.id)
    .map((row) => rowNow(state, ctx, row))
    .filter((row) => kinds === null || (kinds as readonly string[]).includes(text(row.kind)))
    .filter((row) => phases === null || (phases as readonly string[]).includes(text(row.phase)))
    .filter((row) => period === null || within(row, period))
    .filter((row) => args.value.withdrawn || withdrawnOf(state, text(row.id)) === null)
    .filter((row) => factSeen(state, ctx, row))
    .sort(byPeriod)
    .filter((row) => after === null || positionOf(row) > `${after.start}|${after.id}`);
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page.map((row) => factView(state, ctx, row)),
    next: rows.length > limit && last !== undefined ? positionOf(last) : null,
  });
}

/** Whether a fact's passage lies in the one asked: of the same document, and the same extent or one inside it. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
function liesIn(source: FactSource, asked: CitedPassage): boolean {
  if (!("passage" in source) || source.passage.document !== asked.document) return false;
  const [outer, inner] = [readExtent(asked.extent), readExtent(source.passage.extent)];
  return outer.ok && inner.ok && extentCovers(outer.extent, inner.extent);
}

/** The standing facts whose source lies in a passage, for the slice that reads documents. */
export async function factsFromPassageRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly facts: readonly MoneyFactId[]; readonly more: boolean },
  "arguments_malformed" | "passage_unknown"
> {
  const args = parseFactsFromPassage(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  const asked = passage(args.value.passage);
  if (limit === null || asked === null) return refuse("arguments_malformed");
  if (!state.sees(ctx, asked.document)) return refuse("passage_unknown");
  const ids = state
    .rows(sql`SELECT * FROM ${FACT} WHERE source_document = ${asked.document} ORDER BY id`)
    .filter((row) => liesIn(json<FactSource>(row.source), asked))
    .filter((row) => withdrawnOf(state, text(row.id)) === null && factSeen(state, ctx, row))
    .map((row) => text(row.id) as MoneyFactId);
  return accept({ facts: ids.slice(0, limit), more: ids.length > limit });
}

/** The rows of facts named from outside, each held and seen, in the order named; or the first refusal. */
export function namedRows(
  state: MoneyState,
  ctx: CallContext,
  ids: readonly string[],
  standing: boolean,
): Outcome<readonly Row[], "fact_unknown" | "fact_withdrawn", OffendingItems> {
  const rows: Row[] = [];
  for (const id of ids) {
    const row = seenRow(state, ctx, id);
    if (row === null) return refuse("fact_unknown", idText(id) === null ? {} : { items: [id as never] });
    if (standing && withdrawnOf(state, text(row.id)) !== null)
      return refuse("fact_withdrawn", { items: [text(row.id) as never] });
    rows.push(row);
  }
  return accept(rows);
}

/** Whether up to 500 facts may be summed; no total is answered. */
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
export async function summableRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Summable, "arguments_malformed" | "facts_over" | "fact_unknown" | "fact_withdrawn"> {
  const args = parseSummable(given);
  if (!args.ok) return args;
  if (args.value.facts.length > LIST_MAX) return refuse("facts_over");
  if (args.value.facts.length === 0) return refuse("arguments_malformed");
  const rows = namedRows(state, ctx, args.value.facts, true);
  return rows.ok ? accept(summableOf(rows.value)) : rows;
}

/** One side as a short name says it. */
function sideLabel(party: Party): SideLabel {
  if (!party.stated) return { stated: false };
  const entity = party.entity ?? party.fund ?? party.account;
  if (entity !== null) return { stated: true, entity };
  // A side that names no entity was refused unless it holds one of these.
  return { stated: true, asWritten: party.asWritten ?? party.identifier?.value ?? "" };
}

/** What a short name of each fact named is made of, or `null` for an id of none the call may see. */
// canon:m6svhy — A money fact follows its source's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function factLabelsOfRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly { readonly id: string; readonly label: FactLabel | null }[], "arguments_malformed"> {
  const args = parseFactLabelsOf(given);
  if (!args.ok) return args;
  if (args.value.ids.length > LIST_MAX) return refuse("arguments_malformed");
  return accept(
    args.value.ids.map((id) => {
      const row = seenRow(state, ctx, id);
      if (row === null) return { id, label: null };
      return {
        id,
        label: {
          // Every figure is held with the text it was read from.
          figure: figureOf(row).asRead ?? "",
          currency: text(row.currency),
          kind: text(row.kind) as FactLabel["kind"],
          phase: text(row.phase) as FactLabel["phase"],
          stage: textOrNull(row.stage) as FactLabel["stage"],
          payer: sideLabel(json<Party>(row.payer)),
          payee: sideLabel(json<Party>(row.payee)),
          period: json<AccountingPeriod>(row.period),
          withdrawn: withdrawnOf(state, text(row.id)) !== null,
        },
      };
    }),
  );
}

/** Two facts set side by side. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
export async function reconcileRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Reconciled, "arguments_malformed" | "fact_unknown"> {
  const args = parseReconcile(given);
  if (!args.ok) return args;
  const a = seenRow(state, ctx, args.value.a);
  const b = seenRow(state, ctx, args.value.b);
  if (a === null || b === null) return refuse("fact_unknown");
  return accept(reconciled(a, b));
}

/** One fact for the packages above. */
export function factOfRun(
  state: MoneyState,
  ctx: CallContext,
  id: unknown,
): Outcome<MoneyFact, "arguments_malformed" | "fact_unknown"> {
  if (idText(id) === null) return refuse("arguments_malformed");
  const row = seenRow(state, ctx, id);
  return row === null ? refuse("fact_unknown") : accept(factView(state, ctx, row));
}

/** The standing facts naming an entity on a side, oldest period first, after the one named, for the packages above. */
// canon:ttn97y — Money a person gave or received is a money fact with that person as payer or payee
export function factsOfPartyRun(
  state: MoneyState,
  ctx: CallContext,
  entity: EntityId,
  side: "payer" | "payee" | "either",
  period: AccountingPeriod | null,
  limit: number,
  after: MoneyFactId | null,
): Outcome<{ readonly facts: readonly MoneyFact[]; readonly more: boolean }, "arguments_malformed" | "entity_unknown"> {
  const bound = pageLimit(limit);
  if (bound === null || !["payer", "payee", "either"].includes(side)) return refuse("arguments_malformed");
  const span = period === null || period.period === null ? null : spanOf(period.period as never);
  if (period !== null && span === null) return refuse("arguments_malformed");
  const held = entityOf(state.entities, ctx, entity);
  if (!held.ok) return refuse("entity_unknown");
  const id = held.value.id;
  const rows = state
    .rows(
      sql`SELECT * FROM ${FACT} WHERE payer_entity = ${id} OR payer_fund = ${id} OR payer_account = ${id} OR payee_entity = ${id} OR payee_fund = ${id} OR payee_account = ${id}`,
    )
    .filter((row) => {
      const payer = [row.payer_entity, row.payer_fund, row.payer_account].includes(id);
      const payee = [row.payee_entity, row.payee_fund, row.payee_account].includes(id);
      return side === "payer" ? payer : side === "payee" ? payee : payer || payee;
    })
    .map((row) => rowNow(state, ctx, row))
    .filter((row) => span === null || within(row, span))
    .filter((row) => withdrawnOf(state, text(row.id)) === null && factSeen(state, ctx, row))
    .sort(byPeriod);
  const from = after === null ? 0 : rows.findIndex((row) => text(row.id) === after) + 1;
  if (after !== null && from === 0) return refuse("arguments_malformed");
  const page = rows.slice(from, from + bound);
  return accept({ facts: page.map((row) => factView(state, ctx, row)), more: rows.length > from + bound });
}
