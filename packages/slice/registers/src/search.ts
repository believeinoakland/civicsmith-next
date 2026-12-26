// Rows searched. A row is found by its latest version, whose cells are read from the kept files; the index of a file
// says which of its blocks can hold one, so that the others are not read.
import type { JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { readFile, sql } from "@civicsmith/kernel-store";
import { REGISTERS_PAGE_MAX, registerOf, registerRead } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { ROWS_ANSWER_MAX } from "./bounds.ts";
import { type Column, keptColumns } from "./cells.ts";
import { byAmount, type CellOf, meets, normalFilter } from "./filter.ts";
import { useOf } from "./held.ts";
import { rowsKept } from "./kept.ts";
import { type RowRow, rowOf } from "./moving.ts";
import { bytesOf, registerRows, shelfFor } from "./rows.ts";
import type { Block, Bounds } from "./searched.ts";
import { type State, sealedAt, textAt } from "./state.ts";
import { DATA, KEPT_FILE, MEANT, ROW, TEXT } from "./tables.ts";
import { cellsOf, closedFor, type KeptRow, keptOfRow, textRow } from "./texts.ts";
import { accept, byText, jsonOf, limitOf, refuse, textIn } from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T extends JsonValue, infer _C, infer _N> ? A : never;
type AnswerOf<O> = O extends Op<infer _A, infer T, infer K, infer _N> ? Outcome<T, K, OffendingItems> : never;
type Args = ArgsOf<typeof C.searchRegisters>;

// ---- the order of an answer ----

/** What a row is placed by: its day or its amount, `null` where none reads as one, which comes last; then by where its
 *  register has it, and by its id. */
type Place = {
  readonly value: string | null;
  readonly register: string;
  readonly part: string;
  readonly span: string;
  readonly file: number;
  readonly line: number;
  readonly row: string;
};
const byNumber = (a: number, b: number): number => a - b;
const asFiled = (a: Place, b: Place): number =>
  byText(a.register, b.register) ||
  byText(a.part, b.part) ||
  byText(b.span, a.span) ||
  byNumber(a.file, b.file) ||
  byNumber(a.line, b.line) ||
  byText(a.row, b.row);
const firstOf = (order: Args["order"]) => {
  if (order === "as_filed") return asFiled;
  const compare = order === "latest" ? byText : byAmount;
  return (a: Place, b: Place): number => {
    if (a.value === null || b.value === null) return a.value === b.value ? asFiled(a, b) : a.value === null ? 1 : -1;
    return compare(b.value, a.value) || asFiled(a, b);
  };
};
const valueOf = (order: Args["order"], cells: readonly CellOf[]): string | null => {
  if (order === "as_filed") return null;
  const values = cells.flatMap(({ read }) => {
    if (read === null) return [];
    if (order === "latest") return "day" in read ? [read.day] : [];
    return "amount" in read ? [read.amount] : [];
  });
  return values.sort(order === "latest" ? byText : byAmount).at(-1) ?? null;
};

// ---- where to look ----

const LENGTH = 4_194_304;
/** A block of a file to be read, with the best place a row in it could have. */
type Look = { readonly kept: KeptRow; readonly block: Block; readonly best: Place };
/** Whether a block can hold a row between two bounds; or one of which that can't be told. */
const canHold = (
  bounds: { readonly from: string | null; readonly to: string | null } | null,
  { within, unread }: Bounds,
  order: (a: string, b: string) => number,
): boolean =>
  bounds === null ||
  unread ||
  (within !== null &&
    (bounds.from === null || order(within[1], bounds.from) >= 0) &&
    (bounds.to === null || order(within[0], bounds.to) <= 0));

async function blocksOf(state: State, kept: KeptRow): Promise<readonly Block[] | null> {
  if (kept.searched === null) return null;
  let text = "";
  for (let [offset, size] = [0, 1]; offset < size; offset += LENGTH) {
    const read = await readFile(state.given.derived, kept.searched as Sha256Hex, { offset, length: LENGTH });
    if (!read.ok) return null;
    size = read.value.size;
    text += textIn(read.value.bytes);
  }
  return JSON.parse(text) as readonly Block[];
}
/** The rows shown by a text of a block. */
const rowsShown = (state: State, { kept, block }: Look, standing: boolean) =>
  state
    .rows(
      sql`SELECT r.n AS row_n, r.row, r.data, r.known, r.came, r.standing, r.since, r.shown, r.frozen, r.into_row, d.span, t.* FROM ${TEXT} t JOIN ${ROW} r ON r.shown = t.n JOIN ${DATA} d ON d.data = r.data WHERE t.kept = ${kept.n} AND t.line BETWEEN ${block.from} AND ${block.upTo} AND r.into_row IS NULL AND (${standing ? 0 : 1} OR r.standing = 'stands') ORDER BY t.line`,
    )
    .map((one) => ({ row: rowOf({ ...one, n: one.row_n ?? null }), text: textRow(one), span: String(one.span) }));

// ---- a search ----

type Found = { readonly place: Place; readonly row: RowRow };
/** What each register asked can answer, and the filter in its one form. */
function askedOf(state: State, ctx: CallContext, { registers, filter }: Args) {
  const known = new Set<string>();
  for (const register of registers ?? heldNow(state)) {
    if (registerOf(state.given.list, ctx, register) !== null) known.add(register);
    else if (registers !== null) return refuse("register_unknown");
  }
  const isOne = registers !== null && known.size === 1;
  const normal = isOne ? null : normalFilter(null, filter);
  if (normal !== null && !normal.ok) return normal as Outcome<never, C.FilterMalformed>;
  const cannot: C.RegisterId[] = [];
  const can: C.RegisterId[] = [];
  let form = normal?.value ?? filter;
  for (const register of [...known].sort(byText) as C.RegisterId[]) {
    const roles = columnsOf(state, register).map(({ role }) => role);
    const own = normalFilter(roles, filter);
    if (own.ok) {
      can.push(register);
      form = own.value;
    } else if (own.code === "filter_unanswerable") cannot.push(register);
    else return own as Outcome<never, C.FilterMalformed>;
  }
  return accept({ can, cannot, filter: form });
}
const heldNow = (state: State): readonly string[] =>
  state
    .rows(
      sql`SELECT register FROM ${KEPT_FILE} WHERE stands <> 'gone' UNION SELECT register FROM ${MEANT} ORDER BY register`,
    )
    .map(({ register }) => String(register));
/** The columns that rows of a register are held by, as each file has them, and those it is read by now. */
function columnsOf(state: State, register: C.RegisterId): readonly Column[] {
  const kept = state
    .rows(sql`SELECT DISTINCT columns FROM ${KEPT_FILE} WHERE register = ${register} AND stands <> 'gone'`)
    .flatMap(({ columns }) => JSON.parse(String(columns)) as Column[]);
  const now = registerRead(state.given.list, register);
  return now.ok ? [...kept, ...keptColumns(now.value)] : kept;
}

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:x2ecqv — A member's own search, view or read is not an observation
export async function searchRun(
  state: State,
  ctx: CallContext,
  args: Args,
): Promise<AnswerOf<typeof C.searchRegisters>> {
  if (ctx.class === "assistant") return refuse("assisted_waits");
  const asked = askedOf(state, ctx, args);
  if (!asked.ok) return asked;
  const { can, cannot, filter } = asked.value;
  const { order, standing } = args;
  const list = jsonOf(["search", args.registers, filter, standing, order]);
  const after = args.after === null ? accept(null) : textAt(state, list, args.after);
  if (!after.ok) return after;
  const from = after.value === null ? null : (JSON.parse(after.value) as Place);
  const first = firstOf(order);
  const most = limitOf(args.limit, REGISTERS_PAGE_MAX);

  const unsearched = new Set<string>();
  const looks: Look[] = [];
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const isKept = rowsKept(state, ctx);
  let isLeftOut = false;
  for (const register of can)
    for (const row of state.rows(sql`SELECT * FROM ${KEPT_FILE} WHERE register = ${register} AND stands <> 'gone'`)) {
      const kept = keptOfRow(row);
      // It is said of the file, before a row of it is looked at, or it would tell that one met what was asked.
      if (isKept.any(kept)) isLeftOut = true;
      const blocks = closedFor(state, kept) === null ? await blocksOf(state, kept) : null;
      if (blocks === null) {
        if (
          state.one(
            sql`SELECT 1 AS held FROM ${TEXT} t JOIN ${ROW} r ON r.shown = t.n WHERE t.kept = ${kept.n} LIMIT 1`,
          )
        )
          unsearched.add(register);
        continue;
      }
      for (const block of blocks) {
        if (!canHold(filter.amount, block.amounts, byAmount) || !canHold(filter.days, block.days, byText)) continue;
        const bounds = order === "latest" ? block.days : block.amounts;
        const value = order === "as_filed" ? null : (bounds.within?.[1] ?? null);
        // Nothing in the block comes before this.
        const best = { value, register, part: kept.part, span: "~", file: kept.file ?? 0, line: 0, row: "" };
        looks.push({ kept, block, best });
      }
    }
  looks.sort((a, b) => first(a.best, b.best));

  let undetermined = false;
  const found: Found[] = [];
  for (const look of looks) {
    const { block, kept } = look;
    const worst = found[most]?.place;
    const isUnread = (filter.amount !== null && block.amounts.unread) || (filter.days !== null && block.days.unread);
    // The page is full, and nothing here can come before its last.
    if (worst !== undefined && first(look.best, worst) > 0 && (undetermined || !isUnread)) continue;
    const rows = rowsShown(state, look, standing);
    const cells = await cellsOf(
      state,
      rows.map(({ text }) => text),
    );
    for (const { row, text, span } of rows) {
      if (isKept.row(kept, text)) continue;
      const read = cells.get(text.n) ?? null;
      if (read === null) {
        unsearched.add(kept.register);
        continue;
      }
      const isMet = meets(filter, read);
      if (isMet === "undetermined") undetermined = true;
      if (isMet !== true) continue;
      const place: Place = {
        value: valueOf(order, read),
        register: kept.register,
        part: kept.part,
        span,
        file: text.file,
        line: text.fileLine,
        row: row.row,
      };
      if (from === null || first(from, place) < 0) found.push({ place, row });
    }
    found.sort((a, b) => first(a.place, b.place));
    found.length = Math.min(found.length, most + 1);
  }

  const page = found.slice(0, most);
  const rows = page.map(({ row }) => row);
  const all = await registerRows(await shelfFor(state, ctx, rows), rows);
  let [items, bytes] = [0, 0];
  for (const row of all) {
    bytes += bytesOf(row.latest);
    if (items > 0 && bytes > ROWS_ANSWER_MAX) break;
    items += 1;
  }
  const last = page[items - 1];
  if (isLeftOut && items === 0) return refuse("not_a_session");
  const { held } = useOf(state);
  return accept({
    items: all.slice(0, items),
    next: last !== undefined && found.length > items ? sealedAt(state, list, JSON.stringify(last.place)) : null,
    searched: can.map((register) => ({
      register,
      lastRead: held(ctx, register).held?.lastRead ?? null,
      by: state.importsSeen(ctx, register).map(({ parts, filter: by }) => ({ parts, filter: by })),
      others: "not_told" as const,
      unsearched: unsearched.has(register),
    })),
    cannot,
    undetermined,
    ...(isLeftOut ? { membersOnly: true as const } : {}),
  });
}
