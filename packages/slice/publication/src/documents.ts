// One document in each form it is published in: which documents an order's part names, which an owner deleted something
// for as unlawful to hold, and everywhere one stands. What an edition states of each document stays by its signature's
// row, and an entry's by its own, so a deletion changes none of these answers. Nothing here is for a reader.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { caseFilePath, readCaseFilePath } from "@civicsmith/slice-case-document";
import type * as Contract from "../contract.ts";
import type { EditionRef, EntryRef, OrderedPart, OrderRef, OtherForm, Stands } from "../contract.ts";
import { add, inJson, Kernel, text, textOrNull, whole } from "./kernel.ts";
import { accept, must, refuse } from "./outcome.ts";
import { page } from "./positions.ts";
import {
  ARCHIVES,
  EDITIONS,
  ENDS,
  ENTRIES,
  FILES,
  HOLDS,
  LET_IN,
  SIGNATURES,
  STAMPS,
  SYSTEM,
  UNLAWFUL,
} from "./tables.ts";
import { projectOf } from "./verify.ts";

type DocumentId = Id<string>;

const entryRef = (row: Row, of = "case_id", entry = "entry"): EntryRef => ({
  case: text(row, of) as Id<"CASE">,
  entry: whole(row, entry),
});
const editionRef = (row: Row): EditionRef => ({
  case: text(row, "case_id") as Id<"CASE">,
  edition: whole(row, "edition"),
});

// ---- what a part names ----

const OF_A_DOCUMENT: ReadonlySet<string> = new Set(["original", "copy", "extracted_text"]);

/** The fingerprint of the document that a case file's path is of, `null` for a file that is no document's own: a
 *  container may hold others, and a signature or an attestation is about one. */
function fingerprintAt(path: string): Sha256Hex | null {
  const entry = readCaseFilePath(path);
  return entry !== null && "material" in entry && OF_A_DOCUMENT.has(entry.is) ? entry.material : null;
}

/** The documents an edition states by the fingerprint a path is made with. */
function documentsAt(kernel: Kernel, { case: of, edition }: EditionRef, path: string): readonly DocumentId[] {
  const material = fingerprintAt(path);
  return material === null
    ? []
    : kernel
        .rows(
          sql`SELECT DISTINCT id FROM ${SIGNATURES} WHERE case_id = ${of} AND edition = ${edition} AND of_kind = 'material' AND named = ${material}`,
        )
        .map((row) => text(row, "id") as DocumentId);
}

/** The documents that a part of an order on a case's docket names. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function documentsNamed(kernel: Kernel, of: Id<"CASE">, part: OrderedPart): readonly DocumentId[] {
  switch (part.part) {
    case "material":
      return kernel
        .rows(
          sql`SELECT id FROM ${SIGNATURES} WHERE of_kind = 'material' AND named = ${part.material} UNION SELECT captured_document FROM ${ENTRIES} WHERE (captured_named = ${part.material} OR captured_sha256 = ${part.material}) AND captured_document IS NOT NULL`,
        )
        .map((row) => text(row, "id") as DocumentId);
    case "file":
      return documentsAt(kernel, { case: of, edition: part.edition }, part.path);
    case "entry": {
      const row = kernel.one(
        sql`SELECT captured_document, captured_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${part.entry}`,
      );
      if (row === null) return [];
      const document = textOrNull(row, "captured_document");
      if (document !== null) return [document as DocumentId];
      // One placed before its document was kept with it is known by its bytes.
      const material = textOrNull(row, "captured_sha256") as Sha256Hex | null;
      return material === null ? [] : documentsNamed(kernel, of, { part: "material", material });
    }
    case "edition":
    case "field":
      return [];
  }
}

/** Every fingerprint that anything published states of some documents, in an edition since deleted too. */
export const fingerprintsOf = (kernel: Kernel, documents: readonly DocumentId[]): readonly Sha256Hex[] =>
  [...inJson(documents)].flatMap((json) =>
    kernel
      .rows(
        sql`SELECT named FROM ${SIGNATURES} WHERE of_kind = 'material' AND id IN (SELECT value FROM json_each(${json})) UNION SELECT captured_named FROM ${ENTRIES} WHERE captured_document IN (SELECT value FROM json_each(${json}))`,
      )
      .map((row) => text(row, "named") as Sha256Hex),
  );

/** Every entry that brings one of some documents, oldest first, with the fingerprint it states (`named`). One placed before
 *  its document was kept with it is known by its bytes. */
export const entriesBringing = (kernel: Kernel, documents: readonly DocumentId[]): readonly Row[] =>
  kernel.rows(
    sql`SELECT case_id, entry, text_sha256, captured_sha256, coalesce(captured_named, captured_sha256) AS named FROM ${ENTRIES} WHERE captured_document IN (SELECT value FROM json_each(${JSON.stringify(documents)})) OR (captured_document IS NULL AND captured_sha256 IN (SELECT value FROM json_each(${JSON.stringify(fingerprintsOf(kernel, documents))}))) ORDER BY write_order`,
  );

/** The earliest order that stands and names one of some documents, with the first of them it names, or `null`. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export function firstNamed(
  kernel: Kernel,
  documents: readonly DocumentId[],
): { readonly document: DocumentId; readonly by: OrderRef } | null {
  if (documents.length === 0) return null;
  for (const row of kernel.rows(
    sql`SELECT h.order_case, h.order_entry, h.part FROM ${HOLDS} h WHERE NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = h.order_case AND e.order_entry = h.order_entry AND e.place = h.place) ORDER BY h.write_order`,
  )) {
    const by = entryRef(row, "order_case", "order_entry");
    const named = new Set(documentsNamed(kernel, by.case, JSON.parse(text(row, "part")) as OrderedPart));
    const document = documents.find((one) => named.has(one));
    if (document !== undefined) return { document, by };
  }
  return null;
}

export const orderOver: typeof Contract.orderOver = (publication, document) =>
  firstNamed(Kernel.of(publication), [document])?.by ?? null;

/** Where the documents that an order's parts name stand under a fingerprint that none of the parts gives. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function otherFormsOf(kernel: Kernel, of: Id<"CASE">, parts: readonly OrderedPart[]): readonly OtherForm[] {
  const given = new Set<string | null>(
    parts.map((part) => {
      if (part.part === "material") return part.material;
      if (part.part === "file") return fingerprintAt(part.path);
      if (part.part !== "entry") return null;
      const row = kernel.one(
        sql`SELECT coalesce(captured_named, captured_sha256) AS named FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${part.entry}`,
      );
      return row === null ? null : textOrNull(row, "named");
    }),
  );
  // Two documents of the same bytes share a fingerprint, so what a later part names is added to what an earlier one did.
  const forms = new Map<
    Sha256Hex,
    { readonly part: number; readonly editions: Map<string, EditionRef>; readonly entries: Map<string, EntryRef> }
  >();
  for (const [place, part] of parts.entries()) {
    const named = documentsNamed(kernel, of, part);
    const documents = JSON.stringify(named);
    const at = (row: Row) => {
      const material = text(row, "named") as Sha256Hex;
      const held = forms.get(material) ?? { part: place, editions: new Map(), entries: new Map() };
      forms.set(material, held);
      return held;
    };
    for (const row of kernel.rows(
      sql`SELECT s.named, s.case_id, s.edition FROM ${SIGNATURES} s WHERE s.of_kind = 'material' AND s.id IN (SELECT value FROM json_each(${documents})) AND NOT EXISTS (SELECT 1 FROM ${STAMPS} d WHERE d.case_id = s.case_id AND d.edition = s.edition AND d.stamp = 'deleted') ORDER BY s.write_order`,
    ))
      at(row).editions.set(`${text(row, "case_id")} ${whole(row, "edition")}`, editionRef(row));
    for (const row of entriesBringing(kernel, named))
      at(row).entries.set(`${text(row, "case_id")} ${whole(row, "entry")}`, entryRef(row));
  }
  return [...forms]
    .filter(([material]) => !given.has(material))
    .map(([material, { part, editions, entries }]) => ({
      material,
      part,
      editions: [...editions.values()],
      entries: [...entries.values()],
    }));
}

// ---- what was unlawful to hold ----

type Lawless = { readonly by: EntryRef; readonly cause: Sha256Hex };

/** Whether an edition has a file, in its case file or as an archive of it. */
export const hasFileOf = (kernel: Kernel, { case: of, edition }: EditionRef, sha256: Sha256Hex): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND sha256 = ${sha256} UNION SELECT 1 FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition} AND manifest = ${sha256} UNION SELECT 1 FROM ${ARCHIVES} WHERE case_id = ${of} AND edition = ${edition} AND sha256 = ${sha256} LIMIT 1`,
  ) !== null;

/** The documents that a file is of, in the edition or the copy that an entry deleted for it. */
function documentsOf(kernel: Kernel, { by, cause }: Lawless): readonly DocumentId[] {
  const files = kernel.rows(
    sql`SELECT f.case_id, f.edition, f.path FROM ${STAMPS} s JOIN ${FILES} f ON f.case_id = s.case_id AND f.edition = s.edition WHERE s.by_case = ${by.case} AND s.by_entry = ${by.entry} AND s.stamp = 'deleted' AND f.sha256 = ${cause}`,
  );
  const copy = kernel.one(
    sql`SELECT target FROM ${ENTRIES} WHERE case_id = ${by.case} AND entry = ${by.entry} AND kind = 'copy_deletion'`,
  );
  return [
    ...files.flatMap((row) => documentsAt(kernel, editionRef(row), text(row, "path"))),
    ...(copy === null ? [] : documentsNamed(kernel, by.case, { part: "entry", entry: whole(copy, "target") })),
  ];
}

/** The earliest deletion as unlawful to hold that no owner has lifted and whose cause is one of some documents or files,
 *  with the first document or file it is, or `null`. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export function firstUnlawful(
  kernel: Kernel,
  documents: readonly DocumentId[],
  files: readonly Sha256Hex[],
): (Lawless & { readonly of: { readonly file: Sha256Hex } | { readonly document: DocumentId } }) | null {
  for (const row of kernel.rows(
    sql`SELECT u.case_id, u.entry, u.cause FROM ${UNLAWFUL} u WHERE NOT EXISTS (SELECT 1 FROM ${LET_IN} l WHERE l.case_id = u.case_id AND l.entry = u.entry AND l.cause = u.cause) ORDER BY u.write_order`,
  )) {
    const one: Lawless = { by: entryRef(row), cause: text(row, "cause") as Sha256Hex };
    if (files.includes(one.cause)) return { ...one, of: { file: one.cause } };
    const its = new Set(documentsOf(kernel, one));
    const document = documents.find((each) => its.has(each));
    if (document !== undefined) return { ...one, of: { document } };
  }
  return null;
}

export const unlawfulOver: typeof Contract.unlawfulOver = (publication, document) => {
  const found = firstUnlawful(Kernel.of(publication), [document], []);
  return found === null ? null : { by: found.by, cause: found.cause };
};

// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const letInAgain: typeof Contract.letInAgain = (publication, { case: of, entry }, cause, owner) => {
  const kernel = Kernel.of(publication);
  const kept = kernel.one(
    sql`SELECT 1 AS held FROM ${UNLAWFUL} WHERE case_id = ${of} AND entry = ${entry} AND cause = ${cause}`,
  );
  const project = kept === null ? null : projectOf(kernel, of);
  if (project === null) return refuse("cause_unknown");
  if (!kernel.owns(owner, project)) return refuse("signer_not_owner");
  const lifted = kernel.one(
    sql`SELECT 1 AS held FROM ${LET_IN} WHERE case_id = ${of} AND entry = ${entry} AND cause = ${cause}`,
  );
  if (lifted === null)
    must(
      kernel.write(SYSTEM, (tx) => {
        add(tx, LET_IN, { case_id: of, entry, cause, at: kernel.now() });
        return accept(true);
      }),
      "that something is let in again",
    );
  return accept(true);
};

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
