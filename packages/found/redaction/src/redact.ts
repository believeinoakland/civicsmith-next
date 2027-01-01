// The contract's `redactFile`: the places checked, the file read whole and told by its bytes, and its copy made by its
// format's own module. A refusal is thrown inside and answered here; nothing is kept between calls.

import { detectFormat, formatRows } from "@civicsmith/found-formats";
import type { RangeSource, Source } from "@civicsmith/found-formats-container";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { LeftOut, Place, RedactableFormat, Redacted, RedactOptions, RedactRefusal } from "../contract.ts";
import { redactOffice } from "./office.ts";
import { redactPdf } from "./pdf/redact.ts";
import { redactPicture } from "./picture.ts";
import { checkPlaces } from "./places.ts";
import { decodeAs } from "./platform.ts";
import { HELD_MOST, Refused, Room, unreadable } from "./refusal.ts";
import { redactText } from "./text.ts";
import { type Copy, Passages } from "./words.ts";

/** The most bytes a copy is made of: the original, its parts and the copy are held at once. */
const MOST = boundOf("document", "clean_bytes");

/** The contract's `redactFile`. */
export async function redactFile(
  source: Source,
  places: readonly Place[],
  options: RedactOptions = {},
): Promise<Redacted | RedactRefusal> {
  try {
    if (!Array.isArray(places) || places.length === 0) throw new Refused("place_unknown", "no_places");
    const asked = checkPlaces(places);
    const bytes = await bytesOf(source);
    const { format, mediaType, charset } = await formatOf(bytes, options.declaredType ?? null);
    const passages = new Passages(options.mayStand, options.together, options.neverStand);
    const leftOut = new Set<LeftOut>();
    const allow = options.shownElsewhere === "allow";
    const { yieldNow } = options;
    let copy: Copy;
    switch (format) {
      case "pdf":
        copy = await redactPdf(bytes, asked, new Set(options.bySight), passages, leftOut, allow, yieldNow);
        break;
      case "jpeg":
      case "png":
        copy = { bytes: await redactPicture(bytes, asked, passages, leftOut), stillShown: [], unread: [] };
        break;
      case "text":
      case "json":
      case "xml":
      case "html":
      case "delimited":
        passages.within(new Room(HELD_MOST));
        copy = await redactText(bytes, format, asked, passages, leftOut, { charset, allow, yieldNow });
        break;
      default:
        copy = await redactOffice(bytes, format, asked, passages, leftOut, allow, yieldNow);
    }
    return { ok: true, followed: [], ...copy, mediaType, format, leftOut: [...leftOut], unsought: passages.unsought };
  } catch (e) {
    if (e instanceof Refused) return e.refusal;
    // A defect here is no reason to give a copy, and says nothing of the file: the copy was not shown to be clean.
    return { ok: false, code: "removal_unproven", detail: "failed", place: null, shownAt: [] };
  }
}

const isRange = (source: Source): source is RangeSource =>
  !ArrayBuffer.isView(source) &&
  !(source instanceof ArrayBuffer) &&
  typeof (source as RangeSource)?.read === "function";

export async function bytesOf(source: Source): Promise<Uint8Array> {
  if (isRange(source)) {
    const size = source.size;
    if (!Number.isSafeInteger(size) || size < 0) throw unreadable("source");
    if (size > MOST) throw unreadable("too_large");
    const read = await Promise.resolve()
      .then(() => source.read(0, size))
      .catch(() => null);
    const bytes = held(read);
    if (!bytes || bytes.length !== size) throw unreadable("source");
    return bytes;
  }
  const bytes = held(source);
  if (!bytes) throw unreadable("source");
  if (bytes.length > MOST) throw unreadable("too_large");
  return bytes;
}

// The bytes given, in an array of their own type: a caller's array is read and never written.
function held(input: unknown): Uint8Array | null {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  return Array.isArray(input) ? Uint8Array.from(input as number[]) : null;
}

const NOT_COPIED = new Set(["doc", "xls", "zip"]);

/** How much of a text's beginning is asked whether it is a letter. */
const HEAD = 1 << 14;
const OF_MAIL = /^(?:message|multipart)\/|^application\/mbox\b/i;
/** A line of a letter's head that nothing but mail has. */
const MAIL_ONLY =
  /^(?:return-path|delivered-to|mime-version|message-id|content-(?:type|transfer-encoding)|dkim-signature)[ \t]*:/im;
/** The head of a part of a letter, after the line that parts it from the one before. */
const PART = /(?:^|[\r\n])--(?!-*[\r\n])\S[^\r\n]*(?:\r\n|\r|\n)Content-[a-z-]+[ \t]*:/i;

// Whether a text is a letter or the body of one, however few of a letter's usual lines it begins with. Its parts are
// written each in its own way, and one form of its words says again what another does.
function isLetter(bytes: Uint8Array, declared: string | null): boolean {
  if (OF_MAIL.test((declared ?? "").trim())) return true;
  const wide = bytes[0] === 0xff && bytes[1] === 0xfe ? "utf-16le" : bytes[0] === 0xfe ? "utf-16be" : "windows-1252";
  const text = decodeAs(bytes.subarray(0, HEAD), wide).replace(/^(?:\ufeff|ï»¿)?\s*/, "");
  const head =
    /^(?:[!-9;-~]+[ \t]*:[^\r\n]*(?:\r\n|\r|\n|$)(?:[ \t]+[^\r\n]*(?:\r\n|\r|\n|$))*)+/.exec(text)?.[0] ?? "";
  const part = PART.exec(text);
  return MAIL_ONLY.test(head) || (part !== null && part.index <= 400);
}

export async function formatOf(
  bytes: Uint8Array,
  declared: string | null,
): Promise<{ format: RedactableFormat; mediaType: string; charset: string | null }> {
  const read = await detectFormat(bytes, declared);
  if (!read.ok) {
    if (read.code === "format-undetermined" && read.detail === "no-evidence")
      throw new Refused("kind_not_redacted", "format");
    throw unreadable("damaged");
  }
  if (read.format === null || NOT_COPIED.has(read.format)) throw new Refused("kind_not_redacted", "format");
  if (read.format === "text" && (read.variant !== null || isLetter(bytes, declared)))
    throw new Refused("kind_not_redacted", "format");
  const row = formatRows.find((r) => r.format === read.format)!;
  const charset = /;\s*charset\s*=\s*"?([^\s;"]+)/i.exec(declared ?? "")?.[1] ?? null;
  // A delimited file is served as what it was declared, comma- or tab-separated.
  const type = (declared ?? "").split(";")[0]!.trim().toLowerCase();
  const mediaType = read.format === "delimited" && row.declaredTypes.includes(type) ? type : row.mediaType;
  return { format: read.format as RedactableFormat, mediaType, charset };
}
