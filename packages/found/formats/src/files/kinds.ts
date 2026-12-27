// What stands in a text as base64, as hexadecimal digits or at an address of its own (`data:`), by how it begins: a file
// that somebody may have to look at, or what a page or a document is dressed with.

import { hasZipMagic } from "@civicsmith/found-formats-container";
import type { UnreadFormat } from "../../contract.ts";
import { readHead } from "../detect.ts";
import { carries } from "../openings.ts";
import { decoder } from "../platform.ts";
import { wholeCharacters } from "../windows.ts";

/** What a stretch is by its first bytes and by what it is declared: a file; none, whatever its length; one from so many
 * bytes on; or, where nothing declares it, a text or nothing that can be told. */
export type Judged = "file" | "none" | { readonly from: number } | "text" | "unknown";

/** Below so many bytes no picture of points shows a page that can be read. */
const PICTURE = 4096;
/** Nor does one with a side of fewer points. */
const SIDE = 500;
/** Below so many bytes a drawing by lines, a sound or a film is a page's mark or signal, and what nothing tells is a key,
 * a signature or a state. */
export const LARGE = 16_384;

const letters = (s: string): readonly number[] => Array.from(s, (c) => c.charCodeAt(0));

const FONTS = ["wOFF", "wOF2", "OTTO", "true", "ttcf", "\0\u0001\0\0"].map(letters);
const isFont = (b: Uint8Array): boolean => FONTS.some((f) => carries(b, f)) || carries(b, letters("LP"), 34);

const MEDIA = ["ID3", "OggS", "RIFF", "fLaC", "\u001aE\u00df\u00a3"].map(letters);
/** The drawings an office file keeps for its own programs: a Windows metafile, an enhanced one, and OpenOffice's. */
const METAFILES = ["\u00d7\u00cd\u00c6\u009a", "\u0001\0\t\0\0", "VCLMTF"].map(letters);
const isLarge = (b: Uint8Array): boolean =>
  MEDIA.some((m) => carries(b, m)) ||
  carries(b, letters("ftyp"), 4) ||
  METAFILES.some((m) => carries(b, m)) ||
  (carries(b, [1, 0, 0, 0]) && carries(b, letters(" EMF"), 40));

/** What Word keeps its macros and objects in, and a form of InfoPath a file attached to it. */
const OFFICE = [letters("ActiveMime"), [0xc7, 0x49, 0x46, 0x41]];

const PICTURES: ReadonlySet<UnreadFormat> = new Set(["gif", "webp", "heic", "avif", "bmp", "jp2", "ico"]);

const at = (b: Uint8Array, ...places: readonly number[]): number =>
  places.reduce((n, place) => n * 256 + (b[place] ?? 0), 0);

/** A picture's two sides in points, or null where its first bytes do not give them. */
function sidesOf(b: Uint8Array): readonly [number, number] | null {
  if (carries(b, letters("GIF8"))) return [at(b, 7, 6), at(b, 9, 8)];
  if (carries(b, [0x89, 0x50, 0x4e, 0x47])) return [at(b, 16, 17, 18, 19), at(b, 20, 21, 22, 23)];
  if (carries(b, letters("BM")) && b[14] !== 12)
    return [at(b, 21, 20, 19, 18), at(b, 25, 24, 23, 22) | 0].map(Math.abs) as [number, number];
  if (carries(b, letters("WEBP"), 8)) {
    if (carries(b, letters("VP8X"), 12)) return [at(b, 26, 25, 24) + 1, at(b, 29, 28, 27) + 1];
    if (carries(b, letters("VP8L"), 12)) return [(at(b, 22, 21) & 0x3fff) + 1, ((at(b, 24, 23, 22) >> 6) & 0x3fff) + 1];
    return carries(b, letters("VP8 "), 12) ? [at(b, 27, 26) & 0x3fff, at(b, 29, 28) & 0x3fff] : null;
  }
  if (!carries(b, [0xff, 0xd8])) return null;
  // A JPEG's sides stand in the head of its frame, after segments that each say how long they are.
  for (let from = 2; from + 9 < b.length && b[from] === 0xff; from += 2 + at(b, from + 2, from + 3)) {
    const mark = b[from + 1] ?? 0;
    if (mark >= 0xc0 && mark <= 0xcf && mark !== 0xc4 && mark !== 0xc8 && mark !== 0xcc)
      return [at(b, from + 7, from + 8), at(b, from + 5, from + 6)];
  }
  return null;
}

const ofPoints = (b: Uint8Array): Judged => {
  const sides = sidesOf(b);
  return sides !== null && Math.min(...sides) < SIDE ? "none" : { from: PICTURE };
};

/** What a page or a program is made of itself. */
const OWN = /font|woff|opentype|truetype|javascript|ecmascript|^text\/css$|wasm|manifest\+json$/i;
const SHOWN = /^(?:image|audio|video)\//i;

/** Whether bytes are UTF-8, a character cut at their end aside. */
function isUtf8(bytes: Uint8Array): boolean {
  try {
    decoder("utf-8", true)?.decode(bytes.subarray(0, wholeCharacters(bytes, "utf-8")));
    return true;
  } catch {
    return false;
  }
}

/** Judges a stretch by its first bytes, and then by the type it is declared, null for none. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
export function judged(bytes: Uint8Array, declared: string | null): Judged {
  if (hasZipMagic(bytes) || OFFICE.some((o) => carries(bytes, o))) return "file";
  if (isFont(bytes)) return "none";
  const { named, text } = readHead(bytes, true, null);
  if (named !== null) {
    if ("unread" in named) {
      if (PICTURES.has(named.unread)) return ofPoints(bytes);
      // Two bytes are few to tell a file by among so many stretches; its third says how it is packed, and is always this.
      if (named.unread !== "gzip" || bytes[2] === 8) return "file";
    } else if (named.format === "png" || named.format === "jpeg") return ofPoints(bytes);
    else if (named.format !== "xml") return "file";
  }
  const characters = String.fromCharCode(...bytes.subarray(0, 1024));
  if (/<svg[\s>]/i.test(characters)) return { from: LARGE };
  if (named !== null && "format" in named) return "file";
  if (isLarge(bytes)) return { from: LARGE };
  if (declared === null) return text !== null && isUtf8(bytes) ? "text" : "unknown";
  if (OWN.test(declared)) return "none";
  return SHOWN.test(declared) ? { from: LARGE } : "file";
}
