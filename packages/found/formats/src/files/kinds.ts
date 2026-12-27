// What stands in a text as base64, as hexadecimal digits or at an address of its own (`data:`), by how it begins: a file
// that somebody may have to look at, or what a page or a document is dressed with.

import { hasZipMagic } from "@civicsmith/found-formats-container";
import type { UnreadFormat } from "../../contract.ts";
import { readHead } from "../detect.ts";
import { carries } from "../openings.ts";
import { decoder } from "../platform.ts";
import { BINARY_SIGNATURES } from "../registry.ts";
import { wholeCharacters } from "../windows.ts";

/** What a stretch is by its first bytes and by what it is declared: a file; none, whatever its length; one from so many
 * bytes on, and whether it is a picture, which shows something whatever its length; or, where nothing declares it, a text
 * or nothing that can be told. */
export type Judged = "file" | "none" | { readonly from: number; readonly picture: boolean } | "text" | "unknown";

/** A picture of points with a side of fewer is no whole page. */
const SIDE = 500;
/** Nor is one of so few bytes, whose sheet is as good as empty; */
const SHEET = 1024;
/** and where its sides are not told, it is judged by more of them. */
const PICTURE = 4096;
/** Below so many bytes a drawing by lines, a sound or a film is a page's mark or signal, and what nothing tells is a key,
 * a signature or a state. */
export const LARGE = 16_384;

const letters = (s: string): readonly number[] => Array.from(s, (c) => c.charCodeAt(0));

const FONTS = ["wOFF", "wOF2", "OTTO", "true", "ttcf", "\0\u0001\0\0"].map(letters);
const isFont = (b: Uint8Array): boolean => FONTS.some((f) => carries(b, f)) || carries(b, letters("LP"), 34);

const MEDIA = ["ID3", "OggS", "RIFF", "fLaC", "\u001aE\u00df\u00a3"].map(letters);
/** The drawings an office file keeps for its own programs: a Windows metafile, an enhanced one, and OpenOffice's. */
const METAFILES = ["\u00d7\u00cd\u00c6\u009a", "\u0001\0\t\0\0", "VCLMTF"].map(letters);
const isMedia = (b: Uint8Array): boolean => MEDIA.some((m) => carries(b, m)) || carries(b, letters("ftyp"), 4);
const isMetafile = (b: Uint8Array): boolean =>
  METAFILES.some((m) => carries(b, m)) || (carries(b, [1, 0, 0, 0]) && carries(b, letters(" EMF"), 40));

/** What Word keeps its macros and objects in, and a form of InfoPath a file attached to it. */
const OFFICE = [letters("ActiveMime"), [0xc7, 0x49, 0x46, 0x41]];

/** The pictures of points. A TIFF is not among them: it is how pages are scanned and faxed, small as they are. */
const PICTURES: ReadonlySet<UnreadFormat> = new Set(["gif", "webp", "heic", "avif", "bmp", "jp2", "ico"]);

const at = (b: Uint8Array, ...places: readonly number[]): number =>
  places.reduce((n, place) => n * 256 + (b[place] ?? 0), 0);

const within = (b: Uint8Array, name: string): number => {
  const bytes = letters(name);
  for (let i = 4; i + 16 <= b.length; i++) if (carries(b, bytes, i)) return i;
  return -1;
};

/** A picture's two sides in points, or null where its first bytes do not give them. `more` gives more of them, for a
 * JPEG, whose sides may stand after a colour profile and what its camera wrote. */
function sidesOf(b: Uint8Array, more: () => Uint8Array): readonly [number, number] | null {
  if (carries(b, letters("GIF8"))) return [at(b, 7, 6), at(b, 9, 8)];
  if (carries(b, [0x89, 0x50, 0x4e, 0x47])) return [at(b, 16, 17, 18, 19), at(b, 20, 21, 22, 23)];
  if (carries(b, letters("BM")) && b[14] !== 12)
    return [at(b, 21, 20, 19, 18), at(b, 25, 24, 23, 22) | 0].map(Math.abs) as [number, number];
  if (carries(b, letters("WEBP"), 8)) {
    if (carries(b, letters("VP8X"), 12)) return [at(b, 26, 25, 24) + 1, at(b, 29, 28, 27) + 1];
    if (carries(b, letters("VP8L"), 12)) return [(at(b, 22, 21) & 0x3fff) + 1, ((at(b, 24, 23, 22) >> 6) & 0x3fff) + 1];
    return carries(b, letters("VP8 "), 12) ? [at(b, 27, 26) & 0x3fff, at(b, 29, 28) & 0x3fff] : null;
  }
  // An icon holds several, each with its sides in a byte, 0 for 256.
  if (carries(b, [0, 0, 1, 0])) {
    const all = Array.from({ length: Math.min(at(b, 5, 4), 64) }, (_, i) => [b[6 + 16 * i], b[7 + 16 * i]]);
    const largest = (k: number): number => Math.max(...all.map((one) => one[k] || 256));
    return [largest(0), largest(1)];
  }
  // JPEG 2000, in its box or bare; and the two kinds in boxes of film, whose picture may be put together of smaller ones.
  if (carries(b, [0xff, 0x4f, 0xff, 0x51])) return [at(b, 8, 9, 10, 11), at(b, 12, 13, 14, 15)];
  const isJpeg = carries(b, [0xff, 0xd8]);
  const box = isJpeg ? -1 : within(b, "ihdr");
  if (box >= 0) return [at(b, box + 8, box + 9, box + 10, box + 11), at(b, box + 4, box + 5, box + 6, box + 7)];
  let largest: readonly [number, number] | null = null;
  for (let i = isJpeg ? -1 : within(b, "ispe"); i >= 0 && i + 16 <= b.length; i++) {
    if (!carries(b, letters("ispe"), i)) continue;
    const sides = [at(b, i + 8, i + 9, i + 10, i + 11), at(b, i + 12, i + 13, i + 14, i + 15)] as const;
    if (largest === null || sides[0] * sides[1] > largest[0] * largest[1]) largest = sides;
  }
  if (!isJpeg) return largest;
  // A JPEG's sides stand in the head of its frame, after segments that each say how long they are.
  let all = b;
  for (let from = 2; ; from += 2 + at(all, from + 2, from + 3)) {
    if (from + 9 >= all.length && all === b) all = more();
    if (from + 9 >= all.length || all[from] !== 0xff) return null;
    const mark = all[from + 1] ?? 0;
    if (mark >= 0xc0 && mark <= 0xcf && mark !== 0xc4 && mark !== 0xc8 && mark !== 0xcc)
      return [at(all, from + 7, from + 8), at(all, from + 5, from + 6)];
  }
}

const ofPoints = (b: Uint8Array, more: () => Uint8Array): Judged => {
  const sides = sidesOf(b, more);
  if (sides === null) return { from: PICTURE, picture: true };
  // One of a single point holds a place or counts a visit, and shows nothing.
  if (Math.max(...sides) <= 1) return "none";
  return { from: Math.min(...sides) < SIDE ? Number.POSITIVE_INFINITY : SHEET, picture: true };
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

const DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
/** The digits that bytes surely begin with, in base64, a slash as JSON may write it. */
const base64Of = (bytes: readonly number[]): string => {
  const bits = bytes.map((b) => b.toString(2).padStart(8, "0")).join("");
  return (bits.match(/.{6}/g) ?? [])
    .map((six) => DIGITS.charAt(Number.parseInt(six, 2)))
    .map((digit) => (digit === "/" ? "\\\\?/" : digit === "+" ? "\\+" : digit))
    .join("");
};
const BEGINNINGS = [
  ...BINARY_SIGNATURES,
  ...["{\\rtf", "<!DO", "<!do", "<htm", "<HTM", "<?xm", "<svg", "RIFF"].map(letters),
  [0x1f, 0x8b, 8],
];
/** How the files begin that are known by three bytes and more, as digits. */
const BEGINS = new RegExp(
  [
    ...BEGINNINGS.map(base64Of),
    // A bitmap's two letters stand four bytes before four that are 0, and a film's or a photo's four after its length.
    "Qk[0-3].{5}AAAA",
    "AAAA..Z0eX",
    ...BEGINNINGS.flatMap((bytes) => {
      const hex = bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
      return [hex, hex.toUpperCase()];
    }),
  ].join("|"),
  "y",
);
/** Whether digits begin at `at` as a file does. */
export function beginsFile(text: string, at: number): boolean {
  BEGINS.lastIndex = at;
  return BEGINS.test(text);
}

/** Judges a stretch by its first bytes, and then by the type it is declared, null for none. `more` gives more of its
 * bytes, where they are asked for. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
export function judged(bytes: Uint8Array, declared: string | null, more: () => Uint8Array = () => bytes): Judged {
  if (hasZipMagic(bytes) || OFFICE.some((o) => carries(bytes, o))) return "file";
  if (isFont(bytes)) return "none";
  const { named, text } = readHead(bytes, true, null);
  if (named !== null) {
    if ("unread" in named) {
      if (PICTURES.has(named.unread)) return ofPoints(bytes, more);
      // Two bytes are few to tell a file by among so many stretches; its third says how it is packed, and is always this.
      if (named.unread !== "gzip" || bytes[2] === 8) return "file";
    } else if (named.format === "png" || named.format === "jpeg") return ofPoints(bytes, more);
    else if (named.format !== "xml") return "file";
  }
  const characters = String.fromCharCode(...bytes.subarray(0, 1024));
  if (/<svg[\s>]/i.test(characters)) return { from: LARGE, picture: true };
  if (named !== null && "format" in named) return "file";
  if (isMetafile(bytes)) return { from: LARGE, picture: true };
  if (isMedia(bytes)) return { from: LARGE, picture: false };
  if (declared === null) return text !== null && isUtf8(bytes) ? "text" : "unknown";
  if (OWN.test(declared)) return "none";
  return SHOWN.test(declared) ? { from: LARGE, picture: /^image/i.test(declared) } : "file";
}
