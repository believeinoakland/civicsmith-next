// Reading the docket: as anyone may see it, and, for the published editions, which entries bring or carry something.
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type { DocketEntry, PublishedEntry } from "../contract.ts";
import { entriesBringing, entryRef, sameAs } from "./documents.ts";
import { Kernel, text, textOrNull, whole } from "./kernel.ts";
import { goesOnFrom } from "./numbers.ts";
import { accept, refuse } from "./outcome.ts";
import { page } from "./positions.ts";
import { copyDeletedBy } from "./standing.ts";
import { ENTRIES, KEYS } from "./tables.ts";
import { textOf } from "./texts.ts";

export const nextDocketEntry: typeof Contract.nextDocketEntry = (docket, of) => {
  const kernel = Kernel.of(docket);
  const held = kernel.editions.caseHeld(of);
  if (held === null) return refuse("case_unknown");
  const last = goesOnFrom(kernel, of, held.publishedAt.length);
  if (last === null) return refuse("numbers_unsure");
  return accept({ entry: last.entry + 1, previous: last.sha256, newestEdition: last.newest });
};

// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function takenBackIn(kernel: Kernel, of: Id<"CASE">, entry: number): PublishedEntry["takenBack"] {
  const taken = kernel.one(
    sql`SELECT entry, date FROM ${ENTRIES} WHERE case_id = ${of} AND kind = 'take_back' AND target = ${entry} LIMIT 1`,
  );
  return taken === null ? null : { by: whole(taken, "entry"), date: text(taken, "date") };
}
export const takenBackBy: typeof Contract.takenBackBy = (docket, at) =>
  takenBackIn(Kernel.of(docket), at.case, at.entry);

/** An entry as anyone may see it. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function shown(kernel: Kernel, of: Id<"CASE">, row: Row): PublishedEntry {
  const entry = whole(row, "entry");
  const digest = text(row, "text_sha256") as Sha256Hex;
  const signed = textOf(kernel, digest);
  return {
    entry,
    date: text(row, "date"),
    kind: text(row, "kind") as PublishedEntry["kind"],
    sha256: digest,
    key: text(row, "signing_key") as SshPublicKey,
    publishedAt: text(row, "published_at") as Instant,
    delivered: text(row, "delivered") as Contract.Delivered,
    takenBack: takenBackIn(kernel, of, entry),
    copyDeleted: copyDeletedBy(kernel, of, entry),
    says: { text: signed, entry: JSON.parse(signed) as DocketEntry, signature: textOf(kernel, text(row, "signature")) },
  };
}

export const docketEntryAt: typeof Contract.docketEntryAt = (docket, of, entry) => {
  const kernel = Kernel.of(docket);
  if (kernel.editions.caseHeld(of) === null) return refuse("case_unknown");
  const row = kernel.one(sql`SELECT * FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);
  return row === null ? refuse("entry_unknown") : accept(shown(kernel, of, row));
};

// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export const docketOf: typeof Contract.docketOf = (docket, of, after, limit) => {
  const kernel = Kernel.of(docket);
  if (kernel.editions.caseHeld(of) === null) return refuse("case_unknown");
  const { items, next } = page(of, after, limit, (from, most) =>
    kernel
      .rows(sql`SELECT * FROM ${ENTRIES} WHERE case_id = ${of} AND entry > ${from} ORDER BY entry LIMIT ${most}`)
      .map((row) => ({ entry: whole(row, "entry"), item: row })),
  );
  return accept({ items: items.map((row) => shown(kernel, of, row)), next });
};

// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const endOfGrant: typeof Contract.endOfGrant = (docket, { case: of, entry }) => {
  const kernel = Kernel.of(docket);
  const grant = kernel.one(
    sql`SELECT 1 AS held FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry} AND kind = 'standing_granted'`,
  );
  if (grant === null) return refuse("entry_unknown");
  const end = kernel.one(
    sql`SELECT case_id, entry, date FROM ${ENTRIES} WHERE case_id = ${of} AND target = ${entry} AND kind = 'standing_withdrawn' ORDER BY entry LIMIT 1`,
  );
  return accept(end === null ? null : { by: entryRef(end), on: text(end, "date") });
};

// ---- which entries carry something ----

export const entriesCarrying: typeof Contract.entriesCarrying = (docket, sha256) => {
  const kernel = Kernel.of(docket);
  return kernel
    .rows(
      sql`SELECT case_id, entry, text_sha256, text_bytes, captured_bytes FROM ${ENTRIES} WHERE text_sha256 = ${sha256} OR (captured_sha256 = ${sha256} AND captured_bytes IS NOT NULL) ORDER BY write_order`,
    )
    .map((row) => {
      const at = entryRef(row);
      const isText = row["text_sha256"] === sha256;
      const deletion = isText ? null : copyDeletedBy(kernel, at.case, at.entry);
      return {
        docket: at,
        as: isText ? "entry" : "captured_copy",
        bytes: whole(row, isText ? "text_bytes" : "captured_bytes"),
        deletedBy: deletion === null ? null : { case: at.case, entry: deletion.by },
      };
    });
};

export const entryTextOf: typeof Contract.entryTextOf = (docket, sha256) => {
  const kernel = Kernel.of(docket);
  return kernel.one(sql`SELECT 1 AS held FROM ${ENTRIES} WHERE text_sha256 = ${sha256} LIMIT 1`) === null
    ? null
    : textOf(kernel, sha256);
};

export const entriesStating: typeof Contract.entriesStating = (docket, document, after, limit) => {
  const kernel = Kernel.of(docket);
  const from =
    after === null
      ? null
      : kernel.one(sql`SELECT write_order FROM ${ENTRIES} WHERE case_id = ${after.case} AND entry = ${after.entry}`);
  if (after !== null && from === null) throw new TypeError("public-docket: an entry to go on after is not held");
  if (!Number.isSafeInteger(limit) || limit <= 0) return [];
  return kernel
    .rows(
      sql`SELECT c.case_id, c.entry, c.captured_named, CASE WHEN c.captured_bytes IS NULL OR EXISTS (SELECT 1 FROM ${ENTRIES} d WHERE d.case_id = c.case_id AND d.target = c.entry AND d.kind = 'copy_deletion') THEN NULL ELSE c.captured_sha256 END AS file FROM ${ENTRIES} c WHERE c.captured_document = ${document} AND c.write_order > ${from === null ? 0 : whole(from, "write_order")} ORDER BY c.write_order LIMIT ${limit}`,
    )
    .map((row) => ({
      docket: entryRef(row),
      material: text(row, "captured_named") as Sha256Hex,
      file: textOrNull(row, "file") as Sha256Hex | null,
    }));
};

export const documentBroughtBy: typeof Contract.documentBroughtBy = (docket, { case: of, entry }) => {
  const row = Kernel.of(docket).one(
    sql`SELECT captured_document FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`,
  );
  return row === null ? null : (textOrNull(row, "captured_document") as Id<string> | null);
};

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const casesBringing: typeof Contract.casesBringing = (docket, documents) => {
  const kernel = Kernel.of(docket);
  if (documents.length === 0) return [];
  const cases = entriesBringing(kernel, sameAs(kernel, documents))
    .map((row) => entryRef(row))
    .filter((at) => copyDeletedBy(kernel, at.case, at.entry) === null)
    .map((at) => at.case);
  return [...new Set(cases)].sort();
};

// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const entryKeys: typeof Contract.entryKeys = (docket) =>
  Kernel.of(docket)
    .rows(sql`SELECT signing_key FROM ${KEYS} ORDER BY write_order`)
    .map((row) => text(row, "signing_key") as SshPublicKey);
