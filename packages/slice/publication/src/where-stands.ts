// Where one document stands: every edition and every entry of the docket that states it.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import { docketEntryAt, type EditionRef, entriesStating } from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import type { Stands } from "../contract.ts";
import { editionRef, Kernel, text, whole } from "./kernel.ts";
import { type EntryPlace, type Place, page } from "./positions.ts";
import { DELETIONS, FILES, SIGNATURES, TAKEN } from "./tables.ts";

/** The original an edition carries of a document, or the copy in its place, by the fingerprint it states; `null` for one
 *  that was deleted from it too. */
function fileIn(kernel: Kernel, { case: of, edition }: EditionRef, material: Sha256Hex): Sha256Hex | null {
  const [original, copy] = (["original", "copy"] as const).map((is) => caseFilePath({ is, material }));
  const row = kernel.one(
    sql`SELECT f.sha256 FROM ${FILES} f WHERE f.case_id = ${of} AND f.edition = ${edition} AND f.path IN (${original ?? ""}, ${copy ?? ""}) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = f.case_id AND t.edition = f.edition AND t.sha256 = f.sha256) LIMIT 1`,
  );
  return row === null ? null : (text(row, "sha256") as Sha256Hex);
}

type Placed = { readonly place: Place; readonly item: Stands };

const inEditions = (kernel: Kernel, document: Id<string>, after: number, most: number): readonly Placed[] =>
  kernel
    .rows(
      sql`SELECT s.case_id, s.edition, s.named, s.write_order FROM ${SIGNATURES} s WHERE s.of_kind = 'material' AND s.id = ${document} AND s.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = s.case_id AND d.edition = s.edition) ORDER BY s.write_order LIMIT ${most}`,
    )
    .map((row) => {
      const at = editionRef(row);
      const material = text(row, "named") as Sha256Hex;
      return { place: whole(row, "write_order"), item: { material, file: fileIn(kernel, at, material), at } };
    });

/** The entries after one, which may be one that a position made up elsewhere names: nothing stands after that. */
const onDockets = (kernel: Kernel, document: Id<string>, after: EntryPlace | null, most: number): readonly Placed[] => {
  const { docket } = kernel.start;
  if (after !== null && !docketEntryAt(docket, after.case, after.entry).ok) return [];
  return entriesStating(docket, document, after, most).map((item) => ({ place: item.docket, item }));
};

// The editions come first, by the order they were published in; then the entries, each by its case and number.
export const whereStands: typeof Contract.whereStands = (publication, document, after, limit) => {
  const kernel = Kernel.of(publication);
  const { items, next } = page<Stands>({ of: "whereStands", document }, after, limit, (from, most) => {
    if (typeof from === "object" && from !== null && "entry" in from) return onDockets(kernel, document, from, most);
    const editions = inEditions(kernel, document, typeof from === "number" ? from : 0, most);
    return [...editions, ...onDockets(kernel, document, null, most - editions.length)];
  });
  return { items, next };
};
