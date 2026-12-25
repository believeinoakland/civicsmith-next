// How an edition stands, as the docket says: whether it is deleted, and what a court order withholds from it now; and the
// facts of one that stands.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import {
  deletionsOf,
  type EditionRef,
  type EntryRef,
  type OrderRef,
  orderOverFiles,
  withheldIn,
} from "@civicsmith/slice-public-docket";
import { type Kernel, text, wholeOrNull } from "./kernel.ts";
import { covers } from "./paths.ts";
import { EDITIONS } from "./tables.ts";
import { factsOf, textOf } from "./texts.ts";

/** The docket entry that deleted an edition, or `null` for one that stands. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export const deletedBy = (kernel: Kernel, at: EditionRef): EntryRef | null =>
  deletionsOf(kernel.start.docket, at).whole?.by ?? null;

/** The facts of a published edition as it was signed, or `null` for one not published, or deleted since. */
export function documentAt(kernel: Kernel, at: EditionRef): CaseDocument | null {
  const row = kernel.one(sql`SELECT document FROM ${EDITIONS} WHERE case_id = ${at.case} AND edition = ${at.edition}`);
  return row === null || deletedBy(kernel, at) !== null ? null : factsOf(textOf(kernel, text(row, "document")));
}

export const newestOf = (kernel: Kernel, of: Id<"CASE">): number | null => {
  const row = kernel.one(sql`SELECT max(edition) AS newest FROM ${EDITIONS} WHERE case_id = ${of}`);
  return row === null ? null : wholeOrNull(row, "newest");
};

/** One thing withheld from an edition now. */
export type Standing = ReturnType<typeof withheldIn>[number];

/** Everything an order withholds from an edition now, the earliest order first. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export const withheldFrom = (kernel: Kernel, at: EditionRef): readonly Standing[] =>
  withheldIn(kernel.start.docket, at);

/** The order that withholds the whole of an edition's text, or `null`. */
export const wholeWithheldBy = (standing: readonly Standing[]): OrderRef | null =>
  standing.find(({ reached }) => reached === "edition" || reached === "text")?.withholding.by ?? null;

/** The order that withholds what stands at a path of an edition's text, or `null`. */
export const withheldAt = (standing: readonly Standing[], path: string): OrderRef | null =>
  wholeWithheldBy(standing) ??
  standing.find(({ withholding: { at } }) => at !== null && covers(at, path))?.withholding.by ??
  null;

/** The order that withholds any part of what stands at a path, or `null`. */
export const withheldWithin = (standing: readonly Standing[], path: string): OrderRef | null =>
  withheldAt(standing, path) ??
  standing.find(({ withholding: { at } }) => at !== null && covers(path, at))?.withholding.by ??
  null;

/** The order that withholds the first of some files, wherever it is carried, or `null`. */
export const filesWithheldBy = (kernel: Kernel, files: readonly Sha256Hex[]): OrderRef | null =>
  orderOverFiles(kernel.start.docket, files)?.by ?? null;
