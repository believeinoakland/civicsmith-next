// One document in each form it is published in: of which bytes each is, which documents an order's part names, which an
// entry deleted as unlawful to hold, and whether an act brings one of either. A deletion changes none of these answers.
// Nothing here is for a reader.
import type { Id, Refused, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { readCaseFilePath } from "@civicsmith/slice-case-judging";
import type * as Contract from "../contract.ts";
import type {
  ActBrings,
  BytesUnknown,
  EntryRef,
  MaterialUnderOrder,
  MaterialUnlawful,
  OrderEffect,
  OrderedPart,
  OtherForm,
  RefusalDetail,
  WordsUnderOrder,
} from "../contract.ts";
import { add, inJson, Kernel, text, textOrNull, whole } from "./kernel.ts";
import { firstWithheld, isDeleted } from "./orders.ts";
import { accept, must, refuse } from "./outcome.ts";
import { BYTES, ENDS, ENTRIES, HOLDS, LET_IN, STAMPS, SYSTEM } from "./tables.ts";
import { wordsDigest } from "./words.ts";

type DocumentId = Id<string>;

export const entryRef = (row: Row, of = "case_id", entry = "entry"): EntryRef => ({
  case: text(row, of) as Id<"CASE">,
  entry: whole(row, entry),
});

// ---- of which bytes a document is ----

/** The digest of the bytes each document is of, as the record says it now, or as was kept when one was published. */
function bytesOf(kernel: Kernel, documents: readonly DocumentId[]): ReadonlyMap<DocumentId, Sha256Hex> {
  const found = new Map<DocumentId, Sha256Hex>();
  if (documents.length === 0) return found;
  const live = kernel.start.captures(documents);
  for (const [i, document] of documents.entries()) {
    const digest = live[i] ?? null;
    if (digest !== null) found.set(document, digest);
  }
  for (const json of inJson(documents.filter((one) => !found.has(one))))
    for (const row of kernel.rows(
      sql`SELECT document, sha256 FROM ${BYTES} WHERE archive = '' AND document IN (SELECT value FROM json_each(${json}))`,
    ))
      found.set(text(row, "document") as DocumentId, text(row, "sha256") as Sha256Hex);
  return found;
}

/** The archives that the record says some bytes were cut from, each with its own, which are as they were kept where the
 *  record holds it no more. One whose bytes nobody knows was never published, and is left out. */
const cutFrom = (kernel: Kernel, digests: readonly Sha256Hex[]): ReadonlyMap<DocumentId, Sha256Hex> =>
  bytesOf(kernel, digests.length === 0 ? [] : [...new Set(kernel.start.containers(digests).flat())]);

/** Every archive that holds one of some bytes, at any depth, by its digest. */
function archivesOf(kernel: Kernel, digests: Iterable<Sha256Hex>): ReadonlySet<Sha256Hex> {
  const given = new Set(digests);
  const found = new Set<Sha256Hex>();
  for (let asked = [...given]; asked.length > 0; ) {
    const above = new Set(cutFrom(kernel, asked).values());
    for (const json of inJson(asked))
      for (const row of kernel.rows(
        sql`SELECT DISTINCT archive FROM ${BYTES} WHERE archive <> '' AND sha256 IN (SELECT value FROM json_each(${json}))`,
      ))
        above.add(text(row, "archive") as Sha256Hex);
    asked = [...above].filter((one) => !given.has(one) && !found.has(one));
    for (const one of asked) found.add(one);
  }
  return found;
}

/** A document as an act states it, and what it is of, `null` where nothing is known of it. */
type Stated = { readonly document: DocumentId; readonly material: Sha256Hex; readonly bytes: Sha256Hex | null };

export function bytesStated(kernel: Kernel, documents: ActBrings["documents"]): readonly Stated[] {
  const known = bytesOf(
    kernel,
    documents.filter((one) => one.sealed).map((one) => one.document),
  );
  return documents.map(({ document, material, sealed }) => ({
    document,
    material,
    bytes: sealed ? (known.get(document) ?? null) : material,
  }));
}

// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
export const keepBytes: typeof Contract.keepBytes = (docket, tx, documents) => {
  const kernel = Kernel.of(docket);
  const its = kernel.joined(tx);
  const kept = new Set<DocumentId>();
  // Each archive is kept as a document is: it may be carried with this one alone, and be removed before another file
  // that was cut from it is published.
  const keep = (document: DocumentId, bytes: Sha256Hex): void => {
    if (kept.has(document)) return;
    kept.add(document);
    for (const archive of ["", ...archivesOf(kernel, [bytes])]) add(its, BYTES, { document, sha256: bytes, archive });
    for (const [archive, its] of cutFrom(kernel, [bytes])) keep(archive, its);
  };
  for (const { document, bytes } of bytesStated(kernel, documents)) if (bytes !== null) keep(document, bytes);
};

// ---- what a part names ----

/** Some documents, with every other of the same bytes; those bytes; everything they may be told by, which is those bytes
 *  and what was given; and the archives that hold them. */
export type Alike = {
  readonly documents: ReadonlySet<DocumentId>;
  readonly bytes: ReadonlySet<Sha256Hex>;
  readonly digests: ReadonlySet<Sha256Hex>;
  readonly archives: ReadonlySet<Sha256Hex>;
};

/** Everything of the same bytes as some documents, or as something under one of some fingerprints. */
function alike(kernel: Kernel, documents: readonly DocumentId[], given: readonly Sha256Hex[]): Alike {
  const bytes = new Set(bytesOf(kernel, documents).values());
  const digests = new Set([...given, ...bytes]);
  const all = new Set(documents);
  for (const json of inJson(digests))
    for (const row of kernel.rows(
      sql`SELECT DISTINCT document FROM ${BYTES} WHERE sha256 IN (SELECT value FROM json_each(${json}))`,
    ))
      all.add(text(row, "document") as DocumentId);
  return { documents: all, bytes, digests, archives: archivesOf(kernel, digests) };
}

/** Every document of the same bytes as one of some. */
export const sameAs = (kernel: Kernel, documents: readonly DocumentId[]): Alike => alike(kernel, documents, []);

const holds = ({ digests, archives }: Alike, digest: Sha256Hex): boolean => digests.has(digest) || archives.has(digest);

/** Whether a document is among them, by its id or by one of the digests it is told by, or is an archive that holds one. */
const isAlike = (named: Alike, document: DocumentId, ...by: readonly (Sha256Hex | null)[]): boolean =>
  named.documents.has(document) || by.some((one) => one !== null && holds(named, one));

const OF_A_DOCUMENT: ReadonlySet<string> = new Set(["original", "copy", "extracted_text"]);

/** The fingerprint of the document that a case file's path is of, `null` for a file that is no document's own: a
 *  container may hold others, and a signature or an attestation is about one. */
function fingerprintAt(path: string): Sha256Hex | null {
  const entry = readCaseFilePath(path);
  return entry !== null && "material" in entry && OF_A_DOCUMENT.has(entry.is) ? entry.material : null;
}

/** The digest that a case file's path gives of the file at it, `null` for one that gives none. */
export function digestAt(path: string): Sha256Hex | null {
  const entry = readCaseFilePath(path);
  return entry !== null && "sha256" in entry ? entry.sha256 : null;
}

/** The documents that a part of an order on a case's docket names, or `null` for a part that names none. An edition this
 *  copy lacks says nothing here, but the path in it is made with the document's fingerprint. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function documentsNamed(kernel: Kernel, of: Id<"CASE">, part: OrderedPart): Alike | null {
  const stated = (by: Parameters<Contract.EditionsAsked["documentsStated"]>[0]): readonly DocumentId[] =>
    kernel.editions.documentsStated(by).map((one) => one.document);
  switch (part.part) {
    case "material": {
      const { material } = part;
      const brought = kernel.rows(
        sql`SELECT DISTINCT captured_document FROM ${ENTRIES} WHERE captured_named = ${material} OR captured_sha256 = ${material}`,
      );
      return alike(
        kernel,
        [
          ...new Set([
            ...stated({ materials: [material] }),
            ...brought.map((row) => text(row, "captured_document") as DocumentId),
          ]),
        ],
        [material],
      );
    }
    case "file": {
      const material = fingerprintAt(part.path);
      if (material === null) return null;
      const isHeld = part.edition <= kernel.held(of).publishedAt.length;
      const documents = stated(
        isHeld ? { at: { case: of, edition: part.edition }, path: part.path } : { materials: [material] },
      );
      return isHeld && documents.length === 0 ? null : alike(kernel, [...new Set(documents)], [material]);
    }
    case "entry": {
      const row = kernel.one(
        sql`SELECT captured_document, captured_named, captured_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${part.entry} AND captured_document IS NOT NULL`,
      );
      return row === null
        ? null
        : alike(
            kernel,
            [text(row, "captured_document") as DocumentId],
            [text(row, "captured_named") as Sha256Hex, text(row, "captured_sha256") as Sha256Hex],
          );
    }
    case "edition":
    case "field":
      return null;
  }
}

/** Whether a part of an order on a case's docket names a document, as an act states it. */
export function isNamedBy(kernel: Kernel, of: Id<"CASE">, part: OrderedPart, its: Stated): boolean {
  const named = documentsNamed(kernel, of, part);
  return named !== null && isAlike(named, its.document, its.bytes, its.material);
}

/** Every entry that brings one of some documents, or states or carries one of their bytes, oldest first. */
export function entriesBringing(kernel: Kernel, { documents, digests }: Alike): readonly Row[] {
  const [ids, bytes] = [JSON.stringify([...documents]), JSON.stringify([...digests])];
  return kernel.rows(
    sql`SELECT case_id, entry, text_sha256, captured_named, captured_sha256 FROM ${ENTRIES} WHERE captured_document IN (SELECT value FROM json_each(${ids})) OR captured_named IN (SELECT value FROM json_each(${bytes})) OR captured_sha256 IN (SELECT value FROM json_each(${bytes})) ORDER BY write_order`,
  );
}

/** Where the documents that an order's parts name stand under a fingerprint that none of the parts gives. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function otherFormsOf(kernel: Kernel, of: Id<"CASE">, parts: readonly OrderedPart[]): readonly OtherForm[] {
  const given = new Set<string | null>(
    parts.map((part) => {
      if (part.part === "material") return part.material;
      if (part.part === "file") return fingerprintAt(part.path);
      if (part.part !== "entry") return null;
      const row = kernel.one(
        sql`SELECT captured_named FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${part.entry}`,
      );
      return row === null ? null : textOrNull(row, "captured_named");
    }),
  );
  // Two parts may name documents of the same bytes, so what a later one finds is added to what an earlier one did.
  const forms = new Map<
    Sha256Hex,
    {
      readonly part: number;
      readonly editions: Map<string, Contract.EditionRef>;
      readonly entries: Map<string, EntryRef>;
    }
  >();
  for (const [place, part] of parts.entries()) {
    const named = documentsNamed(kernel, of, part);
    if (named === null) continue;
    const at = (material: Sha256Hex) => {
      const held = forms.get(material) ?? { part: place, editions: new Map(), entries: new Map() };
      forms.set(material, held);
      return held;
    };
    for (const { material, at: ref } of kernel.editions.documentsStated({ documents: [...named.documents] }))
      if (!isDeleted(kernel, ref)) at(material).editions.set(`${ref.case} ${ref.edition}`, ref);
    for (const row of entriesBringing(kernel, named)) {
      const ref = entryRef(row);
      at(text(row, "captured_named") as Sha256Hex).entries.set(`${ref.case} ${ref.entry}`, ref);
    }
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

// ---- what stands against a document ----

/** Something that keeps documents out, by the entry that does. */
export type Against = { readonly by: EntryRef; readonly named: Alike };

/** The same of one part of an order, by its place among the order's. */
export type Ordered = Against & { readonly place: number; readonly effect: OrderEffect };

/** Each part of an order that stands and names a document, the earliest first. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export function* ordered(kernel: Kernel): Generator<Ordered> {
  for (const row of kernel.rows(
    sql`SELECT h.order_case, h.order_entry, h.place, h.effect, h.part FROM ${HOLDS} h WHERE NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = h.order_case AND e.order_entry = h.order_entry AND e.place = h.place) ORDER BY h.write_order`,
  )) {
    const by = entryRef(row, "order_case", "order_entry");
    const named = documentsNamed(kernel, by.case, JSON.parse(text(row, "part")) as OrderedPart);
    if (named !== null) yield { by, named, place: whole(row, "place"), effect: text(row, "effect") as OrderEffect };
  }
}

/** Each deletion as unlawful to hold that no owner has lifted, with what it deleted, the earliest first. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function* unlawful(kernel: Kernel): Generator<Against> {
  for (const row of kernel.rows(
    sql`SELECT d.case_id, d.entry, d.kind, d.target, s.edition FROM ${ENTRIES} d LEFT JOIN ${STAMPS} s ON s.by_case = d.case_id AND s.by_entry = d.entry AND s.stamp = 'deleted' WHERE d.ground = 'unlawful_to_hold' AND NOT EXISTS (SELECT 1 FROM ${LET_IN} l WHERE l.case_id = d.case_id AND l.entry = d.entry) ORDER BY d.write_order`,
  )) {
    const by = entryRef(row);
    if (row["kind"] === "copy_deletion") {
      const named = documentsNamed(kernel, by.case, { part: "entry", entry: whole(row, "target") });
      if (named !== null) yield { by, named };
      continue;
    }
    const at = { case: by.case, edition: whole(row, "edition") };
    const { editions } = kernel;
    const stated = editions.documentsStated({ at, path: null });
    yield {
      by,
      named: alike(
        kernel,
        stated.map((one) => one.document),
        stated.flatMap(({ material }) => [material, ...editions.documentFiles(at, material)]),
      ),
    };
  }
}

type Bar = Refused<MaterialUnderOrder | MaterialUnlawful | BytesUnknown | WordsUnderOrder, RefusalDetail>;

/** Everything against what an act brings, each once. */
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export function barsAgainst(kernel: Kernel, { documents, files, words }: ActBrings): readonly Bar[] {
  const bars = new Map<string, Bar>();
  const bar = (code: Bar["code"], detail: RefusalDetail): void => {
    const key = `${code} ${detail.file ?? detail.at}`;
    if (!bars.has(key)) bars.set(key, refuse(code, detail));
  };
  if (documents.length > 0 || files.length > 0) {
    const [orders, deletions] = [[...ordered(kernel)], [...unlawful(kernel)]];
    /** Judges what is told by some digests, the first as the act states it: by the order over one of them wherever it
     *  stands, or, of what its reach was found without, over what it is. */
    const judge = (told: readonly [Sha256Hex, ...Sha256Hex[]], is: (one: Against) => boolean): void => {
      const [file] = told;
      const order = firstWithheld(kernel, "file", told)?.by ?? orders.find(is)?.by;
      if (order !== undefined) bar("material_under_order", { file, order });
      const deletion = deletions.find(is);
      if (deletion !== undefined) bar("material_unlawful", { file, order: deletion.by });
    };
    for (const file of files) judge([file], ({ named }) => holds(named, file));
    for (const { document, material, bytes } of bytesStated(kernel, documents)) {
      const told = bytes === null ? ([material] as const) : ([material, bytes] as const);
      judge(told, ({ named }) => isAlike(named, document, ...told));
      if (bytes === null) bar("bytes_unknown", { file: material });
    }
  }
  for (const { at, says } of words) {
    const order = firstWithheld(kernel, "words", [wordsDigest(says)])?.by;
    if (order !== undefined) bar("words_under_order", { at, order });
  }
  return [...bars.values()];
}

export const barsOver: typeof Contract.barsOver = (docket, brings) => barsAgainst(Kernel.of(docket), brings);

const firstOver = (kernel: Kernel, document: DocumentId, all: Iterable<Against>): EntryRef | null => {
  const bytes = bytesOf(kernel, [document]).get(document) ?? null;
  for (const one of all) if (isAlike(one.named, document, bytes)) return one.by;
  return null;
};

export const orderOver: typeof Contract.orderOver = (docket, document) => {
  const kernel = Kernel.of(docket);
  return firstOver(kernel, document, ordered(kernel));
};

export const unlawfulOver: typeof Contract.unlawfulOver = (docket, document) => {
  const kernel = Kernel.of(docket);
  return firstOver(kernel, document, unlawful(kernel));
};

// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const letInAgain: typeof Contract.letInAgain = (docket, { case: of, entry }, owner) => {
  const kernel = Kernel.of(docket);
  const deletion = kernel.one(
    sql`SELECT 1 AS held FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry} AND ground = 'unlawful_to_hold'`,
  );
  if (deletion === null) return refuse("entry_unknown");
  if (!kernel.owns(owner, kernel.held(of).project)) return refuse("signer_not_owner");
  const lifted = kernel.one(sql`SELECT 1 AS held FROM ${LET_IN} WHERE case_id = ${of} AND entry = ${entry}`);
  if (lifted === null)
    must(
      kernel.write(SYSTEM, (tx) => {
        add(tx, LET_IN, { case_id: of, entry, at: kernel.now() });
        return accept(true);
      }),
      "that something is let in again",
    );
  return accept(true);
};
