// The reads of facts: one fact with its adjustments beside it, an entity's facts, the facts read from a passage, and
// for the packages above, one fact and a party's facts. Every read answers facts the call may see, never a total.
import { extentCovers, readExtent } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type CitedPassage, type EntityId, entityOf, type Page, type Removed } from "@civicsmith/substrate-entities";
import type {
  AccountingPeriod,
  FactLabel,
  FactListed,
  FactRead,
  FactSource,
  MoneyFact,
  MoneyFactId,
  Party,
  SideLabel,
} from "../contract.ts";
import {
  MONEY_KINDS,
  oneOf,
  PHASES,
  parseFactArgs,
  parseFactLabelsOf,
  parseFactsFromPassage,
  parseFactsRemoved,
  parseMoneyOf,
} from "./declare.ts";
import { factSeen, factView, figureOf, isUnquoted, seenRow, withdrawnOf } from "./facts.ts";
import { Figures, figuresSaid, mayBeOneAmong, mayBeOneOfAll } from "./figures.ts";
import { refused } from "./judge.ts";
import { digitsOf, unwritten } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";
import { isUndetermined, readPeriod, rowNow, rowUndetermined, spanOf } from "./period.ts";
import { besideRemoved, factsRemoved, letterFactsRemoved } from "./removed.ts";
import { idText, json, LIST_MAX, pageLimit, passage, text, textOrNull } from "./shapes.ts";
import { standingOf, standingsSaid } from "./standing.ts";
import type { MoneyState } from "./state.ts";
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

/** Where a fact stands among facts read oldest period first, one whose period is undetermined after every placed one. */
const startOf = (row: Row): string => (rowUndetermined(row) ? "~" : String(row.period_start ?? ""));
const order = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const byPeriod = (a: Row, b: Row): number => order(startOf(a), startOf(b)) || order(text(a.id), text(b.id));

/** Facts in the order a list answers them: by the period of their figure, and in one period by the first id of its
 *  figure's states listed, so that those stand together, the later first and those out of order last. A figure lies where
 *  its earliest placed state does. A withdrawn fact is no state, and stands by itself. */
type Placed = {
  readonly row: Row;
  readonly start: string;
  readonly lead: string;
  readonly others: readonly MoneyFactId[];
};

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
function inOrder(state: MoneyState, ctx: CallContext, rows: readonly Row[]): readonly Placed[] {
  const figures = figuresSaid(state, ctx, rows);
  const listed = new Map(rows.map((row) => [text(row.id), row]));
  const placed: Placed[] = [];
  const done = new Set<string>();
  for (const row of [...rows].sort((a, b) => order(text(a.id), text(b.id)))) {
    const lead = text(row.id);
    if (done.has(lead)) continue;
    const states = figures.holds(lead) ? figures.ordered(lead).map((one) => one.fact) : [];
    const here = states.includes(lead as MoneyFactId) ? states.filter((one) => listed.has(one)) : [lead as MoneyFactId];
    const members = here.map((id) => listed.get(id) as Row);
    const start = members.map(startOf).sort(order)[0] ?? "";
    for (const one of members) {
      done.add(text(one.id));
      placed.push({ row: one, start, lead, others: states.filter((other) => other !== text(one.id)) });
    }
  }
  // Each figure's states were put in their own order, which a stable sort keeps.
  return placed.sort((a, b) => order(a.start, b.start) || order(a.lead, b.lead));
}

/** The position after a page: where the figure that the page ends in lies, and its states told so far. By these the rest
 *  of them is found whatever became of the figure since, as where one was withdrawn or its earliest changed. */
function positionOf(page: readonly Placed[], told: ReadonlySet<string>): string | null {
  const last = page.at(-1);
  if (last === undefined) return null;
  const { start, lead } = last;
  const here = page.filter((one) => one.lead === lead).map((one) => text(one.row.id));
  const before = last.others.filter((one) => told.has(one) && !here.includes(one));
  return [start, lead, [...before, ...here].join(",")].join("|");
}

/** What follows a position: what isn't told yet of the figure it is in, then every later figure. */
function following(
  placed: readonly Placed[],
  after: string | null,
): { readonly rest: readonly Placed[]; readonly told: ReadonlySet<string> } | null {
  if (after === null) return { rest: placed, told: new Set() };
  const [start, lead, ids, ...more] = after.split("|");
  if (start === undefined || lead === undefined || ids === undefined || more.length > 0) return null;
  const told = new Set(ids.split(","));
  const leads = new Set(placed.filter((one) => told.has(text(one.row.id))).map((one) => one.lead)).add(lead);
  const rest = placed.filter(
    (one) =>
      !told.has(text(one.row.id)) && (leads.has(one.lead) || (order(one.start, start) || order(one.lead, lead)) > 0),
  );
  return { rest, told };
}

/** One fact, with the signed adjustments of it beside it, never netted; the states of its figure; and what was said of
 *  its standing since. */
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
  const stands = state.standing();
  const adjustments = state
    .rows(sql`SELECT * FROM ${FACT} WHERE adjusts = ${text(row.id)} ORDER BY made_at, id`)
    .filter((one) => factSeen(state, ctx, one, stands))
    .map((one) => factView(state, ctx, rowNow(state, ctx, one)));
  const id = text(row.id);
  return accept({
    fact: factView(state, ctx, row),
    adjustments,
    states: new Figures(state, ctx, [id]).held(id),
    mayBeOne: mayBeOneOfAll(state, ctx, row),
    standings: standingsSaid(state, ctx, id),
    removed: besideRemoved(state, ctx, row),
  });
}

/** The facts naming an entity as a party (its entity, fund or account) or among what they concern. */
function factsNaming(state: MoneyState, entity: string): readonly Row[] {
  return state.rows(
    sql`SELECT * FROM ${FACT} WHERE payer_entity = ${entity} OR payer_fund = ${entity} OR payer_account = ${entity} OR payee_entity = ${entity} OR payee_fund = ${entity} OR payee_account = ${entity} OR id IN (SELECT fact FROM ${CONCERN} WHERE target = ${entity})`,
  );
}

/** A page of an entity's facts, oldest period first and the states of one figure together, filtered by period (overlapping
 *  it), kinds and phases. */
// canon:swmen6 — A total is a calculation, never entered again as a money fact; a read answers facts, never a total
export async function moneyOfRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<FactListed> & Removed,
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
  const stands = state.standing();
  const naming = factsNaming(state, entity.value.id);
  const rows = naming
    .map((row) => rowNow(state, ctx, row))
    .filter((row) => kinds === null || (kinds as readonly string[]).includes(text(row.kind)))
    .filter((row) => phases === null || (phases as readonly string[]).includes(text(row.phase)))
    .filter((row) => period === null || within(row, period))
    .filter((row) => args.value.withdrawn || withdrawnOf(state, text(row.id)) === null)
    .filter((row) => factSeen(state, ctx, row, stands));
  const follows = following(inOrder(state, ctx, rows), args.value.after);
  if (follows === null) return refuse("position_malformed");
  const { rest, told } = follows;
  const page = rest.slice(0, limit);
  const standing = rows.filter((row) => withdrawnOf(state, text(row.id)) === null);
  const mayBeOne = mayBeOneAmong(
    state,
    ctx,
    page.map((one) => one.row),
    standing,
  );
  return accept({
    items: page.map(({ row, others }) => ({
      ...factView(state, ctx, row),
      otherStates: others,
      mayBeOne: mayBeOne(text(row.id)),
    })),
    next: rest.length > limit ? positionOf(page, told) : null,
    removed: args.value.after === null ? factsRemoved(state, ctx, entity.value.id, naming) : [],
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
  const stands = state.standing();
  const ids = state
    .rows(sql`SELECT * FROM ${FACT} WHERE source_document = ${asked.document} ORDER BY id`)
    .filter((row) => liesIn(json<FactSource>(row.source), asked))
    .filter((row) => withdrawnOf(state, text(row.id)) === null && factSeen(state, ctx, row, stands))
    .map((row) => text(row.id) as MoneyFactId);
  return accept({ facts: ids.slice(0, limit), more: ids.length > limit });
}

/** What the call is told went from the facts read in a letter: it has no page of its own that shows them. */
// canon:tnxf4b — The removal of cited material is never silent
export async function factsRemovedRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Removed, "arguments_malformed" | "document_unknown"> {
  const args = parseFactsRemoved(given);
  if (!args.ok) return args;
  const document = idText(args.value.document);
  if (document === null) return refuse("arguments_malformed");
  return state.sees(ctx, document)
    ? accept({ removed: letterFactsRemoved(state, ctx, document) })
    : refuse("document_unknown");
}

/** One side as a short name says it. */
function sideLabel(party: Party): SideLabel {
  if (!party.stated) return { stated: false };
  const entity = party.entity ?? party.fund ?? party.account;
  if (entity !== null) return { stated: true, entity };
  // A side that names no entity was refused unless it holds one of these, which may be kept from the call.
  return { stated: true, asWritten: party.asWritten ?? party.identifier?.value ?? null };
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
      const isKept = isUnquoted(state, ctx, row);
      const side = (party: Party) => sideLabel(isKept ? unwritten(party) : party);
      const figure = figureOf(row);
      return {
        id,
        label: {
          // Every figure is held with the text it was read from.
          figure: isKept ? digitsOf(figure) : (figure.asRead ?? ""),
          currency: text(row.currency),
          kind: text(row.kind) as FactLabel["kind"],
          phase: text(row.phase) as FactLabel["phase"],
          stage: textOrNull(row.stage) as FactLabel["stage"],
          standing: standingOf(state, ctx, row).standing,
          payer: side(json<Party>(row.payer)),
          payee: side(json<Party>(row.payee)),
          period: json<AccountingPeriod>(row.period),
          withdrawn: withdrawnOf(state, text(row.id)) !== null,
          ...(isKept ? { membersOnly: true as const } : {}),
        },
      };
    }),
  );
}

/** One fact for the packages above. */
export function factOfRun(
  state: MoneyState,
  ctx: CallContext,
  id: unknown,
  words?: "all",
): Outcome<MoneyFact, "arguments_malformed" | "fact_unknown"> {
  if (idText(id) === null) return refuse("arguments_malformed");
  const row = seenRow(state, ctx, id);
  return row === null ? refuse("fact_unknown") : accept(factView(state, ctx, row, words));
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
  const stands = state.standing();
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
    .filter((row) => withdrawnOf(state, text(row.id)) === null && factSeen(state, ctx, row, stands))
    .sort(byPeriod);
  const from = after === null ? 0 : rows.findIndex((row) => text(row.id) === after) + 1;
  if (after !== null && from === 0) return refuse("arguments_malformed");
  const page = rows.slice(from, from + bound);
  return accept({ facts: page.map((row) => factView(state, ctx, row)), more: rows.length > from + bound });
}
