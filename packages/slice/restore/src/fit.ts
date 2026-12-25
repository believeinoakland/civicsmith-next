// What a copy's tables are to this Civicsmith's: which cannot be put back, which come back empty, and which are.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { RestorableTable, RestoredTable } from "@civicsmith/kernel-store";
import {
  carriedAs,
  type ExportManifest,
  kindOf,
  lacksOf,
  type TableStated,
  type TeamCopyKind,
} from "@civicsmith/slice-export";
import type { CopyRead, Misfit, NotCarried, TableAt } from "../contract.ts";

const keyOf = ({ scope, owner, table }: TableAt): string => `${scope} ${owner} ${table}`;
const placeOf = ({ scope, owner, table }: TableAt): TableAt => ({ scope, owner, table });

type Carried = TableStated & { readonly carried: "rows" };

/** The tables whose rows a copy carries. */
export const carriedBy = (manifest: ExportManifest): readonly Carried[] =>
  manifest.tables.filter((table) => table.carried === "rows");

/** Whether a table's rows leave only locked. */
const isOnlyLocked = (own: RestorableTable | undefined): boolean => own?.exportClass === "leaves_locked";

// A copy that states such a table in any way but as withheld would bring its rows, or its markers' keys, in the open.
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:xvmk0h — A source's records are exempt from purge and never leak
// Nobody here could read what a complete copy's parts hold of a table that isn't kept here, and every part with a row of
// it would stay closed until an update, so such a copy waits as one with open rows of it does.
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function misfitOf(kind: TeamCopyKind, stated: TableStated, own: RestorableTable | undefined): Misfit | null {
  if (own === undefined && kind === "complete" && stated.class === "leaves_locked") return "table_unknown";
  if (isOnlyLocked(own) && stated.carried !== "none") return "table_only_locked";
  if (stated.carried === "rows") {
    if (own === undefined) return "table_unknown";
    return own.derivedFrom.length === 0 && stated.step > own.step ? "table_newer" : null;
  }
  const isKept = own !== undefined && carriedAs(own).carried === "rows";
  return stated.carried === "rule" && isKept ? "table_not_rebuilt" : null;
}

/** Whether a table whose rows never leave is given some of them again by its owner. */
type InPart = (table: RestorableTable) => boolean;

// Why a table that fits comes back empty or in part, or `null` for one that holds rows again, put back or rebuilt.
// A complete copy holds in its parts the tables it states to leave only locked, and no other, whatever class one has here.
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
function lackOf(
  kind: TeamCopyKind,
  stated: TableStated,
  own: RestorableTable | undefined,
  inPart: InPart,
): NotCarried | null {
  if (own !== undefined && own.derivedFrom.length > 0) return null;
  if (kind === "complete" && stated.class === "leaves_locked") return "kept_closed";
  if (isOnlyLocked(own)) return kind === "complete" ? "withheld" : "only_locked";
  if (stated.carried === "rows") return null;
  if (own === undefined) {
    if (stated.carried === "rule") return null;
    return stated.class === "leaves_locked" ? "only_locked" : "never_leaves";
  }
  if (carriedAs(own).carried !== "none") return "withheld";
  return inPart(own) ? "in_part" : "never_leaves";
}

/** Whether a copy states every table this Civicsmith declares, each carried as it would be here and of its class. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export function isStatedAlike(manifest: ExportManifest, own: readonly RestorableTable[]): boolean {
  const stated = new Map(manifest.tables.map((table) => [keyOf(table), table]));
  return own.every((table) => {
    const found = stated.get(keyOf(table));
    return found?.carried === carriedAs(table).carried && found.class === table.exportClass;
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
  const kind = kindOf(manifest);
  const misfits: { -readonly [K in keyof CopyRead["misfits"][number]]: CopyRead["misfits"][number][K] }[] = [];
  const empty: { -readonly [K in keyof CopyRead["empty"][number]]: CopyRead["empty"][number][K] }[] = [];
  for (const stated of manifest.tables) {
    const key = keyOf(stated);
    const why = seen.has(key) ? "table_repeated" : misfitOf(kind, stated, here.get(key));
    seen.add(key);
    if (why !== null) {
      misfits.push({ ...placeOf(stated), why });
      continue;
    }
    const lack = lackOf(kind, stated, here.get(key), inPart);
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
  kind: kindOf(manifest),
  team: manifest.team,
  fingerprint,
  began: manifest.began,
  made: manifest.made,
  counts: manifest.counts,
  ...fitOf(manifest, own, inPart),
  leftOut: manifest.leftOut ?? null,
  lacks: lacksOf(manifest),
  signed: manifest.signed ?? null,
});
