// Every file the published record has, by digest: where each is carried, and its bytes. Bytes leave this package
// here and nowhere else.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { readFile, sql } from "@civicsmith/kernel-store";
import { MANIFEST_PATH, type Manifest } from "@civicsmith/slice-case-judging";
import { type EditionRef, type EntryRef, entriesCarrying, entryTextOf } from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import type { CaseArchives, FilePlace } from "../contract.ts";
import { destroyedBy } from "./deletion.ts";
import { editionRef, Kernel, text, textOrNull, whole } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { ARCHIVED, ARCHIVES, EDITIONS, FILES, NAMINGS } from "./tables.ts";
import { takenBy, takenPaths, timesTaken } from "./taken.ts";
import { textOf, textRange } from "./texts.ts";
import { utf8 } from "./utf8.ts";

/** One place a digest stands in, and whether and where its bytes are held there; or that it stood in an edition, or as
 *  an entry's copy, and was deleted since. An entry's text is the docket's to give. */
type Placed = {
  readonly place: FilePlace;
  readonly bytes: number | null;
  readonly held: "text" | "file" | "entry" | null;
};
const goneFrom = (place: FilePlace): EntryRef | null => ("deletedBy" in place ? place.deletedBy : null);

/** Every place the published record has a digest. */
function placesOf(kernel: Kernel, digest: Sha256Hex): readonly Placed[] {
  /** A file or an archive in an edition as it is now: of one that went with a document, that it was there. */
  const inEdition = (at: EditionRef, place: FilePlace, bytes: number): Placed => {
    const gone = takenBy(kernel, at, digest);
    return gone === null ? { place, bytes, held: "file" } : { place: { at, deletedBy: gone }, bytes: null, held: null };
  };
  const files = kernel
    .rows(sql`SELECT case_id, edition, path, bytes, held FROM ${FILES} WHERE sha256 = ${digest} ORDER BY write_order`)
    .map((row): Placed => {
      const at = editionRef(row);
      const path = text(row, "path");
      const place = { at, path };
      const bytes = whole(row, "bytes");
      return text(row, "held") === "text" ? { place, bytes, held: "text" } : inEdition(at, place, bytes);
    });
  const manifests = kernel
    .rows(sql`SELECT case_id, edition, manifest_bytes FROM ${EDITIONS} WHERE manifest = ${digest} ORDER BY write_order`)
    .map(
      (row): Placed => ({
        place: { at: editionRef(row), path: MANIFEST_PATH },
        bytes: whole(row, "manifest_bytes"),
        held: "text",
      }),
    );
  const archives = kernel
    .rows(sql`SELECT case_id, edition, part, bytes FROM ${ARCHIVES} WHERE sha256 = ${digest} ORDER BY write_order`)
    .map((row): Placed => {
      const at = editionRef(row);
      return inEdition(at, { at, archive: whole(row, "part") }, whole(row, "bytes"));
    });
  const entries = entriesCarrying(kernel.start.docket, digest).map(
    ({ docket, as, bytes, deletedBy: gone }): Placed =>
      as === "entry"
        ? { place: { docket, as }, bytes, held: "entry" }
        : gone === null
          ? { place: { docket, as }, bytes, held: "file" }
          : { place: { docket, as, deletedBy: gone }, bytes: null, held: null },
  );
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  const named = kernel
    .rows(
      sql`SELECT n.case_id, n.edition FROM ${NAMINGS} n JOIN ${EDITIONS} e ON e.case_id = n.case_id AND e.edition = n.edition WHERE n.name = ${digest} AND n.fingerprint = 1 ORDER BY e.write_order`,
    )
    .map((row): Placed => ({ place: { at: editionRef(row), fingerprintOnly: true }, bytes: null, held: null }));
  return [...files, ...manifests, ...archives, ...entries, ...named];
}

// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
export const whereIs: typeof Contract.whereIs = (publication, digest) => {
  const places = placesOf(Kernel.of(publication), digest);
  return places.length === 0 ? refuse("file_unknown") : accept(places.map(({ place }) => place));
};

export const placesCarrying: typeof Contract.placesCarrying = (publication, files) => {
  const kernel = Kernel.of(publication);
  return files.map((file) => ({
    file,
    at: placesOf(kernel, file).flatMap(({ place, held }) => (held === null ? [] : [place])),
  }));
};

// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const publishedPlaces: typeof Contract.publishedPlaces = (publication) => (capture) =>
  placesCarrying(publication, [capture]).flatMap(({ at }) =>
    at.flatMap((place): ReturnType<ReturnType<typeof Contract.publishedPlaces>> => {
      // The manifest lists every file but itself.
      if ("path" in place)
        return place.path === MANIFEST_PATH
          ? []
          : [{ case: place.at.case, edition: place.at.edition, path: place.path }];
      return "as" in place && place.as === "captured_copy"
        ? [{ case: place.docket.case, entry: place.docket.entry }]
        : [];
    }),
  );

export const destroyedAt: typeof Contract.destroyedAt = (publication, by) => destroyedBy(Kernel.of(publication), by);

/** A file that may be served: its size and where its bytes are held. */
function served(kernel: Kernel, digest: Sha256Hex) {
  const places = placesOf(kernel, digest);
  const carried = places.filter(({ held }) => held !== null);
  const [first] = carried;
  if (first === undefined || first.bytes === null) {
    const gone = places.map(({ place }) => goneFrom(place)).find((by) => by !== null);
    return gone === undefined ? refuse("file_unknown") : refuse("file_deleted", { by: gone });
  }
  // A digest may be a text held here, an entry's and a file brought here at once, and each gives the same bytes.
  const held = (["text", "entry", "file"] as const).find((one) => carried.some((place) => place.held === one));
  return accept({ bytes: first.bytes, held });
}

export const publishedFileSize: typeof Contract.publishedFileSize = (publication, digest) => {
  const file = served(Kernel.of(publication), digest);
  return file.ok ? accept(file.value.bytes) : file;
};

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
  const end = Math.min(size, offset + length);
  if (file.value.held === "text") return accept({ bytes: textRange(kernel, digest, offset, end), size });
  const signed = entryTextOf(kernel.start.docket, digest);
  if (signed === null) throw new Error("publication: an entry's text is not held");
  return accept({ bytes: utf8(signed).slice(offset, end), size });
};

// ---- the case file ----

/** How far the archives of an edition have come. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
function archivesOf(kernel: Kernel, ref: EditionRef): CaseArchives {
  const ended = kernel.one(
    sql`SELECT lost FROM ${ARCHIVED} WHERE case_id = ${ref.case} AND edition = ${ref.edition} AND taken = ${timesTaken(kernel, ref)}`,
  );
  if (ended === null) return { state: "being_written" };
  const lost = textOrNull(ended, "lost");
  if (lost !== null) return { state: "stopped", lost: lost as Sha256Hex };
  const parts = kernel
    .rows(
      sql`SELECT sha256, bytes FROM ${ARCHIVES} WHERE case_id = ${ref.case} AND edition = ${ref.edition} ORDER BY part`,
    )
    .map((row) => ({ sha256: text(row, "sha256") as Sha256Hex, bytes: whole(row, "bytes") }))
    .filter(({ sha256 }) => takenBy(kernel, ref, sha256) === null);
  return { state: "written", parts };
}

// canon:fp4kz9 — What the case file holds
export const caseFileOf: typeof Contract.caseFileOf = (publication, ref) => {
  const kernel = Kernel.of(publication);
  const row = kernel.one(
    sql`SELECT manifest, complete_edition FROM ${EDITIONS} WHERE case_id = ${ref.case} AND edition = ${ref.edition}`,
  );
  if (row === null) return refuse("edition_unknown");
  const digest = text(row, "manifest") as Sha256Hex;
  return accept({
    manifest: JSON.parse(textOf(kernel, digest)) as Manifest,
    sha256: digest,
    completeEdition: text(row, "complete_edition") as Sha256Hex,
    archives: archivesOf(kernel, ref),
    deleted: takenPaths(kernel, ref),
  });
};
