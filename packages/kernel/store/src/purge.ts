// Purge: clearing the rows of declared tables, confirmed by the store's name and refused under a hold.
import { type Accepted, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type {
  HoldInPlace,
  HoldUnknown,
  NameMismatch,
  OneBundle,
  PackageName,
  PackageStore,
  PurgeReport,
  Scope,
  Store,
  StoreName,
  TableName,
  WholeStore,
} from "../contract.ts";
import { fullTextOf, holdsOwnRows, makeAgain } from "./fulltext.ts";
import { onAnswer, targetOf } from "./holds.ts";
import { clearLocked } from "./locks.ts";
import { accept, refuse } from "./outcome.ts";
import { Handle, physicalName, prepare, purgesOf, SCOPES, StoreState, tableExists, withPermit } from "./state.ts";
import { TableDecl } from "./tables.ts";
import { noteWrite } from "./watch.ts";

// Every declared table is reported, an exempt one and one with no bundle column as cleared of none; a table kept in
// every scope is reported once, with the rows cleared in all of them. A package's full-text tables are made again where
// its rows were cleared, and in a whole-store purge always, since a row its package deleted before may have left its
// words there. An index over another table's rows holds none of its own to clear.
// canon:0c6kn6 — Purge
// canon:a19qth — Purge clears declared tables only, and names the store it clears
// canon:6v3f9w — Nothing named in a litigation hold is purged
export async function purge(
  store: Store,
  confirm: StoreName,
  given: WholeStore | OneBundle,
): Promise<Outcome<PurgeReport, NameMismatch | HoldInPlace | HoldUnknown>> {
  const state = StoreState.of(store);
  if (confirm !== state.name) return refuse("name_mismatch");
  const target = targetOf(given);
  return onAnswer(state, target, (stands) => {
    if (stands === null) return refuse("hold_unknown");
    return stands ? refuse("hold_in_place") : clear(state, target);
  });
}

function clear(state: StoreState, target: WholeStore | OneBundle): Accepted<PurgeReport> {
  const whole = target.form === "whole";
  const bundle = target.form === "bundle" ? target.bundle : null;
  prepare(state);
  const counts = state.engine.transactionSync(() => {
    const cleared: { owner: PackageName; table: TableName; cleared: number }[] = [];
    const lost = new Map<Scope, { owner: PackageName; table: TableName }[]>();
    for (const entry of state.bound) {
      const scopes = entry.scope === "every" ? SCOPES : [entry.scope];
      const indexes = new Map(scopes.map((scope) => [scope, fullTextOf(state, entry, scope)]));
      const touched = new Set<Scope>(whole ? scopes : []);
      for (const declared of entry.tables) {
        const table = TableDecl.of(declared);
        let count = 0;
        const column = whole ? null : table.bundleColumn;
        if (table.purge === "clear" && (whole || column !== null)) {
          for (const scope of scopes) {
            const physical = physicalName(scope, entry.name, table.name);
            if (!tableExists(state, physical)) continue;
            if (indexes.get(scope)?.includes(physical) && !holdsOwnRows(state, physical)) continue;
            const where = column === null ? "" : ` WHERE ${column} IS ?`;
            const bindings = column === null ? [] : [bundle];
            const [row] = state.exec(`SELECT count(*) AS n FROM ${physical}${where}`, ...bindings);
            const held = Number(row?.n);
            if (held === 0) continue;
            count += held;
            touched.add(scope);
            lost.set(scope, [...(lost.get(scope) ?? []), { owner: entry.name, table: table.name }]);
            withPermit(state, physical, "delete", () => state.exec(`DELETE FROM ${physical}${where}`, ...bindings));
            noteWrite(state, physical);
          }
        }
        cleared.push({ owner: entry.name, table: table.name, cleared: count });
      }
      for (const scope of touched) for (const index of indexes.get(scope) ?? []) makeAgain(state, index);
    }
    if (whole) clearLocked(state);
    const at = instantAt(state.clock.now(), "millisecond");
    for (const scope of whole ? SCOPES : lost.keys()) {
      state.exec(
        `INSERT INTO ${purgesOf(scope)} (form, at, cleared) VALUES (?, ?, ?)`,
        target.form,
        at,
        JSON.stringify(lost.get(scope) ?? []),
      );
    }
    return cleared;
  });
  return accept({ form: target.form, counts });
}

// canon:0c6kn6 — Purge
export function lastWholePurge(store: PackageStore): Instant | null {
  const { store: state, scope } = Handle.of(store);
  const [last] = state.exec(`SELECT at FROM ${purgesOf(scope)} WHERE form = 'whole' ORDER BY position DESC LIMIT 1`);
  return last === undefined ? null : (String(last.at) as Instant);
}

// Each purge that changed a scope left one row there, which nothing removes.
// canon:0c6kn6 — Purge
export function purgesSoFar(store: PackageStore): number {
  const { store: state, scope } = Handle.of(store);
  const [held] = state.exec(`SELECT count(*) AS n FROM ${purgesOf(scope)}`);
  return Number(held?.n);
}
