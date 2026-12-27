// How a format that has no signature at a fixed place shows itself in a file's first bytes: a page's root, a prolog, a
// PDF's header after what stands before it, a letter's headers. Which format each is, the registry says.

import { hasZipMagic } from "@civicsmith/found-formats-container";

/** A file's first bytes as they are told: the bytes; the characters they decode to; and the same as `text` where they
 * are text throughout, else null. */
export type Head = { readonly bytes: Uint8Array; readonly characters: string; readonly text: string | null };

/** Whether `bytes` stand at `at`. */
export const carries = (head: Uint8Array, bytes: readonly number[], at = 0): boolean =>
  head.length >= at + bytes.length && bytes.every((x, i) => head[at + i] === x);

/** A range of bytes as characters of the same numbers. */
const latin = (b: Uint8Array, from: number, to: number): string => {
  let out = "";
  for (let i = from; i < Math.min(to, b.length); i++) out += String.fromCharCode(b[i] ?? 0);
  return out;
};

/** A bitmap: `BM` is two letters a text may begin with, so its header's size and planes are asked too. */
export const isBitmap = (b: Uint8Array): boolean =>
  b.length >= 30 &&
  [12, 40, 52, 56, 64, 108, 124].includes((b[14] ?? 0) | ((b[15] ?? 0) << 8)) &&
  b[16] === 0 &&
  b[17] === 0;

/** An icon's directory: at least one picture, and a reserved 0 in the first one's entry. */
export const isIcon = (b: Uint8Array): boolean => b.length >= 22 && (b[4] ?? 0) > 0 && b[5] === 0 && b[9] === 0;

// Where the root of a text's markup stands: what may stand before one is passed over, and a comment or a declaration
// that does not end within the head leaves it unseen.
function rootAt(text: string): { readonly at: number | null; readonly prolog: boolean } {
  let at = 0;
  let prolog = false;
  for (;;) {
    while (at < text.length && /[\s\uFEFF]/.test(text.charAt(at))) at++;
    const declaration = text.startsWith("<?", at);
    if (!declaration && !text.startsWith("<!--", at)) return { at, prolog };
    if (declaration && /^<\?xml\s/.test(text.slice(at, at + 6))) prolog = true;
    const end = declaration ? text.indexOf("?>", at + 2) : text.indexOf("-->", at + 4);
    if (end < 0) return { at: null, prolog };
    at = end + (declaration ? 2 : 3);
  }
}

/** Whether the markup's root is a web page's. A text that only mentions `<html>` has none. The root is asked of the
 * characters whether or not they are text throughout: a page in an encoding not decoded here, or with a stray NUL, is
 * a page, and its reader says what of it cannot be read. */
export function opensPage({ characters }: Head): boolean {
  const { at } = rootAt(characters);
  return at !== null && /^(?:<!doctype\s+html(?=[\s>]|$)|<html(?=[\s>/]|$))/i.test(characters.slice(at, at + 64));
}

/** Whether the markup opens with an XML declaration, asked as a page's root is. */
export const opensXml = ({ characters }: Head): boolean => rootAt(characters).prolog;

// How far into a file a PDF's header may stand: viewers accept it anywhere in the first 1,024 bytes.
const PDF_HEADER_WITHIN = 1024;

/** Whether the head holds a PDF's header. In a file that is text throughout, one inside a line of words is a mention,
 * unless a PDF's objects follow. */
export function opensPdf({ bytes, text }: Head): boolean {
  if (hasZipMagic(bytes)) return false;
  const within = latin(bytes, 0, PDF_HEADER_WITHIN);
  if (!within.includes("%PDF-")) return false;
  if (text === null || /(?:^(?:\u00ef\u00bb\u00bf)?|[\r\n])[^\S\r\n]*%PDF-/.test(within)) return true;
  return /\d \d+ obj\b/.test(text);
}

/** Whether the head opens a rich text file, a byte order mark and white space before it aside. A program that opens one
 * asks for `{\rt` alone. */
export function opensRtf({ bytes }: Head): boolean {
  let at = carries(bytes, [0xef, 0xbb, 0xbf]) ? 3 : 0;
  for (let c = bytes[at]; c === 32 || (c !== undefined && c >= 9 && c <= 13); c = bytes[at]) at++;
  return latin(bytes, at, at + 4) === "{\\rt";
}

const HEADER = /^([!-9;-~]+)[ \t]*:(.*)$/;

/** The headers most messages have; and those of them that nothing but mail has. */
const USUAL = new Set(
  "received return-path delivered-to mime-version message-id content-type date from to subject".split(" "),
);
const MAIL_ONLY = new Set("received return-path delivered-to mime-version message-id content-type".split(" "));

/** Whether a text opens with a mail message's headers, however many lines each is folded over: three of the usual ones,
 * one of them a header only mail has, or one that says the message is in parts. A memorandum's To, From, Date and
 * Subject are its text. */
export function opensMail({ text }: Head): boolean {
  if (text === null) return false;
  const usual = new Set<string>();
  let isFirst = true;
  const letter = text.trimStart();
  for (const { 0: line, index } of letter.matchAll(/[^\r\n]*(?:\r\n|\r|\n|$)/g)) {
    const [, given = "", value = ""] = HEADER.exec(line.trimEnd()) ?? [];
    const name = given.toLowerCase();
    if ((isFirst && name === "") || line.trim() === "") return false;
    isFirst = false;
    // Its kind may stand on the line after its name.
    const kind = value.trim() === "" ? letter.slice(index + line.length, index + line.length + 80) : value;
    if (name === "content-type" && /^\s*multipart\//i.test(kind)) return true;
    if (USUAL.has(name)) usual.add(name);
    if (usual.size >= 3 && [...usual].some((one) => MAIL_ONLY.has(one))) return true;
  }
  return false;
}

// The line that begins each letter of a mailbox, which is no long one, before a name of the letter's head.
const FIRST = /^(From [^\r\n]{1,500})(?:\r\n|\r|\n)>?[!-9;-~]{1,200}[ \t]*:/;
/** Who sent a letter, and the day it came, as programs write a day; or without a weekday, an address and a time. */
const POSTMARK = /\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),? .*\d{4}|^From \S*@\S*[ \t].*(?:\d{4}|\d{1,2}:\d{2})/;
/** The marks of two older kinds of mailbox. */
const MAILBOX = /^(?:\*mbx\*\r?\n|\u0001{4}\r?\n)/;

/** Which file of letters a text is by its first lines: a mailbox, or one letter as Apple's Mail keeps it, after the
 * count of its bytes; null for any other, one that only quotes a letter's head among them. */
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
export function lettersIn(text: string): "mbox" | "emlx" | null {
  const opens = text.trimStart();
  if (POSTMARK.test(FIRST.exec(opens)?.[1] ?? "") || MAILBOX.test(opens)) return "mbox";
  const first = /^(?:\d{1,12}[ \t]*|From [^\r\n]*)(?:\r\n|\r|\n)/.exec(opens)?.[0];
  if (first === undefined) return null;
  const letter = opens.slice(first.length);
  if (!/^\S/.test(letter) || !opensMail({ bytes: new Uint8Array(0), characters: letter, text: letter })) return null;
  return first.startsWith("From ") ? "mbox" : "emlx";
}

/** Whether a text is the body of a letter in parts, whose head is gone, by its first lines: a part's head follows a line
 * that begins with two dashes, as most programs' own marks do again, after no more than a few words meant for a program
 * that knows no parts. A text on how such a letter is written has more before it, or a heading or a fence. */
export function opensParts(text: string): boolean {
  const mark = /(?:^|[\r\n])--\S[^\r\n]*(?:\r\n|\r|\n)Content-[a-z-]+[ \t]*:/i.exec(text);
  if (mark === null) return false;
  const before = text.slice(0, mark.index).trim();
  return before.length <= 400 && !/^#|```|~~~/.test(before);
}
