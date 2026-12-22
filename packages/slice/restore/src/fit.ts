// What a copy's tables are to this Civicsmith's: which cannot be put back, which come back empty, and which are.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { RestorableTable, RestoredTable } from "@civicsmith/kernel-store";
import type { ExportManifest, TableStated } from "@civicsmith/slice-export";
import type { CopyRead, Misfit, NotCarried, TableAt } from "../contract.ts";

const keyOf = ({ scope, owner, table }: TableAt): string => `${scope} ${owner} ${table}`;
const placeOf = ({ scope, owner, table }: TableAt): TableAt => ({ scope, owner, table });

type Carried = TableStated & { readonly carried: "rows" };

/** The tables whose rows a copy carries. */
export const carriedBy = (manifest: ExportManifest): readonly Carried[] =>
  manifest.tables.filter((table) => table.carried === "rows");

function misfitOf(stated: TableStated, own: RestorableTable | undefined): Misfit | null {
  if (stated.carried === "rows") {
    if (own === undefined) return "table_unknown";
    return own.derivedFrom.length === 0 && stated.step > own.step ? "table_newer" : null;
  }
  const isKept = own !== undefined && own.exportClass !== "never" && own.derivedFrom.length === 0;
  return stated.carried === "rule" && isKept ? "table_not_rebuilt" : null;
}

/** Whether a table whose rows never leave is given some of them again by its owner. */
type InPart = (table: RestorableTable) => boolean;

// Why a table that fits comes back empty or in part, or `null` for one that holds rows again, put back or rebuilt.
function lackOf({ carried }: TableStated, own: RestorableTable | undefined, inPart: InPart): NotCarried | null {
  if (carried === "rows" || (own !== undefined && own.derivedFrom.length > 0)) return null;
  if (own === undefined) return carried === "none" ? "never_leaves" : null;
  if (own.exportClass !== "never") return "withheld";
  return inPart(own) ? "in_part" : "never_leaves";
}

const carriedHere = ({ exportClass, derivedFrom }: RestorableTable): TableStated["carried"] =>
  exportClass === "never" ? "none" : derivedFrom.length > 0 ? "rule" : "rows";

/** Whether a copy states every table this Civicsmith declares, each carried as it would be here and of its class. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export function isStatedAlike(manifest: ExportManifest, own: readonly RestorableTable[]): boolean {
  const stated = new Map(manifest.tables.map((table) => [keyOf(table), table]));
  return own.every((table) => {
    const found = stated.get(keyOf(table));
    return found?.carried === carriedHere(table) && found.class === table.exportClass;
  });
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function fitOf(
  manifest: ExportManifest,
  own: readonly RestorableTable[],
  inPart: InPart,
): Pick<CopyRead, "misfits" | "empty"> {
  const here = new Map(own.map((table) => [keyOf(table), table]));
  const seen = new Set<string>();
  const misfits: { -readonly [K in keyof CopyRead["misfits"][number]]: CopyRead["misfits"][number][K] }[] = [];
  const empty: { -readonly [K in keyof CopyRead["empty"][number]]: CopyRead["empty"][number][K] }[] = [];
  for (const stated of manifest.tables) {
    const key = keyOf(stated);
    const why = seen.has(key) ? "table_repeated" : misfitOf(stated, here.get(key));
    seen.add(key);
    if (why !== null) {
      misfits.push({ ...placeOf(stated), why });
      continue;
    }
    const lack = lackOf(stated, here.get(key), inPart);
    if (lack !== null) empty.push({ ...placeOf(stated), why: lack });
  }
  for (const table of own)
    if (!seen.has(keyOf(table)) && table.derivedFrom.length === 0) empty.push({ ...placeOf(table), why: "unstated" });
  return { misfits, empty };
}

/** The tables whose rows are written here: all the copy carries but those rebuilt here from others. */
export function planOf(manifest: ExportManifest, own: readonly RestorableTable[]): readonly RestoredTable[] {
  const rebuilt = new Set(own.filter((table) => table.derivedFrom.length > 0).map(keyOf));
  return carriedBy(manifest)
    .filter((table) => !rebuilt.has(keyOf(table)))
    .map((table) => ({ ...placeOf(table), step: table.step }));
}

// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const readOf = (
  manifest: ExportManifest,
  fingerprint: Sha256Hex,
  own: readonly RestorableTable[],
  inPart: InPart,
): CopyRead => ({
  export: manifest.export,
  team: manifest.team,
  fingerprint,
  began: manifest.began,
  made: manifest.made,
  counts: manifest.counts,
  ...fitOf(manifest, own, inPart),
  leftOut: manifest.leftOut ?? null,
});
