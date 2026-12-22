// The tokens of an XML text, in one forward pass, for the feeds and sitemaps a site serves. It checks nothing: a file
// that is not well formed is read as far as its tags go, since a feed one character wrong still lists its documents.

import { type Attr, decodeAttr, spend, type Work } from "./markup.ts";
import { hasUnreadEntity } from "./references.ts";

/** An attribute; `unread` is whether its value names an entity whose text is not read. */
export interface XmlAttr extends Attr {
  readonly unread: boolean;
}

/** A start tag (an empty-element tag is one with `empty`), an end tag, or a stretch of text. */
export type XmlToken =
  | { readonly kind: "open"; readonly name: string; readonly attrs: readonly XmlAttr[]; readonly empty: boolean }
  | { readonly kind: "close"; readonly name: string }
  /** Text as written, its references not decoded, or a CDATA section's, which has none; `unread` as an attribute's. */
  | { readonly kind: "text"; readonly text: string; readonly cdata: boolean; readonly unread: boolean };

const SPACE = /\s/;

export function xmlTokens(src: string, work?: Work): { next(): XmlToken | null } {
  const n = src.length;
  let pos = 0;
  const past = (needle: string, from: number): number => {
    const i = src.indexOf(needle, from);
    spend(work, (i === -1 ? n : i) - from);
    return i === -1 ? n : i + needle.length;
  };
  // Where a document type ends: past the declarations in its brackets, whose quoted text and comments may hold markup.
  // One that never ends so is ended at its first `>`, as a browser ends it. A text has one, so it is looked for once.
  let typed = false;
  const doctypeEnd = (from: number): number => {
    let declaring = false;
    let i = from;
    while (i < n) {
      const c = src[i];
      if (c === '"' || c === "'") i = past(c, i + 1);
      else if (declaring && src.startsWith("<!--", i)) i = past("-->", i + 4);
      else if (declaring && src.startsWith("<?", i)) i = past("?>", i + 2);
      else {
        i++;
        if (c === "[") declaring = true;
        else if (c === "]") declaring = false;
        else if (c === ">" && !declaring) {
          spend(work, i - from);
          return i;
        }
      }
    }
    return past(">", from);
  };
  // A tag's attributes from `i`, and where the tag ends; null where the text ends inside it.
  const attrsAt = (from: number): { attrs: XmlAttr[]; empty: boolean; end: number } | null => {
    const attrs: XmlAttr[] = [];
    let i = from;
    while (i < n) {
      const c = src[i] as string;
      if (c === ">") return { attrs, empty: src[i - 1] === "/", end: i + 1 };
      if (SPACE.test(c) || c === "/") {
        i++;
        continue;
      }
      const s = i;
      while (i < n && !/[\s=>/]/.test(src[i] as string)) i++;
      const name = src.slice(s, i);
      while (i < n && SPACE.test(src[i] as string)) i++;
      if (src[i] !== "=") {
        if (i === s) i++;
        continue;
      }
      i++;
      while (i < n && SPACE.test(src[i] as string)) i++;
      const q = src[i];
      if (q !== '"' && q !== "'") continue;
      const e = src.indexOf(q, i + 1);
      if (e === -1) return null;
      const raw = src.slice(i + 1, e);
      attrs.push({ name, value: decodeAttr(raw), present: true, first: true, unread: hasUnreadEntity(raw) });
      i = e + 1;
    }
    return null;
  };
  return {
    next(): XmlToken | null {
      while (pos < n) {
        if (src[pos] !== "<") {
          const at = src.indexOf("<", pos);
          const end = at === -1 ? n : at;
          const text = src.slice(pos, end);
          spend(work, text.length);
          pos = end;
          return { kind: "text", text, cdata: false, unread: hasUnreadEntity(text) };
        }
        if (src.startsWith("<!--", pos)) pos = past("-->", pos + 4);
        else if (src.startsWith("<![CDATA[", pos)) {
          const s = pos + 9;
          pos = past("]]>", s);
          const end = src.startsWith("]]>", pos - 3) ? pos - 3 : n;
          return { kind: "text", text: src.slice(s, end), cdata: true, unread: false };
        } else if (src.startsWith("<?", pos)) pos = past("?>", pos + 2);
        else if (typed === false && /^<!doctype/i.test(src.slice(pos, pos + 9))) {
          typed = true;
          pos = doctypeEnd(pos + 9);
        } else if (src.startsWith("<!", pos)) pos = past(">", pos + 2);
        else {
          const closing = src[pos + 1] === "/";
          const s = pos + (closing ? 2 : 1);
          let e = s;
          while (e < n && !/[\s/>]/.test(src[e] as string)) e++;
          const name = src.slice(s, e);
          const t = attrsAt(e);
          if (!t) {
            pos = n;
            return null;
          }
          spend(work, t.end - pos);
          pos = t.end;
          return closing ? { kind: "close", name } : { kind: "open", name, attrs: t.attrs, empty: t.empty };
        }
      }
      return null;
    },
  };
}
