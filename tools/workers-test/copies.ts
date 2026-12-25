// Puts everything one case's store keeps into a new and empty one, as a team's copy is put back, so that a package that
// rebuilds tables of its own afterwards is tried over rows its own acts wrote. `kernel/store` is tested with this tool,
// so the tool takes its contract as a value and does not depend on it.

import assert from "node:assert/strict";

/** The items of `kernel/store`'s contract used here, typed no more closely than the use needs. */
type StoreContract = Readonly<
  Record<
    | "nameExporter"
    | "exportTables"
    | "exportRows"
    | "exportTombstones"
    | "exportIdFloors"
    | "nameRestorer"
    | "isNewCopy"
    | "openRestoration"
    | "restoreRows"
    | "restoreTombstones"
    | "closeRestoration",
    (...args: never[]) => unknown
  >
>;

type Rows = readonly Readonly<Record<string, unknown>>[];
type Table = {
  readonly scope: string;
  readonly owner: string;
  readonly table: string;
  readonly exportClass: string;
  readonly step: number;
  readonly derivedFrom: readonly string[];
};

/** What every declared table holds, the rows that never leave included, by `scope/package/table`. */
export type Held = Readonly<Record<string, readonly string[]>>;

/** A store's copy: what an export of it carries, and what every table held as it was taken. */
export type Taken = {
  readonly tables: readonly Table[];
  readonly rows: Readonly<Record<string, Rows>>;
  readonly markers: Readonly<Record<string, readonly unknown[]>>;
  readonly floors: unknown;
  readonly held: Held;
};

/** What a package's contract offers to be done over its own tables once a copy is put back. */
type Rebuild = { readonly owner: string; readonly rebuild: (after: string | null) => string | null };

const SCOPES = ["head", "corpus", "meaning", "project", "published"] as const;
const PAGE = 1000;

type Call = (...args: unknown[]) => unknown;
const contract = (store: StoreContract) => store as unknown as Readonly<Record<keyof StoreContract, Call>>;

function value<T>(outcome: unknown): T {
  const { ok, value: held } = outcome as { readonly ok: boolean; readonly value?: T };
  assert.ok(ok, `refused: ${JSON.stringify(outcome)}`);
  return held as T;
}

const nameOf = ({ scope, owner, table }: Table): string => `${scope}/${owner.slice(owner.indexOf("/") + 1)}/${table}`;

/** A row as text, whatever its values, so that two are compared. */
const textOf = (row: object): string =>
  JSON.stringify(row, (_, held: unknown) =>
    held instanceof ArrayBuffer ? [...new Uint8Array(held)] : typeof held === "bigint" ? String(held) : held,
  );

function heldIn(state: DurableObjectState, tables: readonly Table[]): Held {
  const held = tables.map((table) => {
    const name = nameOf(table);
    const rows = state.storage.sql.exec(`SELECT * FROM ${name.replaceAll("/", "__").replaceAll("-", "_")}`).toArray();
    return [name, rows.map(textOf).sort()] as const;
  });
  return Object.fromEntries(held);
}

/** Takes the case's object, and returns what every table a package declared holds, the rows that never leave included. */
export function holding(state: DurableObjectState): Held {
  const names = state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").toArray();
  const held = names
    .map(({ name }) => String(name))
    .filter((name) => SCOPES.some((scope) => name.startsWith(`${scope}__`)))
    .map((name) => [name, state.storage.sql.exec(`SELECT * FROM ${name}`).toArray().map(textOf).sort()] as const);
  return Object.fromEntries(held);
}

/** Takes `kernel/store`, the case's object, its open store and the package to name as the exporter, and returns the
 *  copy an export of that store would carry, with what every table held. A store takes one exporter, so it is asked
 *  once of each. */
export function takeCopy(store: StoreContract, state: DurableObjectState, database: object, by: string): Taken {
  const its = contract(store);
  const exporter = value(its.nameExporter(database, by));
  const tables = SCOPES.flatMap((scope) =>
    (its.exportTables(exporter, scope) as readonly Omit<Table, "scope">[]).map((table) => ({ ...table, scope })),
  );
  const rows: Record<string, Rows> = {};
  for (const table of tables) {
    if (["never", "leaves_locked"].includes(table.exportClass) || table.derivedFrom.length > 0) continue;
    const all: Rows[number][] = [];
    for (let after: string | null = null; ; ) {
      const page: { readonly rows: Rows; readonly next: string | null } = value(
        its.exportRows(exporter, table.scope, table.owner, table.table, after, PAGE),
      );
      all.push(...page.rows);
      after = page.next;
      if (after === null) break;
    }
    rows[nameOf(table)] = all;
  }
  const markers = SCOPES.map((scope) => {
    const page: { readonly tombstones: readonly unknown[]; readonly next: number | null } = value(
      its.exportTombstones(exporter, scope, 0, PAGE),
    );
    assert.equal(page.next, null, `more than ${PAGE} markers`);
    return [scope, page.tombstones] as const;
  });
  return {
    tables,
    rows,
    markers: Object.fromEntries(markers),
    floors: its.exportIdFloors(exporter),
    held: heldIn(state, tables),
  };
}

/** Takes `kernel/store`, the new store its packages were started over, the package to name as the restorer and a copy,
 *  and puts the copy back, asserting that starting the packages left the store new. */
export function putBack(store: StoreContract, database: object, by: string, taken: Taken): void {
  const its = contract(store);
  const restorer = value(its.nameRestorer(database, by));
  const tables = taken.tables.filter((table) => taken.rows[nameOf(table)] !== undefined);
  assert.equal(its.isNewCopy(restorer, tables), true, "starting the packages leaves every table that travels empty");
  const plan = tables.map(({ scope, owner, table, step }) => ({ scope, owner, table, step }));
  value(its.openRestoration(restorer, plan, taken.floors));
  const by_ = { producedBy: { component: by, version: "0.1.0" }, actor: "operator" };
  for (const { step: _, ...table } of plan) {
    const rows = taken.rows[nameOf(table as Table)] ?? [];
    for (let page = 0; page * PAGE < rows.length; page += 1)
      value(its.restoreRows(restorer, by_, table, page, rows.slice(page * PAGE, (page + 1) * PAGE)));
  }
  for (const [scope, markers] of Object.entries(taken.markers))
    value(its.restoreTombstones(restorer, by_, scope, 0, markers));
  while (value(its.closeRestoration(restorer)) !== true);
}

/** Does a rebuild to its end, and returns how many calls it took. */
export function rebuilt({ owner, rebuild }: Rebuild): number {
  let calls = 1;
  for (let after = rebuild(null); after !== null; after = rebuild(after))
    assert.ok(++calls < 10_000, `the rebuild of ${owner} does not end`);
  return calls;
}

/** Takes the case's object and the copy put back in it, and returns the tables that hold other rows now than they did
 *  as the copy was taken, by `scope/package/table`. */
export function differing(state: DurableObjectState, { tables, held }: Taken): readonly string[] {
  const now = heldIn(state, tables);
  return Object.keys(held).filter((name) => held[name]?.join("\n") !== now[name]?.join("\n"));
}
