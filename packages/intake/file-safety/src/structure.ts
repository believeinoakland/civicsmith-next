// This package's own look at a file: what kind it is by its structure, what in it could act when it is opened, and
// whether it needs a password. Nothing of the file is run, and nothing of its content is given out.
import {
  type Detection,
  type DocumentFormat,
  type DocumentRefusal,
  detectFormat,
  type ActivePart as OfficePart,
  openDocument,
  type UnreadFormat,
} from "@civicsmith/found-formats";
import { listArchive, listPacked, type PackedFormat, type RangeSource } from "@civicsmith/found-formats-container";
import { openPdf, type ActiveItem as PdfPart, readActive } from "@civicsmith/found-formats-pdf";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { ActivePart } from "../contract.ts";
import { inStretches, isZipCovered, JOINED, nulFinder, unaccountedIn } from "./covered.ts";
import { mailReader } from "./mail.ts";
import { markupReader } from "./markup.ts";
import type { Noted, StructureState } from "./notes.ts";
import { latin1 } from "./platform.ts";
import type { CapturedSource, Unread } from "./ranges.ts";
import { type ActsReader, rtfReader } from "./rtf.ts";

/** What the look came to: its state; what could act; whether the check flags it; and the kind not looked into, or what
 *  could not be read. */
export type Structure = {
  readonly state: StructureState;
  readonly active: readonly ActivePart[];
  readonly flags: boolean;
  readonly limit: string | null;
};

const found = (
  state: StructureState,
  limit: string | null = null,
  active: Iterable<ActivePart> = [],
  flags = state === "unread" || state === "encrypted",
): Structure => ({ state, active: [...new Set(active)], flags, limit });

/** What could act outside the document it is in. A form's scripts and actions alone are not among them. */
// canon:7e07pa — A deeper check
const OUTSIDE: ReadonlySet<ActivePart> = new Set([
  "launch",
  "control",
  "embedded_object",
  "embedded_file",
  "outside_reference",
]);
const actsOutside = (active: Iterable<ActivePart>): boolean => [...active].some((part) => OUTSIDE.has(part));

const PACKED: Partial<Record<UnreadFormat, PackedFormat>> = {
  tar: "tar",
  "seven-zip": "seven-zip",
  gzip: "gzip",
  bzip2: "bzip2",
  xz: "xz",
  zstd: "zstd",
};

/** The pictures of a kind that has no reader. A picture's source judges it, and nothing here looks into one. */
const PICTURES: ReadonlySet<UnreadFormat> = new Set(["gif", "webp", "tiff", "heic", "avif", "bmp", "jp2", "ico"]);

/** Looks at a file's structure. The kind is told from the bytes, whatever the file is called. Of a file whose bytes were
 *  not read nothing is said but why. */
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
export async function structureOf(source: CapturedSource, mediaType: string | null): Promise<Structure | Unread> {
  try {
    const seen = await lookAt(source, mediaType);
    return source.unread() ?? seen;
  } catch {
    // A file that brings a reader down is one that could not be read, and keeps no other file from its scan.
    return source.unread() ?? found("unread", "reader-failed");
  }
}

const undetermined = (told: Extract<Detection, { ok: false }>): string =>
  told.code === "format-undetermined" ? told.detail : told.code;

async function lookAt(source: RangeSource, mediaType: string | null): Promise<Structure> {
  const kind = await detectFormat(source, mediaType);
  if (!kind.ok) return found("unchecked", undetermined(kind));
  if (kind.format === null) {
    const packed = PACKED[kind.unread];
    if (packed !== undefined) return packedArchive(source, packed);
    if (kind.unread === "legacy-office" && (await holdsEncryptedPackage(source))) return found("encrypted", "office");
    if (PICTURES.has(kind.unread)) return found("picture", kind.unread);
    if (kind.unread === "rtf") return inPieces(source, rtfReader());
    if (kind.unread === "email") return mail(source);
    return found("unchecked", kind.unread);
  }
  switch (kind.format) {
    case "pdf":
      return pdf(source);
    case "zip":
      return zipArchive(source);
    case "html":
      return markup(source, "page");
    case "xml":
      return markup(source, "checked");
    case "jpeg":
    case "png":
      return found("picture", kind.format);
    case "delimited": {
      // One declared so is claimed even where its bytes are no text, which could be anything.
      const undeclared = await detectFormat(source, null);
      return undeclared.ok ? words(source) : found("unchecked", undetermined(undeclared));
    }
    case "text":
      return words(source);
    case "json":
      return words(source, false);
    default:
      return document(source, kind.format, mediaType);
  }
}

// ---- PDF ----

/** The parts that say that a PDF was not all looked through, or that not all of it is the PDF. */
type PdfUnseen = "encryption" | "unread" | "joined-bytes";
const isUnseen = (part: PdfPart): part is Extract<PdfPart, { kind: PdfUnseen }> =>
  part.kind === "encryption" || part.kind === "unread" || part.kind === "joined-bytes";

const PDF_PARTS: Record<Exclude<PdfPart["kind"], PdfUnseen>, ActivePart> = {
  "open-action": "open_action",
  "additional-actions": "form_action",
  javascript: "script",
  xfa: "form_action",
  "rich-media": "rich_media",
  launch: "launch",
  "embedded-file": "embedded_file",
};

async function pdf(source: RangeSource): Promise<Structure> {
  if (source.size > boundOf("file_safety", "grade_read")) return found("unread", "limit.file_safety.grade_read");
  const bytes = await source.read(0, source.size);
  const opened = await openPdf(bytes);
  if (opened === null) return found("unread", "not-a-pdf");
  const parts = readActive(opened);
  const active = parts.flatMap((part) => {
    // Opening at a page is where the document begins, and no act.
    if (part.kind === "open-action" && (part.detail === "destination" || part.detail === "GoTo")) return [];
    return isUnseen(part) ? [] : [PDF_PARTS[part.kind]];
  });
  // One that asks for no password as it opens may still be encrypted: whether it asks is the scanner's to say. Its
  // scripts could not be read here, so what is known of it is not all there is.
  const unread = parts.find((part) => part.kind === "encryption" || part.kind === "unread");
  if (unread !== undefined) return found("unread", unread.kind === "unread" ? unread.detail : "encrypted", active);
  // Bytes joined to a PDF may be a second file, which another program opens. A ZIP is found by its end, so one may stand
  // among the objects too, where the reader of the PDF tells no bytes as joined.
  if (parts.some(({ kind }) => kind === "joined-bytes")) return found("unread", JOINED, active);
  if (hasZipEnd(bytes as Uint8Array)) return found("unread", "zip-joined", active);
  return found("checked", null, active, actsOutside(active));
}

function hasZipEnd(bytes: Uint8Array): boolean {
  const from = Math.max(0, bytes.length - 65_557);
  for (let i = bytes.length - 22; i >= from; i -= 1)
    if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 5 && bytes[i + 3] === 6) return true;
  return false;
}

// ---- office and OpenDocument files ----

const OFFICE_PARTS: Record<Exclude<OfficePart["kind"], "unread">, ActivePart> = {
  macros: "macros",
  "macro-sheet": "macros",
  control: "control",
  object: "embedded_object",
  "embedded-file": "embedded_file",
  "script-event": "script",
  external: "outside_reference",
};

const isHyperlink = (part: OfficePart): boolean =>
  part.kind === "external" && (part.link.type === null || /hyperlink$|^a$|^HLink$/i.test(part.link.type));

/** Whether a macro project does more than fill in its own document, as far as its names tell, or was not read. */
const isBold = (part: OfficePart): boolean =>
  part.kind === "macro-sheet" ||
  (part.kind === "macros" && (part.macros.suspicious.length > 0 || part.macros.unread.length > 0));

async function document(source: RangeSource, format: DocumentFormat, charset: string | null): Promise<Structure> {
  const opened = await openDocument(source, format, { charset: charset === null ? null : charsetOf(charset) });
  if (!opened.ok) return refusedDocument(opened);
  const parts: OfficePart[] = [];
  let unread: string | null = null;
  for (let cursor: Parameters<typeof opened.structurePiece>[0] = null; ; ) {
    const piece = await opened.structurePiece(cursor);
    if (!piece.ok) return refusedDocument(piece);
    for (const part of piece.lists.active) {
      if (part.kind === "unread") unread ??= part.code;
      else if (!isHyperlink(part)) parts.push(part);
    }
    if (piece.end?.unestablished.includes("active")) unread ??= "active-unestablished";
    if (piece.next === null) break;
    cursor = piece.next;
  }
  const active = parts.flatMap((part) => (part.kind === "unread" ? [] : [OFFICE_PARTS[part.kind]]));
  unread ??= await unaccountedIn(source);
  if (unread !== null) return found("unread", unread, active);
  return found("checked", null, active, actsOutside(active) || parts.some(isBold));
}

const charsetOf = (mediaType: string): string | null => /charset\s*=\s*"?([^\s;"]+)/i.exec(mediaType)?.[1] ?? null;

function refusedDocument(refused: DocumentRefusal): Structure {
  if (refused.code === "part-unreadable" && refused.detail === "member-encrypted") return found("encrypted", "office");
  return found("unread", refused.code === "over-limit" ? refused.key : refused.code);
}

/** The name of the stream an encrypted office file of today is held in, as a compound file writes names. */
const PACKAGE = [..."EncryptedPackage"].flatMap((letter) => [letter.charCodeAt(0), 0]);

// canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
async function holdsEncryptedPackage(source: RangeSource): Promise<boolean> {
  const wanted = String.fromCharCode(...PACKAGE);
  return (await inWindows(source, PACKAGE.length, (text) => text.includes(wanted))) === true;
}

// ---- markup ----

/** What a text is told as that holds a NUL where none belongs, and another file, or in JSON and XML what may be one. */
const NUL_IN_TEXT = "nul-in-text";

async function markup(source: RangeSource, state: "page" | "checked"): Promise<Structure> {
  const reader = markupReader();
  const nul = nulFinder(false);
  await inWindows(source, 0, (text) => {
    reader.take(text);
    nul.take(text);
    return false;
  });
  const active = reader.end();
  // A page is judged by its source.
  if (state === "checked" && nul.found()) return found("unread", NUL_IN_TEXT, active);
  // A page that shows a picture from its site is a page: what the deeper check flags is another program's object.
  return found(state, null, active, active.has("embedded_object"));
}

// ---- words, rich text and mail ----

/** A mailbox: messages one after another, each after a line that names its sender. */
const MAILBOX = /^(?:\xef\xbb\xbf|\xff\xfe|\xfe\xff)?\s*From [^\s:][^\r\n]*[\r\n]+>?[!-9;-~]+[ :]/;

/** Looks at a text, in which nothing acts but in a mailbox, whose messages may carry files. */
async function words(source: RangeSource, isPlain = true): Promise<Structure> {
  const head = latin1((await source.read(0, Math.min(1024, source.size))) as Uint8Array).replaceAll("\0", "");
  if (isPlain && MAILBOX.test(head)) return mail(source);
  const nul = nulFinder(isPlain);
  const isFound = await inWindows(source, 0, (text) => {
    nul.take(text);
    return nul.found();
  });
  return isFound ? found("unread", NUL_IN_TEXT) : found("checked");
}

const mail = (source: RangeSource): Promise<Structure> => inPieces(source, mailReader(), nulFinder(true));

/** Reads a file piece by piece, and looks for a NUL in it where its own reader doesn't. */
async function inPieces(
  source: RangeSource,
  reader: ActsReader,
  nul: ReturnType<typeof nulFinder> | null = null,
): Promise<Structure> {
  await inWindows(source, 0, (text) => {
    reader.take(text);
    nul?.take(text);
    return false;
  });
  const { active, unread: why } = reader.end();
  const unread = why ?? (nul?.found() ? NUL_IN_TEXT : null);
  return unread === null ? found("checked", null, active, actsOutside(active)) : found("unread", unread, active);
}

const WINDOW = 1_048_576;

/** Reads a file through windows that overlap, until the look at one says it has seen enough. */
async function inWindows(source: RangeSource, overlap: number, look: (text: string) => boolean): Promise<boolean> {
  for (let from = 0; from < source.size; from += WINDOW) {
    const length = Math.min(WINDOW + overlap, source.size - from);
    if (look(latin1((await source.read(from, length)) as Uint8Array))) return true;
  }
  return false;
}

// ---- archives ----

async function zipArchive(whole: RangeSource): Promise<Structure> {
  const source = inStretches(whole);
  const listed = await listArchive(source);
  if (!listed.ok) return found("unread", listed.code === "over-limit" ? listed.key : listed.code);
  if (listed.entries.some(({ encrypted }) => encrypted)) return found("encrypted", "zip");
  if (!(await isZipCovered(source, listed.entries))) return found("unread", JOINED);
  const links = listed.entries.some(({ kind }) => kind === "symlink");
  return found("archive", null, [], links || listed.verdict !== "ok");
}

async function packedArchive(source: RangeSource, format: PackedFormat): Promise<Structure> {
  // A compressed file is unpacked whole to be listed, which capture does once: how it opened is asked of capture.
  if (source.size > boundOf("file_safety", "grade_read"))
    return found("archive", "limit.file_safety.grade_read", [], true);
  const listed = await listPacked(source, format);
  if (!listed.ok) {
    if (listed.code === "archive-encrypted") return found("encrypted", format);
    return found("archive", listed.code === "over-limit" ? listed.key : listed.code, [], true);
  }
  if (listed.entries.some(({ verdict }) => verdict === "member-encrypted")) return found("encrypted", format);
  return found(
    "archive",
    null,
    [],
    listed.entries.some(({ kind }) => kind === "symlink" || kind === "hard-link"),
  );
}

// ---- the note ----

export const STRUCTURE = "structure";

/** What the look came to, as a note of the file. */
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
export function structureNoted(seen: Structure, asked: number, deeper: Noted["deeper"] = null): Noted {
  const { state, active, flags, limit } = seen;
  const isUnseen = state === "unchecked" || state === "picture";
  return {
    looked: STRUCTURE,
    tool: STRUCTURE,
    engine: STRUCTURE,
    family: [STRUCTURE],
    version: null,
    signaturesAt: null,
    asked,
    findings: [],
    active,
    structure: state,
    deeper,
    limit,
    result: state === "encrypted" ? "encrypted" : isUnseen ? "not_scanned" : flags ? "flagged" : "not_flagged",
    why: state === "encrypted" ? "encrypted" : isUnseen || state === "unread" ? "unscannable" : null,
  };
}
