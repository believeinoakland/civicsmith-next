// The facts of a published edition, and which edition of a case is the newest.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { type Kernel, text, wholeOrNull } from "./kernel.ts";
import { EDITIONS } from "./tables.ts";
import { factsOf, textOf } from "./texts.ts";

/** The facts of a published edition as it was signed, or `null` for one not published. */
export function documentAt(kernel: Kernel, at: EditionRef): CaseDocument | null {
  const row = kernel.one(sql`SELECT document FROM ${EDITIONS} WHERE case_id = ${at.case} AND edition = ${at.edition}`);
  return row === null ? null : factsOf(textOf(kernel, text(row, "document")));
}

export const newestOf = (kernel: Kernel, of: Id<"CASE">): number | null => {
  const row = kernel.one(sql`SELECT max(edition) AS newest FROM ${EDITIONS} WHERE case_id = ${of}`);
  return row === null ? null : wholeOrNull(row, "newest");
};
