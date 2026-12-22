// The character references a listing's text is read with: those an attribute is decoded by, and the names of Latin-1 and
// of the punctuation titles are written with.

import { decodeAttr } from "./markup.ts";

// The named references of Latin-1 in code order from U+00A0, and the punctuation civic pages write titles with. A name
// that is none of these, nor one an attribute is decoded by, stays as written.
const LATIN1 = (
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro " +
  "para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil " +
  "Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave " +
  "Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml " +
  "igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute " +
  "thorn yuml"
).split(" ");
const TEXT_NAMES: ReadonlyMap<string, string> = new Map([
  ...LATIN1.map((name, i): [string, string] => [name, String.fromCharCode(0xa0 + i)]),
  ["ndash", "\u2013"],
  ["mdash", "\u2014"],
  ["lsquo", "\u2018"],
  ["rsquo", "\u2019"],
  ["sbquo", "\u201a"],
  ["ldquo", "\u201c"],
  ["rdquo", "\u201d"],
  ["bdquo", "\u201e"],
  ["bull", "\u2022"],
  ["hellip", "\u2026"],
  ["trade", "\u2122"],
  ["raquo", "\u00bb"],
  ["rarr", "\u2192"],
  ["larr", "\u2190"],
  ["ensp", "\u2002"],
  ["emsp", "\u2003"],
  ["thinsp", "\u2009"],
  ["zwnj", "\u200c"],
  ["zwj", "\u200d"],
]);
// One pass, so that `&amp;ndash;` is the text `&ndash;` and never a dash.
export const decodeText = (s: string): string =>
  s.includes("&")
    ? s.replace(/&(?:#[xX][0-9a-fA-F]{1,8}|#[0-9]{1,8}|[A-Za-z][A-Za-z0-9]{0,31});?/g, (m) => {
        const named = m.endsWith(";") ? TEXT_NAMES.get(m.slice(1, -1)) : undefined;
        return named ?? decodeAttr(m);
      })
    : s;

/** Whether markup names an entity by a name this package does not know, one the text declares itself among them: what it
 *  stands for is then not read. */
export function hasUnreadEntity(markup: string): boolean {
  if (!markup.includes("&")) return false;
  for (const [m] of markup.matchAll(/&[A-Za-z_][\w.:-]*;/g)) if (decodeText(m) === m) return true;
  return false;
}
