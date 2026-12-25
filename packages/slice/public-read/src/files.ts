// Every file the door serves. What an order withholds is judged again at each read, and what may be shown inside a page
// is only what Civicsmith itself wrote.
import { type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { RangeMalformed } from "@civicsmith/kernel-store";
import { type CaseFormat } from "@civicsmith/slice-case-document";
import { MANIFEST_PATH, readCaseFilePath } from "@civicsmith/slice-case-judging";
import { type EditionRef, type EntryRef, type OrderRef } from "@civicsmith/slice-public-docket";
import {
  caseFileOf,
  type FilePlace,
  publishedEdition,
  publishedFileSize,
  readPublishedFile,
  whereIs,
} from "@civicsmith/slice-publication";
import { openingSpecification, SEAL_FORMAT, type SealFormat } from "@civicsmith/slice-seal-format";
import { caseFileSpecification } from "@civicsmith/tool-case-checker";
import type { ByteRange, PageTarget, PublicFile, PublicRefusal, PublicTarget } from "../contract.ts";
import { logoBytes, logoOf } from "./face.ts";
import type { Kernel } from "./kernel.ts";
import { copiedSlug, teamKeys, writePublishedKeys } from "./keys.ts";
import { casesLacking } from "./later.ts";
import { accept, refuse } from "./outcome.ts";
import { openingDeletedBy, openingOf, openingOrder } from "./seals.ts";
import { pathJudge } from "./shown.ts";
import { utf8 } from "./text.ts";

type FileOutcome = Outcome<PublicFile, PublicRefusal, { readonly order?: EntryRef }>;
type FileTarget = Exclude<PublicTarget, PageTarget>;

const TEXT = "text/plain; charset=utf-8";
const JSON_TEXT = "application/json; charset=utf-8";
const BYTES = "application/octet-stream";

/** Whether a file of a size has bytes at a range, which ends with the file where it goes past it, as one of a published
 *  file does. */
const within = ({ offset, length }: ByteRange, size: number): boolean =>
  Number.isSafeInteger(offset) && Number.isSafeInteger(length) && offset >= 0 && length >= 1 && offset < size;

const ranged = (bytes: Uint8Array, range: ByteRange): Outcome<Uint8Array, RangeMalformed> =>
  within(range, bytes.length)
    ? accept(bytes.subarray(range.offset, range.offset + range.length))
    : refuse("range_malformed");

/** A file this package holds or writes itself, told by its bytes. */
const own = (bytes: Uint8Array, name: string, media: string): PublicFile => ({
  sha256: sha256(bytes),
  size: bytes.length,
  name,
  media,
  show: "in_page",
  laterMissing: [],
  read: async (range) => ranged(bytes, range),
});

// ---- files of the published record ----

/** How a place in the published record says its file may be shown, `null` for one that came from outside. */
type Showing = { readonly name: string; readonly media: string } | null;

/** How a file of a digest is shown for standing at a place. Its name is of the path there, or of its digest alone where an
 *  order withholds what the path is made with. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function showingAt(place: FilePlace, digest: Sha256Hex, pathBy: (place: FilePlace) => OrderRef | null): Showing {
  if ("docket" in place) {
    const { docket } = place;
    return place.as === "entry" ? { name: `${docket.case}-docket-${docket.entry}.json`, media: JSON_TEXT } : null;
  }
  if (!("path" in place)) return null;
  const its = `${place.at.case}-${place.at.edition}`;
  if (place.path === MANIFEST_PATH) return { name: `${its}-manifest.json`, media: JSON_TEXT };
  const entry = readCaseFilePath(place.path);
  const named = (name: string): string => (pathBy(place) === null ? name : digest);
  switch (entry?.is) {
    case "complete_edition":
      return { name: `${its}.html`, media: "text/html; charset=utf-8" };
    case "case_document":
      return { name: `${its}.md`, media: TEXT };
    case "case_signature":
      return { name: `${its}.md.sig`, media: TEXT };
    case "finding":
      return { name: `${named(`${its}-${entry.finding}`)}.json`, media: JSON_TEXT };
    case "finding_signature":
      return { name: `${named(`${its}-${entry.finding}.json`)}.sig`, media: TEXT };
    case "material_signature":
      return { name: `${named(entry.material)}.sig`, media: TEXT };
    default:
      return null;
  }
}

/** The name a file that is only downloaded is saved by. It says where the file stands and never what is claimed of its
 *  kind, but for an archive, which Civicsmith made. */
function savedAs(places: readonly FilePlace[], digest: Sha256Hex): string {
  for (const place of places)
    if ("archive" in place) return `${place.at.case}-${place.at.edition}-part-${place.archive}.zip`;
  return digest;
}

/** Whatever a file came from, its bytes are these, so one place that Civicsmith wrote it for settles how it is shown. */
function published(kernel: Kernel, digest: Sha256Hex): FileOutcome {
  const { publication } = kernel.start;
  const size = publishedFileSize(publication, digest);
  if (!size.ok) return size;
  const found = whereIs(publication, digest);
  const places = found.ok ? found.value : [];
  const pathBy = pathJudge(publication);
  let showing: Showing = null;
  for (const place of places) showing ??= showingAt(place, digest, pathBy);
  return accept({
    sha256: digest,
    size: size.value,
    name: showing?.name ?? savedAs(places, digest),
    media: showing?.media ?? BYTES,
    show: showing === null ? "download" : "in_page",
    laterMissing: casesLacking(kernel, places),
    // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
    read: async (range) => {
      const read = await readPublishedFile(publication, digest, range);
      return read.ok ? accept(read.value.bytes) : read;
    },
  });
}

/** An opened seal, asked for by the digest of its text. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function opening(kernel: Kernel, digest: Sha256Hex): FileOutcome {
  const opened = openingOf(kernel, digest);
  if (opened === null) return refuse("file_unknown");
  const refusal = () => {
    const gone = openingDeletedBy(kernel, opened);
    if (gone !== null) return refuse("file_deleted", { order: gone });
    const order = openingOrder(kernel, opened);
    return order === null ? null : refuse("file_withheld", { order });
  };
  const refused = refusal();
  if (refused !== null) return refused;
  const { at, shown } = opened;
  return accept({
    ...own(utf8(shown.text), `${at.case}-${at.edition}-seal-${shown.week}.json`, JSON_TEXT),
    laterMissing: casesLacking(kernel, [opened]),
    read: async (range) => refusal() ?? ranged(utf8(shown.text), range),
  });
}

function anyFile(kernel: Kernel, digest: Sha256Hex): FileOutcome {
  const file = published(kernel, digest);
  return !file.ok && file.code === "file_unknown" ? opening(kernel, digest) : file;
}

/** The page of an edition that a reader keeps whole. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
function completeEdition(kernel: Kernel, ref: EditionRef): FileOutcome {
  const { publication } = kernel.start;
  const caseFile = caseFileOf(publication, ref);
  if (caseFile.ok) return published(kernel, caseFile.value.completeEdition);
  if (caseFile.code === "edition_deleted")
    return refuse("file_deleted", caseFile.order === undefined ? {} : { order: caseFile.order });
  return publishedEdition(publication, { case: ref.case, edition: 1 }).ok
    ? refuse("edition_unknown")
    : refuse("case_unknown");
}

// ---- the team's, and Civicsmith's ----

// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
function keysFile(kernel: Kernel): FileOutcome {
  const keys = teamKeys(kernel);
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  if (keys.keys.length === 0 && keys.owners === null) return refuse("keys_not_copied");
  return accept(own(utf8(writePublishedKeys(copiedSlug(kernel)?.slug ?? null, keys)), "keys.txt", TEXT));
}

function logoFile(kernel: Kernel): FileOutcome {
  const logo = logoOf(kernel);
  if (logo === null) return refuse("logo_unset");
  const name = logo.media === "image/png" ? "logo.png" : "logo.jpg";
  return accept(own(logoBytes(kernel, logo.sha256), name, logo.media));
}

const specification = (format: CaseFormat | SealFormat): PublicFile =>
  own(
    utf8(format === SEAL_FORMAT ? openingSpecification(format) : caseFileSpecification(format as CaseFormat)),
    `${format.replace("/", "-")}.md`,
    TEXT,
  );

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
function program({ start: { checker } }: Kernel): PublicFile {
  const { sha256: digest, size, name } = checker;
  return {
    sha256: digest,
    size,
    name,
    media: BYTES,
    show: "download",
    laterMissing: [],
    read: async (range) => {
      if (!within(range, size)) return refuse("range_malformed");
      const { offset, length } = range;
      const bytes = await checker.read({ offset, length: Math.min(length, size - offset) });
      return bytes === null ? refuse("program_unavailable") : accept(bytes);
    },
  };
}

/** The file a target asks for. */
export function fileOf(kernel: Kernel, target: FileTarget): FileOutcome {
  switch (target.at) {
    case "keys":
      return keysFile(kernel);
    case "logo":
      return logoFile(kernel);
    case "complete_edition":
      return completeEdition(kernel, { case: target.case, edition: target.edition });
    case "file":
      return anyFile(kernel, target.sha256);
    case "program":
      return accept(program(kernel));
    case "specification":
      return accept(specification(target.format));
  }
}
