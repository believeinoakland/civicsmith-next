// A page's markup cut into tokens, a window at a time. A token is a run of text, a start tag, an end tag, or a gap: a
// comment, a declaration, or an element whose content is no text. The tokens fill the page, so each begins where the
// one before it ends, and going over a page from the start of any token gives the same tokens.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { TextView, Window } from "../text/view.ts";
import { begunIn } from "./entities.ts";
import { HEAD_CONTENT, HEAD_RAW, holdsPicture, isLink, isVoid, PICTURE_CHARS, RAW, showsPicture } from "./names.ts";

/** What a scan tells. Places are units of the file, `to` the first after the token. A text longer than a window comes
 * in parts, each ended after white space where it holds any, and in no reference or template token of fewer than `AHEAD`
 * characters. */
export interface Tokens {
  text(window: Window, from: number, to: number): void;
  /** `closes` is false for an element that has no end tag by its kind or its own `/`. `rest` is of a tag longer than
   * `TAG`, whose `attributes` are cut there. */
  start(name: string, attributes: string, closes: boolean, from: number, to: number, rest: Rest | null): void;
  end(name: string, from: number, to: number): void;
  gap(from: number, to: number): void;
}

/** What is told of a tag past its first characters: whether a picture's own bytes begin there. */
export type Rest = { readonly picture: boolean };

// The most characters of a name, and what of a tag must be in hand for its name to be told.
const NAME_CHARS = 256;
const AHEAD = 1024;
const NAME = new RegExp(`[A-Za-z][A-Za-z0-9:-]{0,${NAME_CHARS - 1}}`, "y");
/** What of a tag is read, so that a picture written in one is not held. */
export const TAG: number = readBounds.reading.page_tag.standard;

const rawEnd = (name: string): RegExp => new RegExp(`</${name}[ \\t\\n\\f\\r\\v]*>`, "gi");

/** Where in a tag a scan stands, as a browser has it: in its name; before an attribute, in one's name or past that;
 * after its `=`; in a value with no quotes, or in one of these quotes; or in a declaration, which any `>` ends. */
type Within = "tag" | "space" | "name" | "named" | "equals" | "value" | '"' | "'" | "declaration";

/** Goes on in a tag from `from`: `to` is the first place after its `>`, or -1 where it does not end here. A quote begins
 * a quoted value only as the first of a value; anywhere else it is a character of a name, or of a value with none. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
function tagTo(marks: string, from: number, within: Within): { readonly to: number; readonly within: Within } {
  let at = within;
  for (let i = from; i < marks.length; i++) {
    if (at === '"' || at === "'") {
      i = marks.indexOf(at, i);
      if (i < 0) break;
      at = "space";
      continue;
    }
    const c = marks.charCodeAt(i);
    if (c === 0x3e /* > */) return { to: i + 1, within: at };
    if (at === "declaration") continue;
    if (c === 0x20 || (c >= 0x09 && c <= 0x0d && c !== 0x0b)) {
      if (at === "name") at = "named";
      else if (at !== "named" && at !== "equals") at = "space";
    } else if (at === "equals") at = c === 0x22 ? '"' : c === 0x27 ? "'" : "value";
    else if (at === "value") continue;
    else if (c === 0x2f /* / */) at = "space";
    else if (at === "tag") continue;
    else if (c === 0x3d /* = */ && at !== "space") at = "equals";
    else at = "name";
  }
  return { to: -1, within: at };
}

/** Where a part of a text ends that goes on after `limit`, all before it being text. */
export function textEnd(marks: string, limit: number): number {
  const word = marks.slice(0, limit).search(/[ \t\n\f\r\v][^ \t\n\f\r\v]*$/);
  const to = word < 0 ? limit : word + 1;
  const tail = marks.slice(Math.max(0, to - AHEAD), to);
  // A part takes something, whatever it holds.
  return to - tail.length + begunIn(tail) || to;
}

/** A token longer than the window it begins in, gone over without being held. */
type Going =
  /** `seen` is the last characters gone over, in which a picture may begin, and `picture` whether one did before. */
  | { readonly in: "tag"; readonly from: number; readonly tag: string; within: Within; seen: string; picture: boolean }
  /** `name` is the element's, empty for a comment. `closing` is set where all but the `>` of its end tag was seen. */
  | { readonly in: "gap"; readonly from: number; readonly name: string; readonly end: RegExp; closing: boolean };

type Gap = Extract<Going, { readonly in: "gap" }>;

export class Scan {
  /** The page's first head, passed over as one gap: from its start tag to its end, or to the first thing that cannot
   * be in one. */
  head: { readonly from: number; to: number } | null = null;
  /** Where a tag begins that never ends: all from there is text. */
  literal: number | null = null;
  /** Whether a comment, or an element whose content is no text, never ends. */
  unended = false;
  /** The tags longer than what is read of one, those that hold nothing left out but for links: what an element is, or
   * where it leads, its last attributes may have said. */
  overlong = 0;
  private readonly tokens: Tokens;
  private readonly seeksHead: boolean;
  private readonly raw: ReadonlySet<string>;
  private going: Going | null = null;
  private inHead = false;

  /** `head` says what a head is: to be found and passed over once; no text, as the other elements that are none; or an
   * element like another. */
  constructor(tokens: Tokens, head: "sought" | "raw" | "open") {
    this.tokens = tokens;
    this.seeksHead = head === "sought";
    this.raw = head === "open" ? new Set([...RAW].filter((n) => n !== "head")) : RAW;
  }

  /** Goes over the window's tokens and says how many of its units were taken: the next window begins after them. The
   * token the window ends in is left for the next, unless it begins this one. */
  over(window: Window): number {
    const { marks, last } = window;
    const n = marks.length;
    let i = 0;
    while (this.going !== null) {
      const { going } = this;
      i = this.goOn(window, i, going);
      if (this.going === going) return i;
    }
    // Where the text in hand begins, and where text may end, since what follows may begin a tag.
    let from = i;
    let limit = n;
    for (;;) {
      const at = marks.indexOf("<", i);
      if (at < 0) break;
      if (!last && n - at < AHEAD) {
        limit = at;
        break;
      }
      const token = this.tokenAt(marks, at);
      if (token === null) {
        i = at + 1;
        continue;
      }
      if (at > from) this.tellText(window, from, at);
      if (token.to < 0) {
        if (last) return this.never(window, at, token);
        if (at > 0) return at;
        if (token.is === "gap") {
          const going: Gap = { in: "gap", from: window.at, name: token.name, end: token.end, closing: false };
          this.going = going;
          return this.kept(marks, token.from, going);
        }
        const going: Going = {
          ...{ in: "tag", from: window.at, tag: marks.slice(0, TAG), within: token.within },
          ...{ seen: "", picture: false },
        };
        this.going = going;
        this.passed(going, marks.slice(TAG - PICTURE_CHARS), false);
        return n;
      }
      this.tell(token, window, at, token.to);
      from = i = token.to;
    }
    if (last) {
      if (n > from) this.tellText(window, from, n);
      if (this.inHead) this.endHead(window.at + n);
      return n;
    }
    if (from > 0) return from;
    const to = textEnd(marks, limit);
    this.tellText(window, 0, to);
    return to;
  }

  /** The token at a `<`, or null where it is text. `to` is -1 for one that does not end here. */
  private tokenAt(marks: string, at: number): Token | null {
    const second = marks.charCodeAt(at + 1);
    if (second === 0x21 /* ! */ || second === 0x3f /* ? */) {
      for (const [opens, closes] of [
        ["<!--", "-->"],
        ["<![CDATA[", "]]>"],
      ] as const)
        if (marks.startsWith(opens, at)) {
          const from = at + opens.length;
          const end = marks.indexOf(closes, from);
          return { is: "gap", name: "", end: new RegExp(closes, "g"), from, to: end < 0 ? -1 : end + 3 };
        }
      const end = marks.indexOf(">", at + 2);
      return { is: "declaration", name: "", from: at, to: end < 0 ? -1 : end + 1, within: "declaration" };
    }
    const closing = second === 0x2f; /* / */
    NAME.lastIndex = at + (closing ? 2 : 1);
    const name = NAME.exec(marks)?.[0].toLowerCase();
    if (name === undefined) return null;
    const from = NAME.lastIndex;
    const { to, within } = tagTo(marks, from, "tag");
    if (to < 0) return { is: closing ? "end" : "start", name, from, to, within };
    return this.tag(marks, closing, name, from, to, within);
  }

  // A tag whose end is known; a raw element is one gap with all it holds.
  private tag(marks: string, closing: boolean, name: string, from: number, to: number, within: Within): Token {
    if (closing) return { is: "end", name, from, to, within };
    const closed = marks.charCodeAt(to - 2) === 0x2f && to - 2 >= from;
    if (!this.opensRaw(name, closed)) return { is: "start", name, from, to, within };
    const end = rawEnd(name);
    end.lastIndex = to;
    const found = end.exec(marks);
    return { is: "gap", name, end, from: to, to: found === null ? -1 : found.index + found[0].length };
  }
  private opensRaw(name: string, closed: boolean): boolean {
    return this.inHead ? HEAD_RAW.has(name) && !closed : this.raw.has(name) && !this.opensHead(name);
  }
  private opensHead(name: string): boolean {
    return this.seeksHead && this.head === null && name === "head";
  }

  /** Tells a token of the window that ended, or passes it over in the page's head. */
  private tell(token: Token, window: Window, at: number, to: number): void {
    const { is, name } = token;
    const { marks } = window;
    if (this.staysInHead(is, name, window.at + at, window.at + to)) return;
    const end = token.to - 1;
    const attributes = is === "start" ? marks.slice(token.from, Math.min(end, at + TAG)) : "";
    const closed = marks.charCodeAt(end - 1) === 0x2f && end > token.from;
    const rest = is === "start" && to - at > TAG ? marks.slice(at + TAG - PICTURE_CHARS, end) : null;
    const past = rest === null ? null : { picture: holdsPicture(rest) };
    this.tellTag(is, name, attributes, closed, window.at + at, window.at + to, past);
  }
  /** Whether a token is a part of the page's head, its end tag too. One that cannot be in a head ends it. */
  private staysInHead(is: Token["is"], name: string, from: number, to: number): boolean {
    if (!this.inHead) return false;
    if (is === "gap" || (is === "start" && HEAD_CONTENT.has(name))) return true;
    const ends = is === "end" && name === "head";
    this.endHead(ends ? to : from);
    return ends;
  }
  private tellTag(
    is: Token["is"],
    name: string,
    attributes: string,
    closed: boolean,
    from: number,
    to: number,
    rest: Rest | null,
  ): void {
    if (is === "start" && this.opensHead(name)) {
      this.head = { from, to };
      this.inHead = true;
    } else if (is === "start") {
      const closes = !closed && !isVoid(name);
      if ((closes || isLink(name)) && to - from > TAG) this.overlong++;
      this.tokens.start(name, attributes, closes, from, to, rest);
    } else if (is === "end") this.tokens.end(name, from, to);
    else this.tokens.gap(from, to);
  }
  private tellText(window: Window, from: number, to: number): void {
    if (this.inHead) {
      if (!/[^ \t\n\f\r\v]/.test(window.marks.slice(from, to))) return;
      this.endHead(window.at + from);
    }
    this.tokens.text(window, from, to);
  }
  private endHead(to: number): void {
    this.inHead = false;
    if (this.head !== null) {
      this.head.to = to;
      this.tokens.gap(this.head.from, to);
    }
  }

  // The page ends inside a token. A gap goes on to the end; a tag that has none is text, and all after it.
  private never(window: Window, at: number, token: Token): number {
    if (token.is === "gap") {
      this.unended = true;
      this.tell(token, window, at, window.marks.length);
      if (this.inHead) this.endHead(window.at + window.marks.length);
    } else this.isText(window.at + at);
    return window.marks.length;
  }
  private isText(from: number): void {
    if (this.inHead) this.endHead(from);
    this.literal = from;
  }

  // What of a window must be seen again with the next, for an end that both hold a part of.
  private kept(marks: string, from: number, going: Gap): number {
    const n = marks.length;
    if (going.name === "") return Math.max(from, n - 2);
    const tag = marks.lastIndexOf("<");
    if (tag < from) return n;
    // Any length of white space may stand in an end tag, so one that lacks its `>` alone is kept as that.
    going.closing = new RegExp(`^</${going.name}[ \\t\\n\\f\\r\\v]*$`, "i").test(marks.slice(tag));
    return !going.closing && tag > 0 && n - tag < AHEAD ? tag : n;
  }

  /** Goes on, from `i`, with a token begun in an earlier window, and says how much of this one was taken. */
  private goOn(window: Window, i: number, going: Going): number {
    const { marks, last } = window;
    const n = marks.length;
    if (going.in === "gap") {
      let end = -1;
      if (going.closing) {
        const past = marks.slice(i).search(/[^ \t\n\f\r\v]/);
        if (past < 0 && !last) return n;
        going.closing = false;
        if (marks[i + past] === ">") end = i + past + 1;
      }
      if (end < 0) {
        going.end.lastIndex = i;
        const found = going.end.exec(marks);
        if (found === null && !last) return this.kept(marks, i, going);
        if (found !== null) end = found.index + found[0].length;
      }
      if (end < 0) this.unended = true;
      const to = end < 0 ? n : end;
      this.going = null;
      if (!this.inHead) this.tokens.gap(going.from, window.at + to);
      else if (end < 0) this.endHead(window.at + n);
      return to;
    }
    const { to, within } = tagTo(marks, i, going.within);
    if (to >= 0) {
      this.going = null;
      this.passed(going, marks.slice(i, to), true);
      this.longTag(going, marks.charCodeAt(to - 2) === 0x2f, window.at + to);
      return to;
    }
    going.within = within;
    this.passed(going, marks.slice(i), false);
    if (last) {
      this.going = null;
      this.isText(going.from);
    }
    return n;
  }

  // Looks for a picture in what of a tag is gone over. Its last characters are seen again with what follows.
  private passed(going: Extract<Going, { readonly in: "tag" }>, part: string, ended: boolean): void {
    if (going.picture) return;
    const seen = going.seen + part;
    going.picture = ended ? holdsPicture(seen) : showsPicture(seen);
    going.seen = seen.slice(-PICTURE_CHARS);
  }

  // A tag longer than a window, told by its first characters. One that opens what is no text is a gap, and so is what
  // it opens, whose end is sought next.
  private longTag(going: Extract<Going, { readonly in: "tag" }>, closed: boolean, to: number): void {
    const { tag, from, picture } = going;
    const closing = tag.charCodeAt(1) === 0x2f;
    NAME.lastIndex = closing ? 2 : 1;
    const name = NAME.exec(tag)?.[0].toLowerCase() ?? "";
    const attributes = tag.slice(NAME.lastIndex);
    const is = name === "" ? "declaration" : closing ? "end" : "start";
    const raw = is === "start" && this.opensRaw(name, closed);
    if (!this.staysInHead(raw ? "gap" : is, name, from, to)) {
      if (raw) this.tokens.gap(from, to);
      else this.tellTag(is, name, attributes, closed, from, to, { picture });
    }
    if (raw) this.going = { in: "gap", from: to, name, end: rawEnd(name), closing: false };
  }
}

type Token =
  | { readonly is: "gap"; readonly name: string; readonly end: RegExp; readonly from: number; readonly to: number }
  | {
      readonly is: "start" | "end" | "declaration";
      readonly name: string;
      readonly from: number;
      readonly to: number;
      /** Where in the tag its reading ended. */
      readonly within: Within;
    };

/** Goes over a page from one place to another, each the start of a token. False when the source did not give its
 * bytes. */
export async function scanned(view: TextView, scan: Scan, from: number, to: number): Promise<boolean> {
  for (let at = from; at < to; ) {
    const window = await view.window(at, undefined, to);
    if (window === null) return false;
    at += scan.over(window);
  }
  return true;
}
