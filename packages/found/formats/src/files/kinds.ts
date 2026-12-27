// What stands in a text as base64, as hexadecimal digits or at an address of its own (`data:`), by how it begins: a file
// that somebody may have to look at, or what a page or a document is dressed with.

import { hasZipMagic } from "@civicsmith/found-formats-container";
import type { UnreadFormat } from "../../contract.ts";
import { readHead } from "../detect.ts";
import { carries, isIcon } from "../openings.ts";
import { decoder } from "../platform.ts";
import { BINARY_SIGNATURES } from "../registry.ts";
import { wholeCharacters } from "../windows.ts";

/** What a stretch is: what it is told as, from how many bytes on; whether its first bytes say what it is; whether it is a
 * picture, which shows something whatever its length; and whether it is a text, in which another file may stand. */
export type Judged = {
  readonly kind: "embedded-file" | "unread";
  readonly from: number;
  readonly known: boolean;
  readonly picture: boolean;
  readonly text: boolean;
};
const NEVER = Number.POSITIVE_INFINITY;
const as = (from: number, more: Partial<Judged> = {}): Judged => ({
  kind: "embedded-file",
  from,
  known: true,
  picture: false,
  text: false,
  ...more,
});

/** Fewer bytes than these are no file with words in it, but an example of how one begins; nor are fewer characters a
 * page within a page that somebody has to read. */
export const LEAST = 256;
/** Words that nothing declares are a file from so many bytes, */
const WORDS = 768;
/** and what an address declares, from so many. */
export const SAID = 1024;
/** A small PDF, or the picture of a page, takes more bytes than these: what nothing tells may be one from here on. Fewer
 * are a key, a signature or a setting. */
export const MIGHT = 6144;
/** A picture of points with a side of fewer is no whole page. */
const SIDE = 500;
/** Nor is one of so few bytes, whose sheet is as good as empty; */
const SHEET = 1024;
/** and where its sides are not told, it is judged by more of them. */
export const PICTURE = 4096;
/** Below so many bytes a drawing by lines, a sound, a film or a film's captions are a page's mark or signal, and a key or
 * a certificate is only that. */
export const LARGE = 16_384;

const letters = (s: string): readonly number[] => Array.from(s, (c) => c.charCodeAt(0));

const at = (b: Uint8Array, ...places: readonly number[]): number =>
  places.reduce((n, place) => n * 256 + (b[place] ?? 0), 0);

const OUTLINES = ["\0\u0001\0\0", "OTTO", "true", "typ1"].map(letters);
/** Whether bytes begin as a font does, by its header and not by its first letters alone, which a text may begin with. */
function isFont(b: Uint8Array): boolean {
  // How many tables it has, and the name of the first.
  const tables = (from: number): boolean => at(b, from, from + 1) > 0 && at(b, from, from + 1) < 256;
  if (OUTLINES.some((o) => carries(b, o)))
    return tables(4) && /^[A-Za-z][\w/ -]{3}$/.test(String.fromCharCode(...b.subarray(12, 16)));
  if (carries(b, letters("wOF")) && (b[3] === 0x46 || b[3] === 0x32))
    return [...OUTLINES, letters("ttcf")].some((o) => carries(b, o, 4)) && tables(12) && at(b, 14, 15) === 0;
  if (carries(b, letters("ttcf"))) return at(b, 4, 5) > 0 && at(b, 4, 5) < 3 && at(b, 6, 7) === 0 && at(b, 8, 9) === 0;
  return carries(b, letters("LP"), 34) && [0x10000, 0x20001, 0x20002].includes(at(b, 11, 10, 9, 8));
}

/** Whether bytes begin as a sound or a film does, by its header too. */
function isMedia(b: Uint8Array): boolean {
  if (carries(b, letters("ID3")))
    return at(b, 3) > 1 && at(b, 3) < 5 && at(b, 4) < 255 && [6, 7, 8, 9].every((i) => at(b, i) < 128);
  if (carries(b, letters("OggS"))) return b[4] === 0;
  if (carries(b, letters("RIFF"))) return ["WAVE", "AVI ", "RMID"].some((form) => carries(b, letters(form), 8));
  if (carries(b, letters("fLaC"))) return at(b, 5, 6, 7) === 34;
  if (carries(b, letters("ftyp"), 4)) return at(b, 0, 1, 2, 3) >= 8 && at(b, 0, 1, 2, 3) <= 4096;
  if (carries(b, letters("MThd"))) return at(b, 4, 5, 6, 7) === 6;
  // A sound of MPEG's with no header: the head of its first frame, whose rates are of those there are.
  if (b[0] === 0xff && (at(b, 1) & 0xe0) === 0xe0)
    return (at(b, 1) & 0x18) !== 8 && at(b, 2) >> 4 < 15 && (at(b, 2) & 12) !== 12;
  return carries(b, [0x1a, 0x45, 0xdf, 0xa3]);
}
/** The drawings an office file keeps for its own programs: a Windows metafile, an enhanced one, and OpenOffice's. */
const METAFILES = ["\u00d7\u00cd\u00c6\u009a", "\u0001\0\t\0\0", "VCLMTF"].map(letters);
const isMetafile = (b: Uint8Array): boolean =>
  METAFILES.some((m) => carries(b, m)) || (carries(b, [1, 0, 0, 0]) && carries(b, letters(" EMF"), 40));
/** What a page's own program is made of or keeps: WebAssembly, and the state of a page of ASP.NET's, by the version of
 * its form and the kind of its first value. */
const isProgram = (b: Uint8Array): boolean =>
  carries(b, [0, 0x61, 0x73, 0x6d, 1, 0, 0, 0]) ||
  (carries(b, [0xff, 1]) && [5, 15, 16, 20, 21, 22, 23, 24, 100, 101, 102, 103, 104].includes(at(b, 2)));

/** What Word keeps its macros and objects in, and a form of InfoPath a file attached to it. */
const OFFICE = [letters("ActiveMime"), [0xc7, 0x49, 0x46, 0x41]];

/** The pictures of points. A TIFF is not among them: it is how pages are scanned and faxed, small as they are. */
const PICTURES: ReadonlySet<UnreadFormat> = new Set(["gif", "webp", "heic", "avif", "bmp", "jp2", "ico"]);

const within = (b: Uint8Array, name: string): number => {
  const bytes = letters(name);
  for (let i = 4; i + 16 <= b.length; i++) if (carries(b, bytes, i)) return i;
  return -1;
};

/** A pointer of the mouse, which is an icon but for its kind. */
const isCursor = (b: Uint8Array): boolean => carries(b, [0, 0, 2, 0]) && isIcon(b);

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
  if (carries(b, [0, 0, 1, 0]) || isCursor(b)) {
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
  if (sides === null) return as(PICTURE, { picture: true });
  // One of a single point holds a place or counts a visit, and shows nothing.
  if (Math.max(...sides) <= 1) return as(NEVER);
  return as(Math.min(...sides) < SIDE ? NEVER : SHEET, { picture: true });
};

/** What a page or a program is made of itself, and is text. */
const OWN = /javascript|ecmascript|^text\/css$|manifest\+json$/i;
/** What a page is made of that is none, or shows. */
const DRESSING = /font|woff|opentype|truetype|wasm|^(?:image|audio|video)\//i;

/** Whether bytes are UTF-8, a character cut at their end aside. */
function isUtf8(bytes: Uint8Array): boolean {
  try {
    decoder("utf-8", true)?.decode(bytes.subarray(0, wholeCharacters(bytes, "utf-8")));
    return true;
  } catch {
    return false;
  }
}

/** So much of a page within a page is gone over for its words. */
export const PAGE = 65_536;
/** Whether markup shows words that somebody has to read: what no frame of a page's own dressing has. */
export function showsWords(markup: string): boolean {
  // What is never closed goes on to the end, as a browser has it.
  const words = markup
    .replace(
      /<!--[\s\S]*?(?:-->|$)|<(style|script|title)\b[\s\S]*?(?:<\/\1\s*>|$)|<(?=[a-z/!?])[^>]*(?:>|$)|&\w+;/gi,
      " ",
    )
    .match(/[\p{L}\p{N}]/gu);
  return (words?.length ?? 0) >= LEAST;
}

/** A drawing's root, after what may stand before one. A comment is read in one way alone, up to its first end: more than
 * one would double the time with each comment. */
const DRAWING =
  /^(?:\s|\u00ef\u00bb\u00bf|<\?[^>]*>|<!--(?:(?!-->)[\s\S])*-->|<!doctype\s[^>[]*(?:\[[^\]]*\])?>)*<(?:\w+:)?svg[\s>]/i;
/** A program's own map of its lines, for whoever mends it. */
const MAP = /^\s*\{(?=[\s\S]*"version"\s*:\s*3\b)(?=[\s\S]*"(?:sources|mappings|sections)"\s*:)/;
/** Whether words follow each other as they do where somebody wrote them to be read. */
export const hasSentence = (text: string): boolean =>
  /(?<![^\s{}<>"=])(?:[^\s{}<>"=]{1,40}\s{1,3}){20}|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]{40}/u.test(
    text,
  );
/** Whether numbers only begin as an icon or a pointer does: its first picture would stand after its directory. */
const isLikeIcon = (b: Uint8Array): boolean =>
  (carries(b, [0, 0, 1, 0]) || carries(b, [0, 0, 2, 0])) &&
  (at(b, 21, 20) > 0 || at(b, 19, 18) < 6 + 16 * at(b, 5, 4));
/** Whether a list of numbers is one of bytes, by its first 4,096: they are the head of a file that is known, or take more
 * than 200 of the 256 values that a byte has, or are letters in a sentence. Amounts lie nearer each other. */
export function areBytes(first: Uint8Array, known: boolean): boolean {
  if ((known && !isLikeIcon(first)) || new Set(first).size > 200) return true;
  const words = decoder(isUtf8(first) ? "utf-8" : "windows-1252")?.decode(first) ?? "";
  return (words.match(/\p{L}/gu)?.length ?? 0) > words.length * 0.6 && hasSentence(words);
}
/** A program's settings or its state. */
const SETTINGS = /^\s*(?:\{\s*(?:["}]|$)|\[\s*(?:[[{"\]\d-]|$))/;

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
  ...["{\\rtf", "<!DO", "<!do", "<htm", "<HTM", "<?xm", "<svg", "<!--", "RIFF"].map(letters),
  [0x1f, 0x8b, 8],
];
/** How the files begin that are known by three bytes and more, as digits. */
const BEGINS = new RegExp(
  [
    ...BEGINNINGS.map(base64Of),
    // A bitmap's two letters stand four bytes before four that are 0, and a film's or a photo's four after its length.
    "Qk[0-3].{5}AAAA",
    "AAAA..Z0eX",
    "424[dD].{8}0{8}",
    // A pointer's directory of fewer than 16 pictures, and the 0 in its first one's entry.
    "AAACAA[EIMQUYcgkosw048]A.{4}A",
    "000002000[1-9a-fA-F]00.{6}00",
    "0{6}..66747970",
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

/** Judges a stretch by its first bytes, and then by the type it is declared, null for none; `inPage` where it stands in
 * a web page, whose program keeps what it needs so. `more` gives more of its bytes, where they are asked for. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
// canon:8ghvb1 — Undetermined is a first-class answer
export function judged(
  bytes: Uint8Array,
  declared: string | null,
  inPage: boolean,
  more: () => Uint8Array = () => bytes,
): Judged {
  if (hasZipMagic(bytes) || OFFICE.some((o) => carries(bytes, o))) return as(LEAST);
  if (isFont(bytes) || isProgram(bytes)) return as(NEVER);
  const { named, text } = readHead(bytes, true, null);
  const characters = String.fromCharCode(...bytes);
  const page = (): Judged => {
    const all = more();
    const markup = decoder("utf-8")?.decode(all.subarray(0, PAGE)) ?? "";
    return as(all.length > PAGE || showsWords(markup) ? LEAST : NEVER, { text: true });
  };
  if (named !== null) {
    if ("unread" in named) {
      if (PICTURES.has(named.unread)) return ofPoints(bytes, more);
      if (named.unread !== "gzip") return as(LEAST);
      // Two bytes are few to tell a file by among so many stretches; its third says how it is packed, and is always this.
      // A page's program packs its state so too.
      if (bytes[2] === 8) return as(inPage && declared === null ? MIGHT : SAID);
    } else if (named.format === "png" || named.format === "jpeg") return ofPoints(bytes, more);
    else if (named.format === "html") return page();
    else if (named.format !== "xml") return as(LEAST);
  }
  if (isCursor(bytes)) return ofPoints(bytes, more);
  const isDrawn = /^image\/svg/i.test(declared ?? "") && /^[^<]{0,64}</.test(characters);
  if (DRAWING.test(characters) || isDrawn) return as(LARGE, { picture: true, text: true });
  if (named !== null && "format" in named) return as(SAID, { text: true });
  if (isMetafile(bytes)) return as(LARGE, { picture: true });
  if (isMedia(bytes)) return as(LARGE);
  // A text of an encoding of one country is one by the letters it shares with every other.
  const shared = /[\w\s]/g;
  const isText =
    text !== null &&
    (isUtf8(bytes) || text.length * 2 < bytes.length * 1.1 || (text.match(shared)?.length ?? 0) * 2 > text.length);
  if (isText) {
    if (MAP.test(text)) return as(NEVER, { text: true });
    if (OWN.test(declared ?? "")) return as(NEVER, { text: true });
    if (/^text\/html$/i.test(declared ?? "")) return page();
    if (/^\s*(?:\u00ef\u00bb\u00bf)?WEBVTT\b/.test(characters)) return as(LARGE, { text: true });
    // Settings are the program's own where no sentence stands in them.
    if (SETTINGS.test(text)) {
      const isOwn = inPage && !hasSentence(decoder("utf-8")?.decode(more()) ?? "");
      return as(isOwn ? NEVER : MIGHT, { known: false, text: true });
    }
    return as(declared !== null ? SAID : inPage ? MIGHT : WORDS, { known: false, text: true });
  }
  if (declared === null || DRESSING.test(declared) || OWN.test(declared))
    return as(MIGHT, { kind: "unread", known: false });
  return as(SAID, { known: false });
}
