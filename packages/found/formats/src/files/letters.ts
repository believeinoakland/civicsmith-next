// The files that a letter in a text carries, by the heads of its parts: in a mailbox, in one letter of Apple's Mail, and
// in a letter's body whose head is gone. A letter's own words are its text and no file, but where they are encoded.

import type { Extent } from "@civicsmith/found-passages";
import type { Files } from "./scan.ts";

/** A signature under a letter, which holds nothing else. */
const SEAL = /^application\/(?:x-)?(?:pkcs7|pgp)-signature$/i;

/** What a head says of its part under a name that begins `Content-`. */
const saidIn = (head: string, name: string): string =>
  new RegExp(`^content-${name}[ \\t]*:[ \\t]*([^\\r\\n]*)`, "im")
    .exec(head.replace(/(?:\r\n|\r|\n)[ \t]+/g, " "))?.[1]
    ?.trim() ?? "";

/** Whether a head says that its part is a file, as far as its bytes need not say so. A picture's do. */
function isFile(head: string): boolean {
  const said = (name: string): string => saidIn(head, name);
  const [type, disposition] = [said("type"), said("disposition")];
  const kind = /^[^\s;]*/.exec(type)?.[0] ?? "";
  if (SEAL.test(kind)) return false;
  const encoded = /^(?:base64|x-?uu|uuencode)/i.test(said("transfer-encoding"));
  if (/^image\//i.test(kind) && encoded) return false;
  if (encoded || /^attachment\b/i.test(disposition) || /;\s*(?:file)?name\*?/i.test(`${disposition};${type}`))
    return true;
  return kind !== "" && !/^(?:text|multipart|message)\//i.test(kind);
}

/** Words as they were before a letter's program wrote them quoted: a line's end after `=` is none, and what it wrote by
 * number is a character. */
const unquoted = (text: string): string =>
  text
    .replace(/=[ \t]*(?:\r\n|\r|\n|$)/g, "")
    .replace(/=([0-9a-f]{2})/gi, (_, two: string) => String.fromCharCode(Number.parseInt(two, 16)));

/** The most of a head that may stand before the seam of a long paragraph. */
const HEAD = 4096;

/** Tells the parts of letters that are files, given the text's paragraphs in turn. What stands in one that is told so is
 * told once. */
// canon:8ghvb1 — Undetermined is a first-class answer
export class Letters {
  private readonly files: Files<Extent>;
  private waits = false;
  /** Whether the part in hand is written quoted, in lines that end where no line of it does. */
  private isQuoted = false;
  /** The paragraph last taken, what of its end may begin a head, and whether it was told. */
  private at = "";
  private near = "";
  private isTold = false;
  constructor(files: Files<Extent>) {
    this.files = files;
  }
  /** Takes a paragraph at `place`, or a part of a long one, and gives what of it is to be gone over: null where the bytes
   * in it were told already. */
  take(text: string, place: Extent): string | null {
    if (place.ref !== this.at) {
      this.isTold = this.waits;
      this.near = "";
      if (this.isTold) {
        // What stands before it is told first.
        this.files.end();
        this.files.tell("embedded-file", place, 0, null);
      }
    }
    this.at = place.ref;
    // Between two parts stands a line that begins with two dashes, and between two letters one that begins with `From `.
    this.near = `${this.near.slice(-HEAD)}${text}`;
    const head = this.near.split(/^(?=--\S|>?From )/m).at(-1) ?? "";
    const isHead = /^content-(?:type|disposition|transfer-encoding)[ \t]*:/im.test(head);
    this.waits = isHead && isFile(head);
    const words = this.isQuoted ? unquoted(text) : text;
    if (isHead) this.isQuoted = /^quoted-printable/i.test(saidIn(head, "transfer-encoding"));
    return this.isTold ? null : words;
  }
}
