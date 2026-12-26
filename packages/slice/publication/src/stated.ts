// What the published editions state of documents and carry of files, as the docket asks it.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type CaseFileEntry, caseFilePath, readCaseFilePath } from "@civicsmith/slice-case-judging";
import type { DocumentStated, EditionRef, EditionsAsked } from "@civicsmith/slice-public-docket";
import { NO_WORDS } from "./contents.ts";
import { editionRef, inJson, type Kernel, text } from "./kernel.ts";
import { ARCHIVES, EDITIONS, FILES, SIGNATURES, TAKEN } from "./tables.ts";

// ---- what the editions state and carry ----

const statedBy = (row: Row): DocumentStated => ({
  document: text(row, "id") as Id<string>,
  material: text(row, "named") as Sha256Hex,
  at: editionRef(row),
});

/** Every statement of a document by an edition, oldest first. */
export function documentsStated(
  kernel: Kernel,
  by: Parameters<EditionsAsked["documentsStated"]>[0],
): readonly DocumentStated[] {
  const [column, all] = "materials" in by ? (["named", by.materials] as const) : (["id", by.documents] as const);
  const rows = [...inJson(new Set<string>(all))].flatMap((json) =>
    kernel.rows(
      column === "named"
        ? sql`SELECT id, named, case_id, edition, write_order FROM ${SIGNATURES} WHERE of_kind = 'material' AND named IN (SELECT value FROM json_each(${json}))`
        : sql`SELECT id, named, case_id, edition, write_order FROM ${SIGNATURES} WHERE of_kind = 'material' AND id IN (SELECT value FROM json_each(${json}))`,
    ),
  );
  return rows.sort((a, b) => Number(a["write_order"]) - Number(b["write_order"])).map(statedBy);
}

/** Every edition that carries each file, and from which it wasn't taken: in its case file, as its manifest or as an
 *  archive. */
export const carrying = (kernel: Kernel, files: readonly Sha256Hex[]): ReturnType<EditionsAsked["carrying"]> => {
  const found = new Map<string, EditionRef[]>();
  for (const json of inJson(new Set(files)))
    for (const row of kernel.rows(
      sql`SELECT c.sha256, c.case_id, c.edition FROM (SELECT f.sha256, f.case_id, f.edition FROM ${FILES} f WHERE f.sha256 IN (SELECT value FROM json_each(${json})) AND (f.held = 'text' OR NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = f.case_id AND t.edition = f.edition AND t.sha256 = f.sha256)) UNION SELECT manifest, case_id, edition FROM ${EDITIONS} WHERE manifest IN (SELECT value FROM json_each(${json})) UNION SELECT a.sha256, a.case_id, a.edition FROM ${ARCHIVES} a WHERE NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = a.case_id AND t.edition = a.edition AND t.sha256 = a.sha256) AND a.sha256 IN (SELECT value FROM json_each(${json}))) c JOIN ${EDITIONS} e ON e.case_id = c.case_id AND e.edition = c.edition ORDER BY e.write_order`,
    )) {
      const file = text(row, "sha256");
      found.set(file, [...(found.get(file) ?? []), editionRef(row)]);
    }
  return files.map((file) => ({ file, at: found.get(file) ?? [] }));
};

/** The folder of a case file that holds what an edition keeps beside a fingerprint. */
const folderOf = (material: Sha256Hex): string => caseFilePath({ is: "original", material }).replace(/[^/]*$/, "");

/** The files that hold a document whole, or its words. */
const IS_IT: ReadonlySet<CaseFileEntry["is"]> = new Set(["original", "copy", "extracted_text", "container"]);

/** Every file by which one edition carries, or carried, a document it states, and each that went with it once it was
 *  deleted there: the rows of its files stay, whatever was deleted since. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export function documentFiles(kernel: Kernel, { case: of, edition }: EditionRef, material: Sha256Hex): Sha256Hex[] {
  const folder = folderOf(material);
  const own = kernel
    .rows(
      sql`SELECT sha256, path FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND path >= ${folder} AND path < ${`${folder}~`} ORDER BY path`,
    )
    .flatMap((row) => {
      const is = readCaseFilePath(text(row, "path"))?.is;
      return is !== undefined && IS_IT.has(is) ? [text(row, "sha256") as Sha256Hex] : [];
    });
  const went = kernel
    .rows(
      sql`SELECT DISTINCT t.sha256 FROM ${TAKEN} t JOIN ${FILES} f ON f.case_id = t.case_id AND f.edition = t.edition AND f.sha256 = t.sha256 WHERE t.case_id = ${of} AND t.edition = ${edition} AND t.material = ${material} AND f.held = 'file' ORDER BY t.sha256`,
    )
    .map((row) => text(row, "sha256") as Sha256Hex);
  return [...new Set([...own, ...went])].filter((file) => file !== NO_WORDS);
}
