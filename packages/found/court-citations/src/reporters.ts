// A reporter's spelling read against the held data: the reporters and editions it stands for, never narrowed to one.
import type { DataSource, ReporterEdition } from "../contract.ts";
import { asWritten, byFoldedSpacesAndPeriods, entriesFor, foldSpacesAndPeriods, sources } from "./held.ts";

export function dataSources(): readonly DataSource[] {
  return sources;
}

export function reporterFor(spelling: string): readonly ReporterEdition[] | null {
  if (typeof spelling !== "string") return null;
  const written = entriesFor(asWritten, spelling);
  if (written) return written;
  const folded = foldSpacesAndPeriods(spelling);
  return folded === "" ? null : (entriesFor(byFoldedSpacesAndPeriods, folded) ?? null);
}
