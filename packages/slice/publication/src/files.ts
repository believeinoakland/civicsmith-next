// Every file the published record has, by digest: where each is carried, whether an order withholds it, and its bytes.
// Bytes leave this package here and nowhere else.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, readFile, sql } from "@civicsmith/kernel-store";
import { MANIFEST_PATH, type Manifest, readCaseFilePath } from "@civicsmith/slice-case-document";
import type * as Contract from "../contract.ts";
import type { CaseArchives, EditionRef, EntryRef, FilePlace, OrderRef } from "../contract.ts";
import { copyDeletedBy, deletedBy, destroyedBy } from "./deletion.ts";
import { Kernel, text, textOrNull, whole } from "./kernel.ts";
import { entryWithheldBy, firstWithheld, type Standing, wholeWithheldBy, withheldFrom } from "./orders.ts";
import { accept, refuse } from "./outcome.ts";
import { ARCHIVED, ARCHIVES, EDITIONS, ENDS, ENTRIES, FILES, NAMINGS, REACH } from "./tables.ts";
import { textOf, textRange } from "./texts.ts";

/** One place a digest stands in: whether its bytes are carried there, where they are held, and the order that withholds
 *  it there; or that it stood in an edition, or as an entry's copy, since deleted. */
type Placed = {
  readonly place: FilePlace;
  readonly bytes: number | null;
  readonly held: "text" | "file" | null;
  readonly by: OrderRef | null;
};
const goneFrom = (place: FilePlace): EntryRef | null => ("deletedBy" in place ? place.deletedBy : null);

const refOf = (row: Row): EditionRef => ({ case: text(row, "case_id") as Id<"CASE">, edition: whole(row, "edition") });

const editionWithheldBy = (standing: readonly Standing[]): OrderRef | null =>
  standing.find(({ reached }) => reached === "edition")?.withholding.by ?? null;
const anyFieldWithheldBy = (standing: readonly Standing[]): OrderRef | null =>
  standing.find(({ reached }) => reached === "field")?.withholding.by ?? null;

/** The order that withholds a file of a case file because of what else of its edition is withheld. */
function byItsEdition(standing: readonly Standing[], path: string): OrderRef | null {
  const is = readCaseFilePath(path)?.is;
  // The case's text and the complete edition hold every field; a finding's text holds what the whole text says of it,
  // and a file for one field of it is withheld by its own digest.
  if (is === "case_document" || is === "complete_edition")
    return wholeWithheldBy(standing) ?? anyFieldWithheldBy(standing);
  return is === "finding" ? wholeWithheldBy(standing) : editionWithheldBy(standing);
}

/** The fields a path of a case file is made with, or that hold one: a finding's key and a document's digest. */
const NAMES_A_PATH = /^(?:(?:chain|findings)(?:\[\d+\](?:\.key)?)?|materials(?:\[\d+\](?:\.sha256)?)?)$/;

/** The order that withholds a manifest, which states every path of its case file, or `null`. A digest alone tells
 *  nothing withheld; a path made with a withheld key or digest does. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
const manifestWithheldBy = (standing: readonly Standing[]): OrderRef | null =>
  wholeWithheldBy(standing) ??
  standing.find(({ withholding: { at } }) => at !== null && NAMES_A_PATH.test(at))?.withholding.by ??
  null;

/** The order that withholds an archive: it holds the manifest, the case's text or complete edition, or a file withheld
 *  by digest. */
function archiveWithheldBy(
  kernel: Kernel,
  ref: EditionRef,
  part: number,
  standing: readonly Standing[],
): OrderRef | null {
  const manifest = manifestWithheldBy(standing);
  if (manifest !== null) return manifest;
  const files = kernel.rows(
    sql`SELECT f.path, r.order_case, r.order_entry FROM ${FILES} f LEFT JOIN ${REACH} r ON r.sha256 = f.sha256 AND r.reached = 'file' AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) WHERE f.case_id = ${ref.case} AND f.edition = ${ref.edition} AND f.part = ${part} AND (r.sha256 IS NOT NULL OR f.path NOT LIKE '%/%')`,
  );
  for (const row of files) {
    if (row["order_case"] !== null) return { case: row["order_case"] as Id<"CASE">, entry: Number(row["order_entry"]) };
    const by = byItsEdition(standing, text(row, "path"));
    if (by !== null) return by;
  }
  return null;
}

/** Every place the published record has a digest. */
function placesOf(kernel: Kernel, digest: Sha256Hex): readonly Placed[] {
  const seen = new Map<string, readonly Standing[]>();
  const standingAt = (ref: EditionRef): readonly Standing[] => {
    const key = `${ref.case} ${ref.edition}`;
    const held = seen.get(key) ?? withheldFrom(kernel, ref);
    seen.set(key, held);
    return held;
  };
  /** A place in an edition as it is now: of one deleted, that it was. */
  const inEdition = (at: EditionRef, placed: () => Placed): Placed => {
    const gone = deletedBy(kernel, at);
    return gone === null ? placed() : { place: { at, deletedBy: gone }, bytes: null, held: null, by: null };
  };
  const files = kernel
    .rows(sql`SELECT case_id, edition, path, bytes, held FROM ${FILES} WHERE sha256 = ${digest} ORDER BY write_order`)
    .map((row): Placed => {
      const at = refOf(row);
      const path = text(row, "path");
      return inEdition(at, () => ({
        place: { at, path },
        bytes: whole(row, "bytes"),
        held: text(row, "held") as "text" | "file",
        by: byItsEdition(standingAt(at), path),
      }));
    });
  const manifests = kernel
    .rows(sql`SELECT case_id, edition, manifest_bytes FROM ${EDITIONS} WHERE manifest = ${digest} ORDER BY write_order`)
    .map((row): Placed => {
      const at = refOf(row);
      return inEdition(at, () => ({
        place: { at, path: MANIFEST_PATH },
        bytes: whole(row, "manifest_bytes"),
        held: "text",
        by: manifestWithheldBy(standingAt(at)),
      }));
    });
  const archives = kernel
    .rows(sql`SELECT case_id, edition, part, bytes FROM ${ARCHIVES} WHERE sha256 = ${digest} ORDER BY write_order`)
    .map((row): Placed => {
      const at = refOf(row);
      const part = whole(row, "part");
      return inEdition(at, () => ({
        place: { at, archive: part },
        bytes: whole(row, "bytes"),
        held: "file",
        by: archiveWithheldBy(kernel, at, part, standingAt(at)),
      }));
    });
  /** An entry's captured copy as it is now: of one deleted, that it was. */
  const copyAt = (docket: OrderRef, bytes: number): Placed => {
    const by = copyDeletedBy(kernel, docket.case, docket.entry);
    return by === null
      ? { place: { docket, as: "captured_copy" }, bytes, held: "file", by: null }
      : {
          place: { docket, as: "captured_copy", deletedBy: { case: by.case, entry: by.entry } },
          bytes: null,
          held: null,
          by: null,
        };
  };
  const entries = kernel
    .rows(
      sql`SELECT case_id, entry, text_sha256, text_bytes, captured_sha256, captured_bytes FROM ${ENTRIES} WHERE text_sha256 = ${digest} OR (captured_sha256 = ${digest} AND captured_bytes IS NOT NULL) ORDER BY write_order`,
    )
    .map((row): Placed => {
      const docket: OrderRef = { case: text(row, "case_id") as Id<"CASE">, entry: whole(row, "entry") };
      return row["text_sha256"] === digest
        ? {
            place: { docket, as: "entry" },
            bytes: whole(row, "text_bytes"),
            held: "text",
            by: entryWithheldBy(kernel, docket.case, docket.entry),
          }
        : copyAt(docket, whole(row, "captured_bytes"));
    });
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  const named = kernel
    .rows(
      sql`SELECT n.case_id, n.edition FROM ${NAMINGS} n JOIN ${EDITIONS} e ON e.case_id = n.case_id AND e.edition = n.edition WHERE n.name = ${digest} AND n.fingerprint = 1 ORDER BY e.write_order`,
    )
    .map((row): Placed => {
      const at = refOf(row);
      return {
        place: { at, fingerprintOnly: true },
        bytes: null,
        held: null,
        by: editionWithheldBy(standingAt(at)),
      };
    });
  return [...files, ...manifests, ...archives, ...entries, ...named];
}

/** The order that withholds a digest: one that names it, or what it is the bytes of, wherever it is; or, where every
 *  place it still stands in is withheld, the first of those. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
function withheldBy(kernel: Kernel, digest: Sha256Hex, places: readonly Placed[]): OrderRef | null {
  const named = firstWithheld(kernel, "file", [digest]);
  if (named !== null) return named.by;
  const standing = places.filter(({ place }) => goneFrom(place) === null);
  return standing.every(({ by }) => by !== null) ? (standing[0]?.by ?? null) : null;
}

// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
export const whereIs: typeof Contract.whereIs = (publication, digest) => {
  const kernel = Kernel.of(publication);
  const places = placesOf(kernel, digest);
  if (places.length === 0) return refuse("file_unknown");
  const order = withheldBy(kernel, digest, places);
  return order === null ? accept(places.map(({ place }) => place)) : refuse("file_withheld", { order });
};

export const placesCarrying: typeof Contract.placesCarrying = (publication, files) => {
  const kernel = Kernel.of(publication);
  return files.map((file) => ({
    file,
    at: placesOf(kernel, file).flatMap(({ place, held }) => (held === null ? [] : [place])),
  }));
};

export const destroyedAt: typeof Contract.destroyedAt = (publication, by) => destroyedBy(Kernel.of(publication), by);

/** A file that may be served: its size and where its bytes are held. */
function served(kernel: Kernel, digest: Sha256Hex) {
  const places = placesOf(kernel, digest);
  const carried = places.filter(({ held }) => held !== null);
  const [first] = carried;
  if (first === undefined || first.bytes === null) {
    // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
    const gone = places.map(({ place }) => goneFrom(place)).find((by) => by !== null);
    return gone === undefined ? refuse("file_unknown") : refuse("file_deleted", { order: gone });
  }
  const order = withheldBy(kernel, digest, carried);
  if (order !== null) return refuse("file_withheld", { order });
  // A digest may be both a text of this package's and a file brought to it, and either gives the same bytes.
  return accept({ bytes: first.bytes, held: carried.some(({ held }) => held === "text") ? "text" : "file" });
}

export const publishedFileSize: typeof Contract.publishedFileSize = (publication, digest) => {
  const file = served(Kernel.of(publication), digest);
  return file.ok ? accept(file.value.bytes) : file;
};

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const readPublishedFile: typeof Contract.readPublishedFile = async (publication, digest, range) => {
  const kernel = Kernel.of(publication);
  const file = served(kernel, digest);
  if (!file.ok) return file;
  if (file.value.held === "file") {
    const read = await readFile(kernel.start.files, digest, range);
    if (read.ok) return read;
    return refuse(read.code === "file_absent" ? "file_lost" : read.code);
  }
  const { offset, length } = range;
  const { bytes: size } = file.value;
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 1 || offset >= size)
    return refuse("range_malformed");
  return accept({ bytes: textRange(kernel, digest, offset, Math.min(size, offset + length)), size });
};

// ---- the case file ----

/** How far the archives of an edition have come. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
function archivesOf(kernel: Kernel, ref: EditionRef): CaseArchives {
  const ended = kernel.one(sql`SELECT lost FROM ${ARCHIVED} WHERE case_id = ${ref.case} AND edition = ${ref.edition}`);
  if (ended === null) return { state: "being_written" };
  const lost = textOrNull(ended, "lost");
  if (lost !== null) return { state: "stopped", lost: lost as Sha256Hex };
  const parts = kernel
    .rows(
      sql`SELECT sha256, bytes FROM ${ARCHIVES} WHERE case_id = ${ref.case} AND edition = ${ref.edition} ORDER BY part`,
    )
    .map((row) => ({ sha256: text(row, "sha256") as Sha256Hex, bytes: whole(row, "bytes") }));
  return { state: "written", parts };
}

// canon:fp4kz9 — What the case file holds
export const caseFileOf: typeof Contract.caseFileOf = (publication, ref) => {
  const kernel = Kernel.of(publication);
  const row = kernel.one(
    sql`SELECT manifest, complete_edition FROM ${EDITIONS} WHERE case_id = ${ref.case} AND edition = ${ref.edition}`,
  );
  if (row === null) return refuse("edition_unknown");
  const gone = deletedBy(kernel, ref);
  if (gone !== null) return refuse("edition_deleted", { order: gone });
  const digest = text(row, "manifest") as Sha256Hex;
  return accept({
    manifest: JSON.parse(textOf(kernel, digest)) as Manifest,
    sha256: digest,
    completeEdition: text(row, "complete_edition") as Sha256Hex,
    archives: archivesOf(kernel, ref),
  });
};
