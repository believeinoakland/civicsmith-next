// The one reader of locked copies, for the package that takes them out for a lawyer (rule: locked copies, in the contract).
// A package holds no database handle, so that only the composition root can name one, and nobody can make one up.
import { type Id, type Instant, instantAt, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { LockedCopy, LockedReader, LockedReaderNamed, LockedRemoval, PackageName, Store } from "../contract.ts";
import { bytesOfAll, rowOf } from "./engine.ts";
import { areMade, FILES, IDS, keepsAnswers, LOCKED, ROWS, VALUES } from "./locks.ts";
import { accept, refuse } from "./outcome.ts";
import { StoreState } from "./state.ts";
import { type Kept, keptTables } from "./watch.ts";

type Told = Parameters<typeof nameLockedReader>[2];

class ReaderState {
  readonly #brand = true;
  readonly store: StoreState;
  readonly told: Told;

  constructor(store: StoreState, told: Told) {
    this.store = store;
    this.told = Object.freeze(told.map((one) => Object.freeze({ ...one })));
    Object.freeze(this);
  }

  static of(value: LockedReader): ReaderState {
    if (typeof value !== "object" || value === null || !(#brand in value))
      throw new TypeError("not a reader of locked copies");
    return value as unknown as ReaderState;
  }
}

// canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
export function nameLockedReader(
  store: Store,
  consumer: PackageName,
  told: readonly { readonly owner: PackageName; readonly table: string }[],
): Outcome<LockedReader, LockedReaderNamed, { readonly heldBy?: PackageName }> {
  const state = StoreState.of(store);
  if (state.lockedReader !== null) return refuse("locked_reader_named", { heldBy: state.lockedReader });
  state.lockedReader = consumer;
  return accept(new ReaderState(state, told) as unknown as LockedReader);
}

const PAGE_ROWS = 1000;
const PAGE_BYTES = 256 * 1024;
const mostOf = (limit: number): number => (Number.isSafeInteger(limit) && limit > 0 ? Math.min(limit, PAGE_ROWS) : 0);
const fromOf = (after: number): number => (Number.isSafeInteger(after) && after > 0 ? after : 0);

export function lockedRemovals(
  reader: LockedReader,
  from: Instant,
  after: number,
  limit: number,
): { readonly removals: readonly LockedRemoval[]; readonly next: number } {
  const { store: state } = ReaderState.of(reader);
  if (!areMade(state)) return { removals: [], next: fromOf(after) };
  // Written as the copies' own instants are, so that the two compare as text. One of a commit still open has none yet.
  const since = instantAt(Date.parse(from), "millisecond");
  const rows = state.exec(
    `SELECT n, at, project, ${keepsAnswers(state) ? "told" : "NULL AS told"} FROM ${LOCKED} WHERE n > ? AND at >= ? ORDER BY n LIMIT ?`,
    fromOf(after),
    since,
    mostOf(limit),
  );
  const removals = rows.map(
    ({ n, at, project, told }): LockedRemoval => ({
      removal: Number(n),
      at: String(at) as Instant,
      project: project as Id<string> | null,
      ids: state.exec(`SELECT DISTINCT id FROM ${IDS} WHERE removal = ?`, Number(n)).map(({ id }) => String(id)),
      files: state
        .exec(`SELECT DISTINCT digest, whose FROM ${FILES} WHERE removal = ?`, Number(n))
        .map(({ digest, whose }) => ({ digest: String(digest) as Sha256Hex, of: String(whose) })),
      // Only a 0 or a -1 is a "No". An empty one, or a table that has no such column, counts by itself.
      told: told === 0 || told === -1 ? null : Number(told ?? n),
    }),
  );
  return { removals, next: removals.at(-1)?.removal ?? fromOf(after) };
}

export function lockedRows(
  reader: LockedReader,
  removal: number,
  after: number,
  limit: number,
): { readonly rows: readonly LockedCopy[]; readonly next: number } {
  const { store: state, told } = ReaderState.of(reader);
  const rows: LockedCopy[] = [];
  let next = fromOf(after);
  if (!areMade(state)) return { rows, next };
  const tables = new Map(keptTables(state).map((kept) => [kept.physical, kept]));
  // What a package keeps to itself may be a secret of its own, so its values are never given unasked.
  const isTold = ({ entry, table }: Kept): boolean =>
    table.exportClass !== "never" || told.some((one) => one.owner === entry.name && one.table === table.name);
  const found = state.exec(
    `SELECT n, table_name FROM ${ROWS} WHERE removal = ? AND n > ? ORDER BY n LIMIT ?`,
    removal,
    next,
    mostOf(limit),
  );
  let bytes = 0;
  for (const { n, table_name } of found) {
    const kept = tables.get(String(table_name));
    const from =
      kept === undefined
        ? null
        : { owner: kept.entry.name, table: kept.table.name, exportClass: kept.table.exportClass };
    const columns = `FROM ${VALUES} WHERE copied = ? ORDER BY rowid`;
    const key = state
      .exec(`SELECT column_name, is_key ${columns}`, Number(n))
      .flatMap(({ column_name, is_key }) => (Number(is_key) === 1 ? [String(column_name)] : []));
    const values =
      kept === undefined || !isTold(kept)
        ? null
        : Object.fromEntries(
            state.exec(`SELECT column_name, value ${columns}`, Number(n)).map((raw) => {
              const { column_name, value = null } = rowOf(raw);
              return [String(column_name), value];
            }),
          );
    bytes += values === null ? 0 : bytesOfAll(Object.values(values));
    if (rows.length > 0 && bytes > PAGE_BYTES) break;
    rows.push({ from, key, values });
    next = Number(n);
  }
  return { rows, next };
}
