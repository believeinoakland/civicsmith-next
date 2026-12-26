// One document in each form it is published in: of which bytes each is, which documents an entry deleted as unlawful to
// hold, and whether an act brings one of those. A deletion changes none of these answers. Nothing here is for a reader.
import type { Id, Refused, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type {
  ActBrings,
  BytesUnknown,
  EditionRef,
  EntryRef,
  MaterialUnlawful,
  OtherForm,
  RefusalDetail,
} from "../contract.ts";
import { add, inJson, Kernel, text, whole } from "./kernel.ts";
import { accept, must, refuse } from "./outcome.ts";
import { documentsDeleted } from "./standing.ts";
import { BYTES, ENTRIES, LET_IN, STAMPS, SYSTEM } from "./tables.ts";

type DocumentId = Id<string>;

export const entryRef = (row: Row): EntryRef => ({
  case: text(row, "case_id") as Id<"CASE">,
  entry: whole(row, "entry"),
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

function bytesStated(kernel: Kernel, documents: ActBrings["documents"]): readonly Stated[] {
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

// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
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

// ---- what is of the same bytes ----

/** Some documents, with every other of the same bytes; those bytes; everything they may be told by, which is those bytes
 *  and what was given; and the archives that hold them. */
type Alike = {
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

// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const sameDocuments: typeof Contract.sameDocuments = (docket, given, files) => {
  const { documents, digests, archives } = alike(Kernel.of(docket), given, files);
  return { documents: [...documents], files: [...new Set([...digests, ...archives])] };
};

const holds = ({ digests, archives }: Alike, digest: Sha256Hex): boolean => digests.has(digest) || archives.has(digest);

/** Whether a document is among them, by its id or by one of the digests it is told by, or is an archive that holds one. */
const isAlike = (named: Alike, document: DocumentId, ...by: readonly (Sha256Hex | null)[]): boolean =>
  named.documents.has(document) || by.some((one) => one !== null && holds(named, one));

/** Every entry that brings one of some documents, or states or carries one of their bytes, oldest first. */
export function entriesBringing(kernel: Kernel, { documents, digests }: Alike): readonly Row[] {
  const [ids, bytes] = [JSON.stringify([...documents]), JSON.stringify([...digests])];
  return kernel.rows(
    sql`SELECT case_id, entry FROM ${ENTRIES} WHERE captured_document IN (SELECT value FROM json_each(${ids})) OR captured_named IN (SELECT value FROM json_each(${bytes})) OR captured_sha256 IN (SELECT value FROM json_each(${bytes})) ORDER BY write_order`,
  );
}

// ---- what a document's deletion takes ----

const keyOf = ({ case: of, edition }: EditionRef): string => `${of} ${edition}`;

/** How many digests the record is asked of at once. */
const ASKED_AT_ONCE = 500;
/** Whether a file is an archive that holds a document published, as was kept when that was published, or as the record
 *  has learned since. */
function isKnownArchive(kernel: Kernel, file: Sha256Hex): boolean {
  if (kernel.one(sql`SELECT 1 AS held FROM ${BYTES} WHERE archive = ${file} LIMIT 1`) !== null) return true;
  const published = kernel
    .rows(sql`SELECT DISTINCT sha256 FROM ${BYTES} WHERE archive = '' AND sha256 <> ${file}`)
    .map((row) => text(row, "sha256") as Sha256Hex);
  for (let from = 0; from < published.length; from += ASKED_AT_ONCE)
    if (archivesOf(kernel, published.slice(from, from + ASKED_AT_ONCE)).has(file)) return true;
  return false;
}

/** What the deletion of a document, with every other of the same bytes, takes from some editions of a case, or why it
 *  takes nothing: for each edition that carries anything of it, each fingerprint it states of it, and each other file there that holds it, by its digest: an archive that came with another document, or that is a
 *  document there itself, though the document came in it too. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function documentGoing(
  kernel: Kernel,
  concerned: readonly EditionRef[],
  material: Sha256Hex,
): DocumentPlaces | "material_unknown" | "already_deleted" {
  const { editions } = kernel;
  const isConcerned = (at: EditionRef): boolean => concerned.some((one) => keyOf(one) === keyOf(at));
  const stating = editions.documentsStated({ materials: [material] }).filter((one) => isConcerned(one.at));
  const isArchive = (): boolean =>
    editions.carrying([material]).some(({ at }) => at.some(isConcerned)) ? isKnownArchive(kernel, material) : false;
  const wasTaken = (): boolean =>
    concerned.some((at) => documentsDeleted(kernel, at).some((one) => one.material === material));
  if (stating.length === 0 && !isArchive()) return wasTaken() ? "already_deleted" : "material_unknown";

  const named = alike(kernel, [...new Set(stating.map((one) => one.document))], [material]);
  const forms = editions
    .documentsStated({ documents: [...named.documents] })
    .filter((one) => isConcerned(one.at))
    .map(({ at, material: its }) => ({ at, material: its, files: editions.documentFiles(at, its) }));
  const holding = [...new Set([...named.digests, ...named.archives])];
  const stated = new Set(
    editions.documentsStated({ materials: holding }).map((one) => `${keyOf(one.at)} ${one.material}`),
  );
  const carriers = new Map(
    editions
      .carrying([...new Set([...forms.flatMap(({ files }) => files), ...holding])])
      .map(({ file, at }) => [file, new Set(at.map(keyOf))]),
  );
  const from = concerned.flatMap((at) => {
    const isHere = (file: Sha256Hex): boolean => carriers.get(file)?.has(keyOf(at)) === true;
    const its = forms.filter((one) => keyOf(one.at) === keyOf(at) && one.files.some(isHere));
    const beside = holding.filter(
      (file) => isHere(file) && (stated.has(`${keyOf(at)} ${file}`) || !its.some(({ files }) => files.includes(file))),
    );
    return [...new Set([...its.map((one) => one.material), ...beside])].map((one) => ({ at, material: one }));
  });
  if (from.length > 0) return from;
  return forms.some(({ files }) => files.length > 0) || wasTaken() ? "already_deleted" : "material_unknown";
}
/** Each edition a document is deleted from, with what it goes by there. */
export type DocumentPlaces = readonly { readonly at: EditionRef; readonly material: Sha256Hex }[];

/** The other forms under which a document's deletion takes it. */
export function formsGoing(from: DocumentPlaces, given: Sha256Hex): readonly OtherForm[] {
  const forms = new Map<Sha256Hex, EditionRef[]>();
  for (const { at, material } of from)
    if (material !== given) forms.set(material, [...(forms.get(material) ?? []), at]);
  return [...forms].map(([material, editions]) => ({ material, editions }));
}

// ---- what stands against a document ----

/** Something that keeps documents out, by the entry that does. */
type Against = { readonly by: EntryRef; readonly named: Alike };

/** What an entry whose copy was deleted brought. */
function broughtBy(kernel: Kernel, { case: of, entry }: EntryRef): Alike {
  const row = kernel.one(
    sql`SELECT captured_document, captured_named, captured_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`,
  );
  if (row === null) throw new Error("public-docket: an entry whose copy was deleted is not held");
  return alike(
    kernel,
    [text(row, "captured_document") as DocumentId],
    [text(row, "captured_named") as Sha256Hex, text(row, "captured_sha256") as Sha256Hex],
  );
}

/** Each deletion as unlawful to hold that no owner has lifted, with what it deleted, the earliest first. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function* unlawful(kernel: Kernel): Generator<Against> {
  for (const row of kernel.rows(
    sql`SELECT d.case_id, d.entry, d.kind, d.target FROM ${ENTRIES} d WHERE d.ground = 'unlawful_to_hold' AND NOT EXISTS (SELECT 1 FROM ${LET_IN} l WHERE l.case_id = d.case_id AND l.entry = d.entry) ORDER BY d.write_order`,
  )) {
    const by = entryRef(row);
    if (row["kind"] === "copy_deletion") {
      yield { by, named: broughtBy(kernel, { case: by.case, entry: whole(row, "target") }) };
      continue;
    }
    const gone = kernel
      .rows(sql`SELECT edition, material FROM ${STAMPS} WHERE case_id = ${by.case} AND entry = ${by.entry}`)
      .map((one) => ({ edition: whole(one, "edition"), material: text(one, "material") as Sha256Hex }));
    const { editions } = kernel;
    yield {
      by,
      named: alike(
        kernel,
        editions.documentsStated({ materials: gone.map((one) => one.material) }).map((one) => one.document),
        gone.flatMap(({ edition, material }) => [
          material,
          ...editions.documentFiles({ case: by.case, edition }, material),
        ]),
      ),
    };
  }
}

type Bar = Refused<MaterialUnlawful | BytesUnknown, RefusalDetail>;

/** Everything against what an act brings, each once. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export function barsAgainst(kernel: Kernel, { documents, files }: ActBrings): readonly Bar[] {
  if (documents.length === 0 && files.length === 0) return [];
  const bars = new Map<string, Bar>();
  const bar = (code: Bar["code"], file: Sha256Hex, by?: EntryRef): void => {
    const key = `${code} ${file}`;
    if (!bars.has(key)) bars.set(key, refuse(code, by === undefined ? { file } : { file, by }));
  };
  const deletions = [...unlawful(kernel)];
  const judge = (file: Sha256Hex, is: (one: Against) => boolean): void => {
    const by = deletions.find(is)?.by;
    if (by !== undefined) bar("material_unlawful", file, by);
  };
  for (const file of files) judge(file, ({ named }) => holds(named, file));
  for (const { document, material, bytes } of bytesStated(kernel, documents)) {
    judge(material, ({ named }) => isAlike(named, document, material, bytes));
    if (bytes === null) bar("bytes_unknown", material);
  }
  return [...bars.values()];
}

export const barsOver: typeof Contract.barsOver = (docket, brings) => barsAgainst(Kernel.of(docket), brings);

export const unlawfulOver: typeof Contract.unlawfulOver = (docket, document) => {
  const kernel = Kernel.of(docket);
  const bytes = bytesOf(kernel, [document]).get(document) ?? null;
  for (const one of unlawful(kernel)) if (isAlike(one.named, document, bytes)) return one.by;
  return null;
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
