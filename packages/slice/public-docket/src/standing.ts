// How an edition stands under every entry that touched it, and what was deleted for cause.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type { DocketEntry, EditionRef, EditionStanding, EntryRef, Stamp } from "../contract.ts";
import { Kernel, text, whole } from "./kernel.ts";
import { ENTRIES, STAMPS } from "./tables.ts";
import { textOf } from "./texts.ts";

// ---- what was deleted ----

/** Each document deleted from an edition, by what it went by there, and the entry that deleted it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const documentsDeleted = (
  kernel: Kernel,
  { case: of, edition }: EditionRef,
): ReturnType<typeof Contract.deletionsOf> =>
  kernel
    .rows(
      sql`SELECT material, entry FROM ${STAMPS} WHERE case_id = ${of} AND edition = ${edition} AND stamp = 'document_deleted' ORDER BY write_order`,
    )
    .map((row) => ({ material: text(row, "material") as Sha256Hex, by: { case: of, entry: whole(row, "entry") } }));

export const deletionsOf: typeof Contract.deletionsOf = (docket, at) => documentsDeleted(Kernel.of(docket), at);

/** The entry that deleted the copy an entry carried, with its day, or `null` where none did. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function copyDeletedBy(
  kernel: Kernel,
  of: Id<"CASE">,
  entry: number,
): { readonly by: number; readonly date: string } | null {
  const row = kernel.one(
    sql`SELECT entry, date FROM ${ENTRIES} WHERE case_id = ${of} AND kind = 'copy_deletion' AND target = ${entry} LIMIT 1`,
  );
  return row === null ? null : { by: whole(row, "entry"), date: text(row, "date") };
}

// ---- how an edition stands ----

/** What an entry of the docket says. */
function entryAt(kernel: Kernel, { case: of, entry }: EntryRef): DocketEntry {
  const row = kernel.one(sql`SELECT text_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);
  if (row === null) throw new Error("public-docket: an entry it names is not held");
  return JSON.parse(textOf(kernel, text(row, "text_sha256"))) as DocketEntry;
}

function stampOf(kernel: Kernel, of: Id<"CASE">, row: Row): Stamp {
  const [at, entry] = [text(row, "at") as Instant, whole(row, "entry")];
  const { body } = entryAt(kernel, { case: of, entry });
  if (body.kind === "withdrawal") return { at, is: "withdrawn", entry, reason: body.reason };
  if (body.kind !== "document_deletion") throw new Error("public-docket: a stamp's entry is of another kind");
  const material = text(row, "material") as Sha256Hex;
  return { at, is: "document_deleted", entry, ground: body.ground.is, material, reason: body.reason };
}

// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const editionStanding: typeof Contract.editionStanding = (docket, { case: of, edition }): EditionStanding => {
  const kernel = Kernel.of(docket);
  const newest = kernel.held(of).publishedAt.length;
  const stamps = kernel
    .rows(
      sql`SELECT entry, material, at FROM ${STAMPS} WHERE case_id = ${of} AND edition = ${edition} ORDER BY write_order`,
    )
    .map((row) => stampOf(kernel, of, row));
  return {
    newest: newest > edition ? newest : null,
    withdrawn: stamps.some(({ is }) => is === "withdrawn"),
    stamps,
  };
};
