// A web page's copy: its bytes as they are, less what it says of itself and doesn't show: who wrote it, with which program
// and when, what it is called and what it is about. Comments go whole (a page that an office program saved holds its
// properties in one), and so do the parts such a program keeps for itself, the page's record of itself for programs, its
// title, and every description of it but those by which a browser shows it. So do what its scripts hold and the fields of
// it that are hidden, in which a page that somebody saved while signed in says who they are, and the address of a file on
// somebody's computer.

import { isPagePath } from "./places.ts";

/** The elements whose content is no markup. */
const RAW = /^(?:script|style|textarea|title|xmp|noembed|noframes|iframe)$/;
const RAW_END: ReadonlyMap<string, RegExp> = new Map(
  "script style textarea title xmp noembed noframes iframe".split(" ").map((n) => [n, new RegExp(`</${n}`, "gi")]),
);
/** The descriptions kept, by their name or by what they stand for. */
const KEPT =
  /^(?:content-type|content-language|content-security-policy|x-ua-compatible|default-style|refresh|viewport|color-scheme|theme-color|referrer|robots)$/i;
/** The links by which an office program finds a page's other parts, and one that names its author. */
const LINKED = /^(?:author|file-list|edit-time-data|ole-?object-data|preview|theme-?data|colorschememapping)$/i;
/** A comment's end, as browsers have it. */
const COMMENT_END = /--!?>/g;
const ATTRIBUTE =
  /[ \t\n\f\r/]*([^ \t\n\f\r/>][^ \t\n\f\r/=>]*)(?:[ \t\n\f\r]*=[ \t\n\f\r]*(?:"([^"]*)"|'([^']*)'|([^ \t\n\f\r>]*)))?/y;

function valueOf(tag: string, names: RegExp): string | null {
  ATTRIBUTE.lastIndex = 0;
  for (let one = ATTRIBUTE.exec(tag); one !== null; one = ATTRIBUTE.exec(tag))
    if (names.test(one[1]!)) return (one[2] ?? one[3] ?? one[4] ?? "").trim();
  return null;
}

const ADDRESS = /^(?:href|src|action|formaction|data|poster|background|cite|longdesc|xlink:href)$/i;
/** Where the addresses of files on somebody's computer stand in a tag, each without its quotes; the tag's attributes begin at `start`. */
function* pathsIn(tag: string, start: number): Generator<{ readonly from: number; readonly to: number }> {
  ATTRIBUTE.lastIndex = 0;
  for (let one = ATTRIBUTE.exec(tag); one !== null; one = ATTRIBUTE.exec(tag)) {
    const value = one[2] ?? one[3] ?? one[4] ?? "";
    if (!ADDRESS.test(one[1]!) || !isPagePath(value)) continue;
    const to = start + ATTRIBUTE.lastIndex - (one[4] === undefined ? 1 : 0);
    yield { from: to - value.length, to };
  }
}

// Where a tag ends, after its `>`, from the first character of its name: one within a quoted value is none. A quote begins
// a value only as the first of one, as a browser and `found/formats` have it (its `src/tag.ts`), and is otherwise a
// character of a name or of a value with none.
function tagEnd(s: string, from: number): number {
  let at: "tag" | "space" | "name" | "named" | "equals" | "value" = "tag";
  for (let i = from; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 0x3e /* > */) return i + 1;
    if (c === 0x20 || (c >= 0x09 && c <= 0x0d && c !== 0x0b)) {
      if (at === "name") at = "named";
      else if (at !== "named" && at !== "equals") at = "space";
    } else if (at === "equals") {
      at = "value";
      if (c !== 0x22 /* " */ && c !== 0x27 /* ' */) continue;
      i = s.indexOf(s[i]!, i + 1);
      if (i < 0) return s.length;
      at = "space";
    } else if (at === "value") continue;
    else if (c === 0x2f /* / */) at = "space";
    else if (at === "tag") continue;
    else if (c === 0x3d /* = */ && at !== "space") at = "equals";
    else at = "name";
  }
  return s.length;
}

/** The stretches of a page, in order, that its copy leaves out. `s` is the page a character a byte, or two in UTF-16. */
export function* untoldIn(s: string): Generator<{ readonly from: number; readonly to: number }> {
  const pastComment = (from: number): number => {
    COMMENT_END.lastIndex = from;
    return COMMENT_END.exec(s) === null ? s.length : COMMENT_END.lastIndex;
  };
  let xmlEnds = true;
  for (let at = s.indexOf("<"); at >= 0; at = s.indexOf("<", at)) {
    const past = (mark: string, from: number): number => {
      const i = s.indexOf(mark, from);
      return i < 0 ? s.length : i + mark.length;
    };
    const from = at;
    if (s.startsWith("<!--", at)) {
      at = /^-?>/.test(s.slice(at + 4, at + 6)) ? past(">", at + 4) : pastComment(at + 4);
      yield { from, to: at };
      continue;
    }
    if (/^<(?:\?(?!xml\s)|!(?!doctype|\[))/i.test(s.slice(at, at + 9))) {
      at = past(">", at);
      yield { from, to: at };
      continue;
    }
    const name = /^<([a-z][^ \t\n\f\r/>]*)/i.exec(s.slice(at, at + 40))?.[1];
    if (name === undefined) {
      at++;
      continue;
    }
    at = tagEnd(s, at + 1);
    const local = name.toLowerCase();
    const tag = s.slice(from + 1 + name.length, at - 1);
    if (local === "meta") {
      const said = valueOf(tag, /^(?:name|http-equiv|property|itemprop)$/i);
      if (said !== null && !KEPT.test(said)) yield { from, to: at };
    } else if (local === "link") {
      if (LINKED.test(valueOf(tag, /^rel$/i) ?? "")) yield { from, to: at };
      else yield* pathsIn(tag, from + 1 + name.length);
    } else if (local === "input" && /^hidden$/i.test(valueOf(tag, /^type$/i) ?? "")) yield { from, to: at };
    else if (local === "xml") {
      // One that nothing ends holds the page.
      const end = /<\/xml\s*>/gi;
      end.lastIndex = at;
      xmlEnds &&= end.exec(s) !== null;
      if (!xmlEnds) continue;
      at = end.lastIndex;
      yield { from, to: at };
    } else if (RAW.test(local)) {
      const end = RAW_END.get(local)!;
      end.lastIndex = at;
      const close = end.exec(s)?.index ?? s.length;
      if (local === "script" && /^application\/ld\+json/i.test(valueOf(tag, /^type$/i) ?? "")) {
        at = tagEnd(s, close + 2);
        yield { from, to: at };
      } else {
        yield* pathsIn(tag, from + 1 + name.length);
        if ((local === "title" || local === "script") && s.slice(at, close).trim() !== "")
          yield { from: at, to: close };
        at = close;
      }
    } else yield* pathsIn(tag, from + 1 + name.length);
  }
}
