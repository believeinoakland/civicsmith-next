// What a document's deletion took from an edition that stands: which of its files, and each archive that held one. It is
// written as the entry is placed, so that every read and every check asks one table what of an edition is gone.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { DeletionPlaced, EditionRef, EntryRef } from "@civicsmith/slice-public-docket";
import { givenFrom } from "./contents.ts";
import { add, inJson, type Kernel, text, whole } from "./kernel.ts";
import { documentFiles } from "./reach.ts";
import { documentAt } from "./standing.ts";
import { ARCHIVES, DELETIONS, FILES, TAKEN } from "./tables.ts";

/** Keeps every file that a document's deletion takes, what was made from it for a calculation among them, and every
 *  archive written that holds one. What the docket names by a digest under which the edition states no document is that
 *  file alone. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export function take(
  kernel: Kernel,
  tx: Transaction,
  { entry }: EntryRef,
  from: Extract<DeletionPlaced, { deletes: "document" }>["from"],
): void {
  for (const { at, material } of from) {
    const { case: of, edition } = at;
    const own = documentFiles(kernel, at, material);
    const its = documentAt(kernel, at);
    const files = new Set([
      ...(own.length === 0 ? [material] : own),
      ...(its === null ? [] : givenFrom(its, material)),
    ]);
    const archives = [...inJson(files)].flatMap((json) =>
      kernel
        .rows(
          sql`SELECT DISTINCT a.sha256 FROM ${ARCHIVES} a JOIN ${FILES} f ON f.case_id = a.case_id AND f.edition = a.edition AND f.part = a.part WHERE a.case_id = ${of} AND a.edition = ${edition} AND f.held = 'file' AND f.sha256 IN (SELECT value FROM json_each(${json})) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = a.case_id AND t.edition = a.edition AND t.sha256 = a.sha256)`,
        )
        .map((row) => text(row, "sha256") as Sha256Hex),
    );
    for (const sha256 of new Set([...files, ...archives]))
      add(tx, TAKEN, { case_id: of, edition, material, sha256, by_entry: entry });
  }
}

/** The entry by which a file, or an archive, was first taken from an edition that stands, or `null`. */
export function takenBy(kernel: Kernel, { case: of, edition }: EditionRef, sha256: Sha256Hex): EntryRef | null {
  const row = kernel.one(
    sql`SELECT by_entry FROM ${TAKEN} WHERE case_id = ${of} AND edition = ${edition} AND sha256 = ${sha256} ORDER BY write_order LIMIT 1`,
  );
  return row === null ? null : { case: of, entry: whole(row, "by_entry") };
}

/** Every file of an edition's case file that was taken, by its path, with the entry that took it first. */
export function takenPaths(
  kernel: Kernel,
  { case: of, edition }: EditionRef,
): readonly { readonly path: string; readonly by: EntryRef }[] {
  const by = new Map<string, EntryRef>();
  for (const row of kernel.rows(
    sql`SELECT f.path, t.by_entry FROM ${TAKEN} t JOIN ${FILES} f ON f.case_id = t.case_id AND f.edition = t.edition AND f.sha256 = t.sha256 WHERE t.case_id = ${of} AND t.edition = ${edition} AND f.held = 'file' ORDER BY f.path, t.write_order`,
  ))
    if (!by.has(text(row, "path"))) by.set(text(row, "path"), { case: of, entry: whole(row, "by_entry") });
  return [...by].map(([path, entry]) => ({ path, by: entry }));
}

/** How many entries took a document from an edition: its archives are owed again after each. */
export const timesTaken = (kernel: Kernel, { case: of, edition }: EditionRef): number =>
  whole(
    kernel.one(
      sql`SELECT count(DISTINCT by_entry) AS n FROM ${TAKEN} WHERE case_id = ${of} AND edition = ${edition}`,
    ) ?? { n: 0 },
    "n",
  );

/** Whether something taken from an edition isn't destroyed yet. No archive of it is written meanwhile. */
export const isBeingTaken = (kernel: Kernel, { case: of, edition }: EditionRef): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM ${TAKEN} t JOIN ${DELETIONS} d ON d.by_case = t.case_id AND d.by_entry = t.by_entry WHERE t.case_id = ${of} AND t.edition = ${edition} AND d.state <> 'destroyed' LIMIT 1`,
  ) !== null;

/** The editions an entry took a document from, each with what the document went by there. */
export const takenIn = (
  kernel: Kernel,
  { case: of, entry }: EntryRef,
): readonly { readonly at: EditionRef; readonly material: Sha256Hex }[] =>
  kernel
    .rows(
      sql`SELECT edition, material, min(write_order) AS first FROM ${TAKEN} WHERE case_id = ${of} AND by_entry = ${entry} GROUP BY edition, material ORDER BY first`,
    )
    .map((row) => ({
      at: { case: of as Id<"CASE">, edition: whole(row, "edition") },
      material: text(row, "material") as Sha256Hex,
    }));
