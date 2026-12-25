// How a copy that states no kind carries a table: it follows from the table's class, and from whether it can be rebuilt.
import type { ExportClass, ExportedTable, Scope } from "@civicsmith/kernel-store";
import type { TableStated } from "../contract.ts";

type Rows = TableStated & { readonly carried: "rows" };
type None = TableStated & { readonly carried: "none" };

/** Whether what is of a table of that class goes in such a copy. */
export const goes = (exportClass: unknown): exportClass is Rows["class"] =>
  exportClass === "exported" || exportClass === "administrators_only";

/** A table, by its class and what it is rebuilt from. */
export type Classed = { readonly exportClass: ExportClass; readonly derivedFrom: readonly string[] };

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export function carriedAs({
  exportClass,
  derivedFrom,
}: Classed): Pick<None, "carried" | "class"> | { readonly carried: "rows" | "rule"; readonly class: Rows["class"] } {
  if (!goes(exportClass)) return { carried: "none", class: exportClass };
  return { carried: derivedFrom.length > 0 ? "rule" : "rows", class: exportClass };
}

/** A declared table as an export states it. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function statedAs(scope: Scope, declared: ExportedTable): TableStated {
  const { owner, table, step, key, derivedFrom } = declared;
  const place = { scope, owner, table };
  const as = carriedAs(declared);
  if (as.carried === "none") return { ...place, ...as };
  if (as.carried === "rule") return { ...place, carried: "rule", class: as.class, derivedFrom };
  return { ...place, carried: "rows", class: as.class, step, key };
}
