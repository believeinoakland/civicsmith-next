// Purge: clearing the rows of declared tables, confirmed by the store's name and refused under a hold.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  HoldCheck,
  HoldCheckRegistered,
  HoldInPlace,
  HoldUnknown,
  NameMismatch,
  OneBundle,
  PackageName,
  PurgeReport,
  Scope,
  Store,
  StoreName,
  TableName,
  WholeStore,
} from "../contract.ts";
import { fullTextOf, holdsOwnRows, makeAgain } from "./fulltext.ts";
import { accept, refuse } from "./outcome.ts";
import { physicalName, prepare, SCOPES, StoreState, tableExists, withPermit } from "./state.ts";
import { TableDecl } from "./tables.ts";

// canon:6v3f9w — Nothing named in a litigation hold is purged
export function registerHoldCheck(store: Store, check: HoldCheck): Outcome<true, HoldCheckRegistered> {
  const state = StoreState.of(store);
  if (state.holdCheck !== null) return refuse("hold_check_registered");
  state.holdCheck = check;
  return accept(true);
}

// Asks the registered check, answering `null` for no check, a check that fails, or any answer but a boolean.
async function holdStands(state: StoreState, target: WholeStore | OneBundle): Promise<boolean | null> {
  if (state.holdCheck === null) return null;
  try {
    const answer = await state.holdCheck(target);
    return typeof answer === "boolean" ? answer : null;
  } catch {
    return null;
  }
}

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
  target: WholeStore | OneBundle,
): Promise<Outcome<PurgeReport, NameMismatch | HoldInPlace | HoldUnknown>> {
  const state = StoreState.of(store);
  if (confirm !== state.name) return refuse("name_mismatch");
  const whole = target.form === "whole";
  if (!whole && (target.form !== "bundle" || typeof target.bundle !== "string" || target.bundle === "")) {
    throw new TypeError("a purge's target is the whole store or one bundle");
  }
  const held = await holdStands(state, target);
  if (held === null) return refuse("hold_unknown");
  if (held) return refuse("hold_in_place");
  const bundle = target.form === "bundle" ? target.bundle : null;
  prepare(state);
  const counts = state.engine.transactionSync(() => {
    const cleared: { owner: PackageName; table: TableName; cleared: number }[] = [];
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
            withPermit(state, physical, "delete", () => state.exec(`DELETE FROM ${physical}${where}`, ...bindings));
          }
        }
        cleared.push({ owner: entry.name, table: table.name, cleared: count });
      }
      for (const scope of touched) for (const index of indexes.get(scope) ?? []) makeAgain(state, index);
    }
    return cleared;
  });
  return accept({ form: target.form, counts });
}
