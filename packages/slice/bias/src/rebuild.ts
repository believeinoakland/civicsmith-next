// What bias does over its own tables once a team's copy is put back: the key its positions are made under, which never
// leaves, is drawn anew. The pass over the work done under a lens begins again by itself.
import { type OwnerRebuild, sql } from "@civicsmith/kernel-store";
import type { Bias } from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { drawKey } from "./positions.ts";
import { BiasState } from "./state.ts";
import { DEBT, SET } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function biasRebuild(bias: Bias): OwnerRebuild {
  const state = BiasState.of(bias);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    rebuild: (): null => {
      // A purge of the only set leaves the debts, whose positions need the key as a set's do.
      const isNeeded = [SET, DEBT].some((table) => state.row(sql`SELECT 1 AS held FROM ${table} LIMIT 1`) !== null);
      if (isNeeded) state.write(null, (tx) => drawKey(state, tx));
      return null;
    },
  });
}
