// Where one document stands: every edition and every entry that states it.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import type * as Contract from "../contract.ts";
import type { EditionRef, Stands } from "../contract.ts";
import { Kernel, text, textOrNull, whole } from "./kernel.ts";
import { page } from "./positions.ts";
import { ENTRIES, FILES, SIGNATURES, STAMPS } from "./tables.ts";

// ---- where one stands ----

/** The original an edition carries of a document, or the copy in its place, by the fingerprint it states. */
function fileIn(kernel: Kernel, { case: of, edition }: EditionRef, material: Sha256Hex): Sha256Hex | null {
  const [original, copy] = (["original", "copy"] as const).map((is) => caseFilePath({ is, material }));
  const row = kernel.one(
    sql`SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND path IN (${original ?? ""}, ${copy ?? ""}) LIMIT 1`,
  );
  return row === null ? null : (text(row, "sha256") as Sha256Hex);
}

// The editions come first, so a place says of which table it is by whether it is even.
const placeOf = (row: Row, isEntry: boolean): number => 2 * whole(row, "write_order") + (isEntry ? 1 : 0);

export const whereStands: typeof Contract.whereStands = (publication, document, after, limit) => {
  const kernel = Kernel.of(publication);
  const { items, next } = page<Stands>({ of: "whereStands", document }, after, limit, (from, most) => {
    const place = typeof from === "number" ? from : 0;
    const isPastEditions = place % 2 === 1;
    const last = Math.floor(place / 2);
    const editions = isPastEditions
      ? []
      : kernel.rows(
          sql`SELECT s.case_id, s.edition, s.named, s.write_order FROM ${SIGNATURES} s WHERE s.of_kind = 'material' AND s.id = ${document} AND s.write_order > ${last} AND NOT EXISTS (SELECT 1 FROM ${STAMPS} d WHERE d.case_id = s.case_id AND d.edition = s.edition AND d.stamp = 'deleted') ORDER BY s.write_order LIMIT ${most}`,
        );
    const entries = kernel.rows(
      sql`SELECT c.case_id, c.entry, c.captured_named, c.write_order, CASE WHEN c.captured_bytes IS NULL OR EXISTS (SELECT 1 FROM ${ENTRIES} d WHERE d.case_id = c.case_id AND d.target = c.entry AND d.kind = 'copy_deletion') THEN NULL ELSE c.captured_sha256 END AS file FROM ${ENTRIES} c WHERE c.captured_document = ${document} AND c.write_order > ${isPastEditions ? last : 0} ORDER BY c.write_order LIMIT ${most - editions.length}`,
    );
    return [
      ...editions.map((row) => {
        const at = editionRef(row);
        const material = text(row, "named") as Sha256Hex;
        const item: Stands = { material, file: fileIn(kernel, at, material), at };
        return { place: placeOf(row, false), item };
      }),
      ...entries.map((row) => {
        const material = text(row, "captured_named") as Sha256Hex;
        const item: Stands = { material, file: textOrNull(row, "file") as Sha256Hex | null, docket: entryRef(row) };
        return { place: placeOf(row, true), item };
      }),
    ];
  });
  return { items, next };
};
