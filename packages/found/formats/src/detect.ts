// What a file is. Its leading bytes are asked first, then a container's own parts, and the declared type only where
// the bytes carry nothing that identifies them.

import {
  type Determined,
  decodeText,
  discriminate,
  hasZipMagic,
  type NotAZip,
  type PlainZip,
  type Source,
  type Undetermined,
} from "@civicsmith/found-formats-container";
import type { DeclaredAgrees, Detection, FormatKey, UnreadFormat } from "../contract.ts";
import {
  COMPOUND_FILE,
  declaredAs,
  FLAVOURS,
  type Named,
  PICTURE_BRANDS,
  rowOf,
  SIGNATURES,
  UNSIGNED,
} from "./registry.ts";
import { type FileSource, fileOf } from "./source.ts";

/** The bytes read from a file's start to tell what it is. */
export const HEAD_BYTES = 65_536;

// How far into a file a PDF's header may stand: viewers accept it anywhere in the first 1,024 bytes.
const PDF_HEADER_WITHIN = 1024;
const RTF = "{\\rtf";

const startsWith = (b: Uint8Array, bytes: readonly number[], at = 0): boolean =>
  b.length >= at + bytes.length && bytes.every((x, i) => b[at + i] === x);

const latin = (b: Uint8Array, from: number, to: number): string => {
  let out = "";
  for (let i = from; i < Math.min(to, b.length); i++) out += String.fromCharCode(b[i] ?? 0);
  return out;
};

// A bitmap's `BM` is two letters a text may begin with, so its header's size and planes are asked too.
const isBitmap = (b: Uint8Array): boolean =>
  startsWith(b, [0x42, 0x4d]) &&
  b.length >= 30 &&
  [12, 40, 52, 56, 64, 108, 124].includes((b[14] ?? 0) | ((b[15] ?? 0) << 8)) &&
  b[16] === 0 &&
  b[17] === 0;

// An icon's directory: reserved 0, type 1, at least one picture, and a reserved 0 in the first one's entry.
const isIcon = (b: Uint8Array): boolean =>
  startsWith(b, [0, 0, 1, 0]) && b.length >= 22 && (b[4] ?? 0) > 0 && b[5] === 0 && b[9] === 0;

/** What the first bytes name, for a type told at a fixed place in them. */
function atFixedPlace(b: Uint8Array): Named | null {
  for (const s of SIGNATURES) if (startsWith(b, s.bytes, s.at)) return s;
  if (latin(b, 0, 4) === "RIFF" && latin(b, 8, 12) === "WEBP") return { unread: "webp" };
  if (latin(b, 4, 8) === "ftyp") {
    const brand = latin(b, 8, 12);
    const picture = Object.hasOwn(PICTURE_BRANDS, brand) ? PICTURE_BRANDS[brand] : undefined;
    if (picture !== undefined) return { unread: picture };
  }
  if (isBitmap(b)) return { unread: "bmp" };
  return isIcon(b) ? { unread: "ico" } : null;
}

const LEGACY: ReadonlySet<UnreadFormat> = new Set<UnreadFormat>(["legacy-word", "legacy-excel", "legacy-powerpoint"]);
const legacyOf = (declared: Named | null): UnreadFormat | null =>
  declared !== null && "unread" in declared && LEGACY.has(declared.unread) ? declared.unread : null;

// Whether the root of a text's markup is HTML's: what may stand before a root is passed over, and a comment or a
// declaration that does not end within the head leaves the root unseen. A text that only mentions `<html>` has none.
function rootOf(text: string): "html" | "xml" | null {
  let at = 0;
  let prolog = false;
  for (;;) {
    while (at < text.length && /[\s\uFEFF]/.test(text.charAt(at))) at++;
    const declaration = text.startsWith("<?", at);
    if (!declaration && !text.startsWith("<!--", at)) break;
    if (declaration && /^<\?xml\s/.test(text.slice(at, at + 6))) prolog = true;
    const end = declaration ? text.indexOf("?>", at + 2) : text.indexOf("-->", at + 4);
    if (end < 0) return prolog ? "xml" : null;
    at = end + (declaration ? 2 : 3);
  }
  if (/^(?:<!doctype\s+html(?=[\s>]|$)|<html(?=[\s>/]|$))/i.test(text.slice(at, at + 64))) return "html";
  return prolog ? "xml" : null;
}

const HEADER = /^(?:Received|Return-Path|Delivered-To|MIME-Version|Message-ID|Date|From|To|Subject|Content-Type):\s/i;

const TRANSPORT = /^(?:Received|Return-Path|Delivered-To|MIME-Version|Message-ID):\s/i;

// A mail message opens with its headers: four of the usual ones, from the first line, one of them a header only mail
// has. A memorandum's To, From, Date and Subject are its text.
function isMail(text: string): boolean {
  const lines = text.slice(0, 4096).split(/\r?\n/, 16);
  return (
    /^[\w-]+:\s/.test(lines[0] ?? "") &&
    lines.filter((l) => HEADER.test(l)).length >= 4 &&
    lines.some((l) => TRANSPORT.test(l))
  );
}

// The share of characters no text holds (a control other than white space and escape, or one put for a byte the
// encoding cannot read) above which bytes are not text; a NUL is never one.
const NOT_TEXT_SHARE = 0.005;

/** The head as text, or null when it is not one throughout. A head that is part of a longer file may end inside a
 * character, which is not held against it. */
function textOf(head: Uint8Array, cut: boolean): string | null {
  const read = decodeText(head, { kind: "text" });
  if (!read.ok || read.text.length === 0) return null;
  const text = cut ? read.text.replace(/\uFFFD{1,3}$/, "") : read.text;
  let bad = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c === 0) return null;
    if ((c < 32 && !(c >= 9 && c <= 13) && c !== 27) || (c >= 127 && c < 160 && c !== 133) || c === 0xfffd) bad++;
  }
  return bad > text.length * NOT_TEXT_SHARE ? null : text;
}

/** What a file's first bytes name and the text they are, `null` for each they do not give. `declared` only tells one
 * legacy office kind from another. */
export function readHead(
  head: Uint8Array,
  cut: boolean,
  declared: Named | null,
): { readonly named: Named | null; readonly text: string | null } {
  const named = (n: Named) => ({ named: n, text: null });
  const fixed = atFixedPlace(head);
  if (fixed !== null) return named("format" in fixed ? { format: fixed.format } : { unread: fixed.unread });
  if (startsWith(head, COMPOUND_FILE)) return named({ unread: legacyOf(declared) ?? "legacy-office" });
  const text = textOf(head, cut);
  const root = text === null ? null : rootOf(text);
  if (root === "html") return { named: { format: "html" }, text };
  if (!hasZipMagic(head) && latin(head, 0, PDF_HEADER_WITHIN).includes("%PDF-")) return named({ format: "pdf" });
  if (latin(head, 0, 64).trimStart().startsWith(RTF)) return { named: { unread: "rtf" }, text };
  if (root === "xml") return { named: { format: "xml" }, text };
  if (text !== null && isMail(text)) return { named: { unread: "email" }, text };
  return { named: null, text };
}

/** What a ZIP is told from its own parts. */
export type Told = Determined | PlainZip | Undetermined | NotAZip | null;

/** What the container's own parts say it is, or null when the source did not give its bytes. */
export async function tellContainer(file: FileSource): Promise<Told> {
  const told = await discriminate(file.source, FLAVOURS);
  if (told.ok ? "cause" in told && told.cause === "source-unreadable" : told.code === "source-unreadable") return null;
  return told;
}

const same = (a: Named, b: Named): boolean =>
  "format" in a ? "format" in b && a.format === b.format : "unread" in b && a.unread === b.unread;

const agrees = (found: Named, declared: Named | null): DeclaredAgrees =>
  declared === null ? "none" : same(found, declared) ? "same" : "other";

const isFormat = (name: string): name is FormatKey => rowOf(name) !== null;

/** Tells what a file is. */
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
// canon:3tzrdt — A file's name is not evidence of a document's kind
export async function detectFormat(source: Source, declaredType: string | null): Promise<Detection> {
  const file = fileOf(source);
  if (file === null) return { ok: false, code: "source-unreadable" };
  if (file.size === 0) return { ok: false, code: "empty" };
  const head = await file.read(0, HEAD_BYTES);
  if (head === null) return { ok: false, code: "source-unreadable" };
  const declared = declaredAs(declaredType);
  const answer = (found: Named, by: "signature" | "parts" | "declared-type" | "content", variant: string | null) =>
    "format" in found
      ? ({ ok: true, format: found.format, variant, by, declared: agrees(found, declared) } as const)
      : ({ ok: true, format: null, unread: found.unread, by, declared: agrees(found, declared) } as const);

  const { named, text } = readHead(head, file.size > head.length, declared);
  if (named !== null) return answer(named, "signature", null);
  if (hasZipMagic(head)) {
    const told = await tellContainer(file);
    if (told === null) return { ok: false, code: "source-unreadable" };
    if (!told.ok || "code" in told) return { ok: false, code: "format-undetermined", detail: told.code };
    if (isFormat(told.format)) return answer({ format: told.format }, "parts", "variant" in told ? told.variant : null);
  }
  return byDeclaration(declared, text, answer) ?? { ok: false, code: "format-undetermined", detail: "no-evidence" };
}

// The bytes carry no signature. A type whose bytes would carry one is not claimed for them, whatever is declared: a
// text declared as a workbook is a text. A delimited file is claimed even where its bytes are no text, since its
// reader keeps the grid and states the cells it cannot decode.
// canon:k7fhyb — A format with no identifying bytes is claimed from its declared type alone, and a CSV with none is undetermined
// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
function byDeclaration<A>(
  declared: Named | null,
  text: string | null,
  answer: (found: Named, by: "declared-type" | "content", variant: null) => A,
): A | null {
  if (declared !== null && "format" in declared && UNSIGNED.has(declared.format))
    if (text !== null || declared.format === "delimited") return answer(declared, "declared-type", null);
  if (text !== null)
    return declared !== null && "unread" in declared && declared.unread === "email"
      ? answer(declared, "declared-type", null)
      : answer({ format: "text" }, "content", null);
  // Office files older than the compound file carry no signature of their own; the declared kind is all that names them.
  const legacy = legacyOf(declared);
  return legacy === null ? null : answer({ unread: legacy }, "declared-type", null);
}
