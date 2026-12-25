// Expunging, and the tombstones it leaves. A tombstone holds what was removed from (table and key), the ground, the
// member, the instant and what the hold's check answered; the key is kept as the values it was given, each tagged where
// JSON alone would lose it.
import { canonicalJson, type Id, instantAt, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type {
  Actor,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldFound,
  HoldInPlace,
  HoldUnknown,
  NothingToExpunge,
  PackageName,
  PackageStore,
  Row,
  RowMalformed,
  Scope,
  SqlValue,
  TableDeclaration,
  TableName,
  TableUnreachable,
  Tombstone,
  Transaction,
} from "../contract.ts";
import { bytesOfHex, engineValue, hexOf } from "./engine.ts";
import { fullTextOf, holdsOwnRows } from "./fulltext.ts";
import { Answer } from "./holds.ts";
import { isActor } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { columnsOf, Handle, type StoreState, Tx, tombstonesOf, withPermit } from "./state.ts";
import { TableDecl } from "./tables.ts";
import { rowFits } from "./transactions.ts";

/** A key's value as JSON: a bigint as its digits and bytes as hexadecimal, each under a tag naming what it was. */
export function keyValueJson(value: SqlValue): JsonValue {
  if (typeof value === "bigint") return { bigint: value.toString() };
  if (value instanceof Uint8Array) return { bytes: hexOf(value) };
  return value;
}

/** The value `keyValueJson` wrote as the JSON given; any other JSON is a defect and throws. */
export function keyValueOf(json: JsonValue): SqlValue {
  if (json === null || typeof json === "number" || typeof json === "string") return json;
  if (typeof json === "object" && !Array.isArray(json)) {
    const tagged = json as { readonly [key: string]: JsonValue };
    if (typeof tagged.bigint === "string") return BigInt(tagged.bigint);
    if (typeof tagged.bytes === "string") return bytesOfHex(tagged.bytes);
  }
  throw new Error("a stored key holds a value no key was written with");
}

const said = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function groundComplete(ground: ExpungeGround): boolean {
  switch (ground.ground) {
    case "unlawful_to_hold":
    case "confidential":
      return true;
    case "court_order":
      return said(ground.order);
    case "lawful_demand":
      return said(ground.demandKind) && said(ground.demand);
    default:
      return false;
  }
}

// The ground as it is kept: its own fields and no other.
function groundOnly(ground: ExpungeGround): ExpungeGround {
  switch (ground.ground) {
    case "court_order":
      return { ground: ground.ground, order: ground.order };
    case "lawful_demand":
      return { ground: ground.ground, demandKind: ground.demandKind, demand: ground.demand };
    default:
      return { ground: ground.ground };
  }
}

// The columns an expunging's key may name: the table's declared key and the column naming its bundle, which identify
// rows and never hold their content. A table that declares neither cannot be expunged.
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const keyColumns = (table: TableDecl): readonly string[] =>
  table.bundleColumn === null ? table.key : [...table.key, table.bundleColumn];

/** Writes a tombstone in a scope, left in the project given. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function writeTombstone(
  state: StoreState,
  scope: Scope,
  project: string | null,
  { owner, table, key, ground, by, at, hold }: Tombstone,
): void {
  state.exec(
    `INSERT INTO ${tombstonesOf(scope)} (project, owner, table_name, key_json, ground_json, by_actor, at, hold_over, hold_stands) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    project,
    owner,
    table,
    canonicalJson(Object.fromEntries(Object.entries(key).map(([column, value]) => [column, keyValueJson(value)]))),
    canonicalJson(ground),
    by,
    at,
    hold.over.form === "bundle" ? hold.over.bundle : null,
    hold.stands === null ? null : Number(hold.stands),
  );
}

/** The grounds that reach a published edition: a court's order, which may name a document in one or one whole, and that
 *  material is unlawful to hold, on which a document alone is destroyed. On any other what was published stands, and a
 *  later edition states the correction. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
const REACHES_EDITIONS: readonly ExpungeGround["ground"][] = ["court_order", "unlawful_to_hold"];

// canon:2fvj3r — Expunging
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function expunge(
  tx: Transaction,
  table: TableDeclaration,
  key: Row,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Outcome<
  Tombstone,
  TableUnreachable | RowMalformed | GroundIncomplete | NothingToExpunge | HoldInPlace | HoldUnknown
> {
  const { root, handle } = Tx.of(tx);
  if (!isActor(by)) throw new TypeError("an expunging is a named member's act");
  const stands = handle.scope === "published" && !REACHES_EDITIONS.includes(ground.ground);
  if (!handle.owner.tables.includes(table) || stands) return refuse("table_unreachable");
  const state = handle.store;
  const answer = Answer.of(hold, state);
  const physical = handle.physical(table);
  const columns = Object.keys(key);
  const allowed = keyColumns(TableDecl.of(table)).filter((column) => columnsOf(state, physical).includes(column));
  if (columns.length === 0 || !rowFits(key, allowed)) return refuse("row_malformed");
  if (!groundComplete(ground)) return refuse("ground_incomplete");
  const indexes = fullTextOf(state, handle.owner, handle.scope);
  if (indexes.includes(physical) && !holdsOwnRows(state, physical)) return refuse("nothing_to_expunge");
  const where = columns.map((column) => `${column} IS ?`).join(" AND ");
  const values = columns.map((column) => engineValue(key[column] ?? null));
  const [found] = state.exec(`SELECT count(*) AS found FROM ${physical} WHERE ${where}`, ...values);
  if (Number(found?.found) === 0) return refuse("nothing_to_expunge");
  if (answer.over.form === "bundle") {
    const { bundleColumn } = TableDecl.of(table);
    const covered = bundleColumn !== null && columnsOf(state, physical).includes(bundleColumn);
    const [apart] = covered
      ? state.exec(
          `SELECT 1 AS apart FROM ${physical} WHERE ${where} AND ${bundleColumn} IS NOT ? LIMIT 1`,
          ...values,
          answer.over.bundle,
        )
      : [true];
    if (apart !== undefined) throw new TypeError("the hold was not asked of the bundle these rows belong to");
  }
  if (ground.ground === "confidential" && answer.stands !== false) {
    return refuse(answer.stands === null ? "hold_unknown" : "hold_in_place");
  }
  const kept: Row = Object.freeze(Object.fromEntries(columns.map((column) => [column, key[column] ?? null])));
  const tombstone: Tombstone = {
    owner: handle.owner.name,
    table: table.name,
    key: kept,
    ground: groundOnly(ground),
    by,
    at: instantAt(state.clock.now(), "millisecond"),
    hold: answer.found(),
  };
  withPermit(state, physical, "delete", () => state.exec(`DELETE FROM ${physical} WHERE ${where}`, ...values));
  writeTombstone(state, handle.scope, handle.project, tombstone);
  for (const index of indexes) root.remake.add(index);
  root.wrote = true;
  return accept(tombstone);
}

// The most tombstones one page holds, whatever limit is asked.
const PAGE_LIMIT = 1000;

// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function tombstones(
  store: PackageStore,
  after: number,
  limit: number,
): { readonly tombstones: readonly Tombstone[]; readonly next: number } {
  const handle = Handle.of(store);
  const page = readTombstones(handle.store, handle.scope, { project: handle.project }, after, limit);
  return { tombstones: page.tombstones, next: page.next };
}

// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function tombstonesFor(
  store: PackageStore,
  table: TableDeclaration,
  key: Row,
  after: number,
  limit: number,
): Outcome<{ readonly tombstones: readonly Tombstone[]; readonly next: number }, TableUnreachable | RowMalformed> {
  const handle = Handle.of(store);
  if (!handle.owner.tables.includes(table)) return refuse("table_unreachable");
  if (Object.keys(key).length === 0 || !rowFits(key, keyColumns(TableDecl.of(table)))) return refuse("row_malformed");
  const whose = { project: handle.project, within: { owner: handle.owner.name, table: table.name, key } };
  const page = readTombstones(handle.store, handle.scope, whose, after, limit);
  return accept({ tombstones: page.tombstones, next: page.next });
}

/** Whose tombstones a page is of: a project's (`null` for a scope of none), and of those, where a table is named, the
 *  ones in it whose key agrees with the one given. */
type Whose = {
  readonly project: string | null;
  readonly within?: { readonly owner: PackageName; readonly table: TableName; readonly key: Row };
};

// The texts a stored key may hold a value as: its own, and for a whole number also that of the other type it may have
// been given in, since `expunge` removes the same row by either.
function keyTexts(value: SqlValue): readonly [string, string] {
  const own = canonicalJson(keyValueJson(value));
  if (typeof value === "bigint") return [own, canonicalJson(Number(value))];
  return [own, Number.isSafeInteger(value) ? canonicalJson(keyValueJson(BigInt(value as number))) : own];
}

// The condition that a tombstone is one of those, and what it binds. A stored key's text is canonical, so a value's own
// text is compared, which tells a number from a text of its digits and a missing column from one that is null.
function conditionOf({ project, within }: Whose): {
  readonly text: string;
  readonly bound: readonly (string | null)[];
} {
  if (within === undefined) return { text: " AND project IS ?", bound: [project] };
  const held = Object.keys(within.key).map((column) => `key_json -> '$.${column}'`);
  const common = held.map((one) => `${one} IS NOT NULL`).join(" OR ");
  const agree = held.map((one) => `(${one} IS NULL OR ${one} IN (?, ?))`).join(" AND ");
  return {
    text: ` AND project IS ? AND owner = ? AND table_name = ? AND (${common}) AND ${agree}`,
    bound: [project, within.owner, within.table, ...Object.values(within.key).flatMap(keyTexts)],
  };
}

// What a tombstone's row keeps of the hold: the bundle it was asked of, none for the whole store, and the answer.
const holdOf = (row: Record<string, unknown>): HoldFound => ({
  over: row.hold_over === null ? { form: "whole" } : { form: "bundle", bundle: String(row.hold_over) as Id<string> },
  stands: row.hold_stands === null ? null : Number(row.hold_stands) === 1,
});

/** Reads a page of a scope's tombstones: those named, or `every` one; and whether more come after it. A position that
 *  is not a whole number of zero or more reads from the start; a limit that is not a positive whole number reads
 *  nothing. The project each was left in is answered beside it, in the same order. */
export function readTombstones(
  state: StoreState,
  scope: Scope,
  whose: Whose | "every",
  after: number,
  limit: number,
): {
  readonly tombstones: readonly Tombstone[];
  readonly projects: readonly (Id<string> | null)[];
  readonly next: number;
  readonly more: boolean;
} {
  const from = Number.isSafeInteger(after) && after > 0 ? after : 0;
  if (!Number.isSafeInteger(limit) || limit <= 0) return { tombstones: [], projects: [], next: from, more: false };
  const most = Math.min(limit, PAGE_LIMIT);
  const only = whose === "every" ? { text: "", bound: [] } : conditionOf(whose);
  const found = state.exec(
    `SELECT position, project, owner, table_name, key_json, ground_json, by_actor, at, hold_over, hold_stands FROM ${tombstonesOf(scope)} WHERE position > ?${only.text} ORDER BY position LIMIT ?`,
    from,
    ...only.bound,
    most + 1,
  );
  const rows = found.slice(0, most);
  const read = rows.map(
    (row): Tombstone => ({
      owner: String(row.owner) as PackageName,
      table: String(row.table_name) as TableName,
      key: Object.fromEntries(
        Object.entries(JSON.parse(String(row.key_json)) as Record<string, JsonValue>).map(([column, value]) => [
          column,
          keyValueOf(value),
        ]),
      ),
      ground: JSON.parse(String(row.ground_json)) as ExpungeGround,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Tombstone["at"],
      hold: holdOf(row),
    }),
  );
  const last = rows.at(-1);
  const projects = rows.map((row) => row.project as Id<string> | null);
  return {
    tombstones: read,
    projects,
    next: last === undefined ? from : Number(last.position),
    more: found.length > most,
  };
}
