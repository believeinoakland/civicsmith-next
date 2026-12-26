// What the cases bring in: a register's file as its source serves it, and an import of it begun, or read to its end.
import assert from "node:assert/strict";
import type { RegisterRead, RowFilter } from "@civicsmith/slice-registers";
import type { World } from "@civicsmith/world";
import {
  type ImportPlan,
  importRegister,
  imports,
  type PartSettled,
  planImport,
  type RegisterImport,
} from "../../contract.ts";
import { EVERY, importingOf, PART } from "./world.ts";

export const AT = "https://records.example.gov/contributions.csv";
export const HEAD = "Contributor,Amount,Filing ID\n";
export const csv = (...rows: readonly string[]): string => `${HEAD}${rows.map((row) => `${row}\n`).join("")}`;
export const ADA = "Ada Lane,100.00,F-1";
export const BEN = "Ben Stone,50.00,F-2";
export const CID = "Cid Moor,75.00,F-3";
export const yearOf = (year: number) =>
  ({ covers: "period", period: { unit: "year", start: `${year}-01-01`, end: `${year}-12-31` } }) as const;
export const yearIs = (year: number): PartSettled => ({ part: PART, covers: yearOf(year), date: null, standing: null });

export type Asked = {
  readonly filter?: Partial<RowFilter>;
  readonly year?: number;
  readonly project?: string;
  readonly document?: string;
  readonly who?: string;
  readonly reason?: string;
  readonly settled?: PartSettled;
};
export const plans = (w: World, read: RegisterRead, asked: Asked): Promise<ImportPlan> =>
  w.done(asked.who ?? "ann", planImport, {
    register: read.register as string,
    parts: null,
    filter: { ...EVERY, ...asked.filter },
    from: asked.document === undefined ? { at: "source" } : { at: "document", document: asked.document },
    for: asked.project === undefined ? "team" : { project: asked.project },
    stated: [asked.settled ?? yearIs(asked.year ?? 2024)],
    by: "estimate",
  });
export const begins = async (w: World, read: RegisterRead, asked: Asked = {}) => {
  const { plan } = await plans(w, read, asked);
  const confirmed = [{ part: PART, covers: yearOf(asked.year ?? 2024) }];
  return w.done(asked.who ?? "ann", importRegister, { plan, confirmed, reason: asked.reason ?? null });
};
export const importOf = async (w: World, one: RegisterImport, who = "ann"): Promise<RegisterImport> => {
  const { items } = await w.done(who, imports, {
    register: null,
    project: null,
    watched: false,
    after: null,
    limit: 50,
  });
  const found = items.find((held) => held.import === one.import);
  assert.ok(found, "the import isn't listed");
  return found;
};
/** An import begun and read to its end. */
export const broughtIn = async (w: World, read: RegisterRead, asked: Asked = {}): Promise<RegisterImport> => {
  const { import: begun } = await begins(w, read, asked);
  await w.settle();
  return importOf(w, begun, asked.who);
};

/** Runs what is due, or an act, but that the program is stopped right after the package's nth write, and answers how many
 *  it made. */
export async function stopsAfter(
  w: World,
  nth: number,
  act: () => Promise<unknown> = () => w.settle(),
): Promise<number> {
  const ours = importingOf(w) as unknown as { transact: (...given: readonly unknown[]) => unknown };
  const plain = ours.transact.bind(ours);
  let writes = 0;
  ours.transact = (...given) => {
    const made = plain(...given);
    writes += 1;
    if (writes === nth) throw new Error("stopped");
    return made;
  };
  await act().catch(() => undefined);
  ours.transact = plain;
  return writes;
}

/** One of this package's tables, as the store names it. */
export const tableNamed = (state: DurableObjectState, table: string): string => {
  const like = `%register_imports%${table}`;
  const [row] = state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ? ORDER BY length(name) LIMIT 1", like)
    .toArray();
  return String(row?.name ?? assert.fail(`no table ${table}`));
};
