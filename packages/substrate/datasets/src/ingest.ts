// Money facts from tables: a member adopts a binding of a table's columns to money's fields and asks for rows to be
// written; the consumer `datasets-money-ingest` writes them in the background through money's own act, in pages, and
// keeps every row's outcome; and the resolver money's slot is filled with.
import { hasLeftOut } from "@civicsmith/found-jurisdictions";
import { type Extent, readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode, type OffendingItems } from "@civicsmith/kernel-ops";
import { arm, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, type Row, sql } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import {
  type AdoptedBinding,
  type BindingResolver,
  type BoundRow,
  type FactStanding,
  type RowWritten,
  STAGE_FAMILIES,
  writeFactsFromTable,
} from "@civicsmith/substrate-money";
import type {
  BindingKey,
  Column,
  ColumnRole,
  Datasets,
  IngestKey,
  MoneyBinding,
  MoneyIngest,
  SourceExtent,
  TableKey,
  TableRow,
  TableSource,
  TableSourcesReader,
} from "../contract.ts";
import { heldOutOfUse } from "./citations.ts";
import {
  canonicalCell,
  cellWhy,
  crossed,
  declarationOf,
  declarationSeen,
  declarationsNamed,
  declarationsOf,
  isTableKept,
  rowFrom,
  rowNumbersOf,
  tableRow,
  tableSeen,
  type Walks,
} from "./datasets.ts";
import { parseAdoptBinding, parseReadIngest, parseWriteMoney } from "./declare.ts";
import { valueIn } from "./leaving.ts";
import { heldFrom, heldList, holdList, listOf } from "./lists.ts";
import { accept, must, refuse } from "./outcome.ts";
import { about, roleRefused, textRefused } from "./refusals.ts";
import { standingRemoved } from "./removed.ts";
import { dataOf, givenDate } from "./said.ts";
import { isObject, json, memberReason, NAME_MAX, PROSE_MAX, seqAfter, text, wholeIn } from "./shapes.ts";
import { keyedDigest, secretOf, standInOf } from "./stand-in.ts";
import { DatasetsState, isMember, runIn } from "./state.ts";
import { DATA_TABLE, INGEST, INGEST_OUTCOME, MONEY_BINDING, TABLE_ROW } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The rows one call of money's act takes. */
const ROWS_PER_CALL = 500;
/** The calls of money's act one firing makes, across every pending ingest. */
const CALLS_PER_FIRING = 4;
/** The consumer's phase: after the facts it reads are written, before the detectors that read them. */
const PHASE = 30;

/** Each money role a binding takes: the column role a column bound to it must be declared with, and whether one value
 *  may stand for every row. */
const ROLES: Readonly<Record<string, { readonly column: ColumnRole; readonly value: boolean }>> = {
  amount: { column: "amount", value: false },
  payer: { column: "payer", value: false },
  payee: { column: "payee", value: false },
  payer_fund: { column: "fund", value: false },
  payee_fund: { column: "fund", value: false },
  period: { column: "period", value: true },
  kind: { column: "kind", value: true },
  phase: { column: "phase", value: true },
  stage: { column: "stage", value: true },
  basis: { column: "basis", value: true },
  currency: { column: "currency", value: true },
};

/** The roles every binding names. */
const REQUIRED = ["amount", "payer", "payee", "kind", "phase", "basis", "currency", "period"] as const;

const PHASES: readonly string[] = ["proposed", "adopted", "adjusted", "actual"];
const BASES: readonly string[] = ["budgetary", "cash", "modified_accrual", "accrual", "undetermined"];

/** Whether money reads a value given for every row of a role. */
function valueRead(role: string, value: string): boolean {
  switch (role) {
    case "kind":
      return Object.hasOwn(STAGE_FAMILIES, value);
    case "stage":
      return Object.values(STAGE_FAMILIES).some((stages) => (stages as readonly string[]).includes(value));
    case "phase":
      return PHASES.includes(value);
    case "basis":
      return BASES.includes(value);
    case "currency":
      return /^[A-Z]{3}$/.test(value);
    default:
      return value.trim().length > 0 && value.length <= NAME_MAX;
  }
}

export type Roles = Readonly<Record<string, { readonly column: string } | { readonly value: string }>>;

type RolesRefused = { readonly refused: string | null };
const isRefused = (roles: Roles | RolesRefused): roles is RolesRefused => "refused" in roles;

/** The roles from outside over a table's columns, or the role refused, `null` where none was given as one. */
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
function rolesOf(value: unknown, cols: readonly Column[]): Roles | RolesRefused {
  if (!isObject(value)) return { refused: null };
  const out: Record<string, { readonly column: string } | { readonly value: string }> = {};
  for (const [role, given] of Object.entries(value)) {
    const rule = Object.hasOwn(ROLES, role) ? ROLES[role] : undefined;
    // A word too long to be a role's name is not told back.
    if (rule === undefined && role.length > NAME_MAX) return { refused: null };
    if (rule === undefined || !isObject(given) || Object.keys(given).length !== 1) return { refused: role };
    if (typeof given.column === "string") {
      const column = cols.find((one) => one.name === given.column);
      if (column === undefined || column.role !== rule.column) return { refused: role };
      out[role] = { column: given.column };
    } else if (typeof given.value === "string" && rule.value && valueRead(role, given.value)) {
      out[role] = { value: given.value };
    } else return { refused: role };
  }
  const missing = REQUIRED.find((role) => out[role] === undefined);
  return missing === undefined ? out : { refused: missing };
}

/** The crosswalks' tables through which the roles of a binding read whom a column names, each with its role. */
const throughOf = (roles: Roles, cols: readonly Column[]) =>
  Object.entries(roles).flatMap(([role, given]) => {
    const resolves = "column" in given ? cols.find((one) => one.name === given.column)?.resolves : null;
    return resolves && "crosswalk" in resolves ? [{ role, crosswalk: resolves.crosswalk }] : [];
  });
export const crosswalksOf = (roles: Roles, cols: readonly Column[]): readonly TableKey[] =>
  throughOf(roles, cols).map(({ crosswalk }) => crosswalk);

/** The first role mapped to a column that is resolved through a crosswalk's table the call may not see, or `null`: whom
 *  such a column names is told by that crosswalk alone, so a fact written through it is seen only with it. A table's
 *  columns are part of its key, so every declaration of it has the same. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
const unseenThrough = (state: DatasetsState, ctx: CallContext, roles: Roles, cols: readonly Column[]): string | null =>
  throughOf(roles, cols).find(({ crosswalk }) => tableRow(state, ctx, crosswalk) === null)?.role ?? null;

/** The first adoption of a binding over a declaration of its table the call may see, or `null`: one adopted over a
 *  declaration made in a project fenced from the call is never answered to it, nor by whom or when; nor is any whose
 *  parties are read through a crosswalk the call may not see. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:yw3b6b — A hidden project answers as an id that names nothing
const bindingRow = (state: DatasetsState, ctx: CallContext, key: string): Row | null =>
  adoptionSeen(state, ctx, key)?.row ?? null;

/** That adoption, with every other of its binding, whoever sees them, the first first, and the columns of its table. */
function adoptionSeen(state: DatasetsState, ctx: CallContext, key: string) {
  const adopted = state.rows(sql`SELECT * FROM ${MONEY_BINDING} WHERE key = ${key} ORDER BY made_at, declaration`);
  const row = adopted.find((one) => declarationSeen(state, ctx, Number(one.declaration)));
  const declared = row === undefined ? undefined : declarationOf(state, Number(row.declaration));
  if (row === undefined || declared === undefined) return null;
  const cols = json<readonly Column[]>(declared.columns);
  return unseenThrough(state, ctx, json<Roles>(row.roles), cols) === null ? { row, adopted, cols } : null;
}

/** Since when the call could read a table's rows by its binding: from the first adoption over a declaration that it sees,
 *  or could until what that was read from went; and not before it could so read each crosswalk that whom a row names is
 *  read through. An adoption and a declaration keep their place and time when their words are taken out. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
function boundSince(
  state: DatasetsState,
  ctx: CallContext,
  { row, adopted, cols }: NonNullable<ReturnType<typeof adoptionSeen>>,
): Instant {
  const could = (one: Row | undefined): boolean =>
    one !== undefined &&
    (one.document === null
      ? tableSeen(state, ctx, one)
      : state.open(ctx, one.focus) && state.saw(ctx, text(one.document)));
  const first = adopted.find((one) => one === row || could(declarationOf(state, Number(one.declaration)))) ?? row;
  const through = crosswalksOf(json<Roles>(row.roles), cols).flatMap(
    (key) => declarationsOf(state, key).find(could)?.made_at ?? [],
  );
  // One clock writes them all in one form, so the latest is the last as text.
  return [first.made_at, ...through].map(text).sort().at(-1) as Instant;
}

/** The declaration of a binding's table that facts are written from: the one it was adopted over, or another the call
 *  may see, whose document is released for use; or the refusal naming the first's document. Each holds the same
 *  rows. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function declarationToCite(state: DatasetsState, ctx: CallContext, binding: Row) {
  const adopted = Number(binding.declaration);
  const seen = declarationsOf(state, text(binding.data_table)).filter((row) => tableSeen(state, ctx, row));
  const ordered = [...seen].sort((a, b) => Number(Number(b.seq) === adopted) - Number(Number(a.seq) === adopted));
  const waiting = ordered.map((row) => outOfUse(state, ctx, row));
  const usable = ordered[waiting.indexOf(null)];
  if (usable !== undefined) return accept(Number(usable.seq));
  return waiting[0] ?? refuse("binding_unknown");
}

/** The refusal of a declaration whose document is not released for use, or `null`. */
const outOfUse = (state: DatasetsState, ctx: CallContext, row: Row) =>
  row.document === null ? null : heldOutOfUse(state, ctx, [text(row.document)]);

const bindingOf = (row: Row): MoneyBinding => ({
  key: text(row.key) as BindingKey,
  table: text(row.data_table) as TableKey,
  roles: json<Roles>(row.roles),
  by: text(row.author) as MoneyBinding["by"],
  at: text(row.made_at) as Instant,
});

/** Adopts a binding, as the member's act; the same roles again answer the binding held. */
export async function adoptBindingRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  MoneyBinding,
  | "arguments_malformed"
  | "text_malformed"
  | "not_a_member"
  | "table_unknown"
  | "binding_roles_refused"
  | "hypotheses_unreadable"
> {
  const args = parseAdoptBinding(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  if (state.hypothesis === null) return refuse("hypotheses_unreadable");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason, PROSE_MAX);
  const table = tableRow(state, ctx, args.value.table);
  if (table === null) return refuse("table_unknown");
  const cols = json<readonly Column[]>(table.columns);
  const roles = rolesOf(args.value.roles, cols);
  if (isRefused(roles))
    return roles.refused === null
      ? about("binding_roles_refused", "roles")
      : roleRefused(roles.refused, Object.hasOwn(ROLES, roles.refused));
  const unseen = unseenThrough(state, ctx, roles, cols);
  if (unseen !== null) return roleRefused(unseen, true);
  // The roles name columns, and the key stays once the table is expunged.
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  const [tableKey, said] = [text(table.key), roles as unknown as JsonValue];
  // A copy put back has another secret, so one adopted before is known by its table and roles.
  // canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
  const [adopted] = state.rows(
    sql`SELECT key FROM ${MONEY_BINDING} WHERE data_table = ${tableKey} AND roles = ${canonicalJson(said)} LIMIT 1`,
  );
  const of = { table: standInOf(state, tableKey), roles: said };
  const key = adopted === undefined ? keyedDigest(secretOf(state, ctx), "binding", of) : text(adopted.key);
  const held = bindingRow(state, ctx, key);
  if (held !== null) return accept(bindingOf(held));
  state.write(ctx, (tx) =>
    must(
      append(tx, MONEY_BINDING, {
        key,
        declaration: Number(table.seq),
        data_table: tableKey,
        roles: canonicalJson(said),
        reason,
        author: ctx.caller,
        made_at: state.now(),
        document: table.document ?? null,
      }),
      "a binding",
    ),
  );
  const made = bindingRow(state, ctx, key);
  if (made === null) throw new TypeError("datasets: an adopted binding was not held");
  return accept(bindingOf(made));
}

/** Records the member's request to write money facts from a binding's rows; the consumer writes them. */
// canon:r4txre — Rows that could not be written are listed with their reasons, and taking every row needs a stated reason
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export async function writeMoneyRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly ingest: IngestKey },
  | "arguments_malformed"
  | "not_a_member"
  | "binding_unknown"
  | "document_not_in_use"
  | "reason_missing"
  | "text_malformed"
> {
  const parsed = parseWriteMoney(given);
  if (!parsed.ok) return parsed;
  if (!isMember(ctx)) return refuse("not_a_member");
  const binding = bindingRow(state, ctx, parsed.value.binding);
  if (binding === null) return refuse("binding_unknown");
  const cited = declarationToCite(state, ctx, binding);
  if (!cited.ok) return cited;
  const asked = parsed.value.rows;
  let reason: string | null = null;
  const held = rowNumbersOf(state, text(binding.data_table));
  if (asked === null) {
    if (parsed.value.reason === null) return refuse("reason_missing");
    reason = memberReason(parsed.value.reason);
    if (reason === null) return textRefused("reason", parsed.value.reason, PROSE_MAX);
  } else {
    const rows = new Set(held);
    if (new Set(asked).size !== asked.length || asked.some((row) => !rows.has(row)))
      return refuse("arguments_malformed");
  }
  const at = state.now();
  const of = { binding: text(binding.key), rows: asked as JsonValue, by: ctx.caller, at };
  const key = keyedDigest(secretOf(state, ctx), "ingest", of) as IngestKey;
  // Asked twice at the same instant, it is one request.
  if (state.rows(sql`SELECT 1 AS held FROM ${INGEST} WHERE key = ${key}`).length > 0) return accept({ ingest: key });
  const total = asked === null ? held.length : asked.length;
  state.write(ctx, (tx) => {
    if (asked !== null) holdList(tx, listOf.asked(key), asked);
    runIn(
      tx,
      sql`INSERT INTO ${INGEST} (key, binding, adopted, declaration, every, reason, author, made_at, next, total, done) VALUES (${key}, ${text(binding.key)}, ${Number(binding.declaration)}, ${cited.value}, ${asked === null ? 1 : 0}, ${reason}, ${ctx.caller}, ${at}, ${0}, ${total}, ${total === 0 ? 1 : 0})`,
    );
  });
  await arm(state.scheduler);
  return accept({ ingest: key });
}

/** Answers an ingest with a page of its rows' outcomes. */
export async function readIngestRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<MoneyIngest, "arguments_malformed" | "ingest_unknown" | "position_malformed"> {
  const args = parseReadIngest(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, ROWS_PER_CALL);
  if (limit === null) return refuse("arguments_malformed");
  const after = seqAfter(args.value.after);
  if (after === null) return refuse("position_malformed");
  const [row] = state.rows(sql`SELECT * FROM ${INGEST} WHERE key = ${args.value.ingest}`);
  if (row === undefined || ![row.adopted, row.declaration].every((one) => declarationSeen(state, ctx, Number(one))))
    return refuse("ingest_unknown");
  if (bindingRow(state, ctx, text(row.binding)) === null) return refuse("ingest_unknown");
  const page = state.rows(
    sql`SELECT seq, outcome FROM ${INGEST_OUTCOME} WHERE ingest = ${text(row.key)} AND seq >= ${after} ORDER BY seq LIMIT ${limit + 1}`,
  );
  const outcomes: Page<RowWritten> = {
    items: page.slice(0, limit).map((one) => json<RowWritten>(one.outcome)),
    next: page.length > limit ? String(after + limit) : null,
  };
  return accept({
    key: text(row.key) as IngestKey,
    binding: text(row.binding) as BindingKey,
    rows: Number(row.every) === 1 ? null : heldList<number>(state, listOf.asked(text(row.key))),
    reason: row.reason === null ? null : text(row.reason),
    by: text(row.author) as MoneyIngest["by"],
    at: text(row.made_at) as Instant,
    outcomes,
    done: Number(row.done) === 1,
  });
}

// ---- the consumer ----

/** What a cell gives money: its text; or `null` for an empty one, for one that something was left out of, and for one the
 *  table holds undetermined, which is never guessed at. An amount is judged as a figure whatever type its column has, since money reads it as one. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
// canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
function given({ type, locale }: Column, role: string, held: string | null): string | null {
  const cell = valueIn(held);
  if (cell === null || cell.trim() === "") return null;
  if (role !== "amount") return cellWhy(type, cell, locale) === null ? cell : null;
  const isFigure = type === "number" || type === "integer";
  const figure = isFigure ? cell : canonicalCell("number", locale, cell);
  return cellWhy(isFigure ? type : "number", figure, locale) === null ? figure : null;
}

/** One row read into what money's act takes, under the binding's roles: each field as the table holds it, or the one
 *  value the binding gives every row; a party's and a fund's identifier space from the column's way of resolving, a
 *  crosswalk read through to its other end and that end's space. An empty cell gives no field, nor does an undetermined
 *  one, so that money refuses a row that lacks what it needs. How settled the row's own column calls its figure goes
 *  with each binding, in the words read there and empty where the cell is, so that the table's standing never takes the
 *  row's place. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
function boundRow(state: DatasetsState, roles: Roles, cols: readonly Column[], row: TableRow, walks: Walks): BoundRow {
  const fields: Record<string, string> = {};
  const name: Record<string, string> = { payer_fund: "payerFund", payee_fund: "payeeFund" };
  for (const [role, bound] of Object.entries(roles)) {
    const field = name[role] ?? role;
    if ("value" in bound) {
      fields[field] = bound.value;
      continue;
    }
    const index = cols.findIndex((one) => one.name === bound.column);
    const column = cols[index];
    const cell = column === undefined ? null : given(column, role, row.cells[index] ?? null);
    if (column === undefined || cell === null) continue;
    const through = crossed(state, column, cell, walks);
    if (through === null) continue;
    fields[field] = through.value;
    if (through.space !== null) fields[`${field}Space`] = through.space;
  }
  const settled = cols.findIndex((one) => one.role === "standing");
  if (settled >= 0) fields.standing = row.cells[settled] ?? "";
  return { row: String(row.row), fields };
}

/** The consumer that writes the rows of members' requested ingests through money's act, a page of rows a call, a few
 *  calls a firing, in the order asked; each outcome is kept as money answered it, a row already written listed with its
 *  held fact. It runs while any ingest has rows not yet tried. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
export function ingestConsumer(state: DatasetsState): ConsumerSpec {
  const pending = (now: Instant) =>
    state.rows(sql`SELECT 1 AS pending FROM ${INGEST} WHERE done = 0 LIMIT 1`).length > 0 ? now : null;
  return {
    name: "datasets-money-ingest",
    phase: must(parsePhase(PHASE), "the ingest's phase"),
    wake: pending,
    due: pending,
    run: async (ctx) => {
      let calls = 0;
      while (calls < CALLS_PER_FIRING) {
        const [ingest] = state.rows(sql`SELECT * FROM ${INGEST} WHERE done = 0 ORDER BY seq LIMIT 1`);
        if (ingest === undefined) break;
        await ingestPage(state, ctx, ingest);
        calls++;
      }
      return { endedRows: calls > 0 };
    },
    holdsItself: false,
  };
}

/** Tries the next page of an ingest's rows and keeps each outcome; a call money refuses whole is kept as each row's
 *  refusal, with money's code, and so is a page whose document is no longer released for use, which no new fact cites.
 *  The page and its outcomes are written together, so a repeated firing tries no row twice. */
async function ingestPage(state: DatasetsState, ctx: CallContext, ingest: Row): Promise<void> {
  const key = text(ingest.key);
  const [binding] = state.rows(
    sql`SELECT * FROM ${MONEY_BINDING} WHERE key = ${text(ingest.binding)} AND declaration = ${Number(ingest.adopted)}`,
  );
  const next = Number(ingest.next);
  const total = Number(ingest.total);
  // A purge of the document takes the adoption, and with it all that could still be written; and nothing is read from a
  // table that is shown no more.
  const from = [ingest.adopted, ingest.declaration].map(Number);
  if (binding === undefined || !from.every((one) => declarationSeen(state, ctx, one))) {
    state.write(ctx, (tx) => runIn(tx, sql`UPDATE ${INGEST} SET done = 1 WHERE key = ${key}`));
    return;
  }
  const table = text(binding.data_table);
  const [held] = state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE seq = ${Number(ingest.declaration)}`);
  if (held === undefined) throw new TypeError("datasets: an ingest names no held declaration");
  const cols = json<readonly Column[]>(held.columns);
  // Only the page's own rows are read: every row in order by position, or the rows asked by their numbers.
  const pageRows =
    Number(ingest.every) === 1
      ? state
          .rows(
            sql`SELECT row, cells FROM ${TABLE_ROW} WHERE data_table = ${table} AND seq >= ${next} ORDER BY seq LIMIT ${ROWS_PER_CALL}`,
          )
          .map(rowFrom)
      : heldFrom<number>(state, listOf.asked(key), next, ROWS_PER_CALL).flatMap((number) =>
          state
            .rows(sql`SELECT row, cells FROM ${TABLE_ROW} WHERE data_table = ${table} AND row = ${number} LIMIT 1`)
            .map(rowFrom),
        );
  const roles = json<Roles>(binding.roles);
  const walks: Walks = new Map();
  const rows = pageRows.map((row) => boundRow(state, roles, cols, row, walks));
  const written =
    outOfUse(state, ctx, held) ??
    (await call(state.ops, ctx, writeFactsFromTable, { table, binding: text(binding.key), rows }));
  const outcomes: readonly RowWritten[] = written.ok
    ? (written.value.written as readonly RowWritten[])
    : rows.map((row) => ({ row: row.row, refused: "binding_refused", detail: written.code }));
  const [last] = state.rows(sql`SELECT COUNT(*) AS n FROM ${INGEST_OUTCOME} WHERE ingest = ${key}`);
  const start = Number(last?.n ?? 0);
  state.write(ctx, (tx) => {
    for (const [i, outcome] of outcomes.entries())
      must(
        append(tx, INGEST_OUTCOME, {
          ...{ ingest: key, seq: start + i, outcome: JSON.stringify(outcome) },
          document: held.document ?? null,
        }),
        "an ingest's outcome",
      );
    const moved = next + pageRows.length;
    runIn(tx, sql`UPDATE ${INGEST} SET next = ${moved}, done = ${moved >= total ? 1 : 0} WHERE key = ${key}`);
  });
}

// ---- what money's slot is filled with ----

/** The passage a declaration's table was read from: the sheet's range, or the whole document where the table is a whole
 *  file, a sheet with no range the extent grammar can hold, or one something is left out of the name of; `null` for a frozen table of acts, read from no
 *  document. */
// canon:twyb3n — A citation that names no part means the whole document; an extent is never empty
function passageOf(declaration: Row): AdoptedBinding["passage"] | null {
  if (declaration.document === null) return null;
  const from = json<SourceExtent>(declaration.extent);
  const ranged =
    "sheet" in from && from.range !== null && !hasLeftOut(from.sheet)
      ? readExtent({ kind: "sheet-range", sheet: from.sheet, range: from.range, ref: `${from.sheet}!${from.range}` })
      : null;
  const extent: Extent = ranged?.ok ? ranged.extent : { kind: "document", ref: "the whole document" };
  return { document: text(declaration.document), extent } as unknown as AdoptedBinding["passage"];
}

/** How settled a declaration's source calls its data as a whole, as money's facts take it: `undefined` where nobody has
 *  said, or the source says it row by row, since that it says nothing would then be untrue. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:8ghvb1 — Undetermined is a first-class answer
function standingOf(state: DatasetsState, ctx: CallContext, declaration: Row): FactStanding | undefined {
  const { standing } = dataOf(state, ctx, Number(declaration.seq), json<readonly Column[]>(declaration.columns));
  if (standing.standing === "undetermined")
    return standing.said !== null && standing.why === "not_stated"
      ? { standing: "undetermined", why: "not_stated" }
      : undefined;
  const { words, passage, unchecked } = standing;
  return { standing: standing.standing, words, passage: { ...passage, ...unchecked } };
}

/** The resolver money's `registerBindingResolver` is filled with: the binding of that key adopted for that table, when
 *  the call may see a declaration it was adopted over and each crosswalk its columns are read through, or `null`; with
 *  the passage of the declaration a new fact would be written from, or of the one it was adopted over where none is
 *  released for use, and what is said of that declaration's data: how settled its source calls it, and the date a member
 *  gave that source; whether the table's words are kept from the call, by any place it was declared from; and since when
 *  the call could read the table's rows by it. Money shows a fact written by it only where this answers it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function bindingResolver(datasets: Datasets): BindingResolver {
  const state = DatasetsState.of(datasets);
  return (ctx, table, binding): Outcome<AdoptedBinding | null, ForeignCode> => {
    const adoption = adoptionSeen(state.serve(), ctx, binding);
    if (adoption === null || text(adoption.row.data_table) !== table) return accept(null);
    const { row } = adoption;
    const usable = declarationToCite(state, ctx, row);
    const seq = usable.ok ? usable.value : Number(row.declaration);
    const declaration = declarationsOf(state, text(row.data_table)).find((one) => Number(one.seq) === seq);
    const passage = declaration === undefined ? null : passageOf(declaration);
    const standing = declaration === undefined ? undefined : standingOf(state, ctx, declaration);
    const dated = givenDate(state, seq);
    const removed = declaration === undefined ? [] : standingRemoved(state, ctx, seq, "party");
    return accept({
      binding: text(row.key) as BindingKey,
      table: text(row.data_table) as TableKey,
      ...(passage ? { passage } : {}),
      ...(standing ? { standing } : {}),
      ...(removed.length > 0 ? { standingRemoved: removed } : {}),
      ...(passage && dated !== null ? { dated } : {}),
      ...(isTableKept(state, ctx, text(row.data_table)) ? { membersOnly: true as const } : {}),
      adoptedBy: text(row.author) as AdoptedBinding["adoptedBy"],
      at: boundSince(state, ctx, adoption),
    });
  };
}

/** Where a table was read from, by each of its declarations: those a call sees of the key, or, with no call's context,
 *  every one of the table so named, whether or not its document is held still. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function tableSources(datasets: Datasets): TableSourcesReader {
  const state = DatasetsState.of(datasets);
  return (ctx, table) => {
    const rows = ctx === null ? declarationsNamed(state.serve(), table) : declarationsOf(state.serve(), table);
    return rows.flatMap((row): readonly TableSource[] => {
      const passage = ctx === null || tableSeen(state, ctx, row) ? passageOf(row) : null;
      const standIn = row.stand_in === null ? standInOf(state, text(row.key)) : text(row.stand_in);
      return passage == null
        ? []
        : [{ passage, at: text(row.made_at) as Instant, standIn: (standIn ?? table) as TableKey }];
    });
  };
}
