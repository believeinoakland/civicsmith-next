// Character references in a page's text. A name that is not here is left as it is written.

import { decoder } from "../platform.ts";

// Latin-1's names, in the order of its characters from U+00A0.
const LATIN =
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro " +
  "para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil " +
  "Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave " +
  "Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml " +
  "igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute " +
  "thorn yuml";

const NAMES: ReadonlyMap<string, string> = new Map([
  ...LATIN.split(" ").map((name, i): [string, string] => [name, String.fromCharCode(0xa0 + i)]),
  ...Object.entries({
    ...{ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" },
    ...{ OElig: "Œ", oelig: "œ", Scaron: "Š", scaron: "š", Yuml: "Ÿ", fnof: "ƒ", circ: "ˆ", tilde: "˜" },
    ...{ ensp: "\u2002", emsp: "\u2003", thinsp: "\u2009", zwnj: "\u200c", zwj: "\u200d" },
    ...{ ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", sbquo: "‚", ldquo: "“", rdquo: "”", bdquo: "„" },
    ...{ dagger: "†", Dagger: "‡", bull: "•", hellip: "…", permil: "‰", prime: "′", Prime: "″" },
    ...{ lsaquo: "‹", rsaquo: "›", frasl: "⁄", euro: "€", trade: "™" },
    ...{ larr: "←", uarr: "↑", rarr: "→", darr: "↓", harr: "↔" },
    ...{ minus: "−", ne: "≠", le: "≤", ge: "≥", asymp: "≈", infin: "∞", radic: "√", sum: "∑" },
  }),
]);

const REFERENCE = /&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([A-Za-z][A-Za-z0-9]{1,8}));/g;

/** The text with its references put as characters. One that names white space is a space: a page's own line ends no
 * paragraph. */
export const decodeReferences = (text: string): string =>
  text.includes("&")
    ? text.replace(REFERENCE, (whole: string, decimal?: string, hex?: string, name?: string) => {
        let character: string | undefined;
        if (name !== undefined) character = NAMES.get(name);
        else {
          const code = decimal === undefined ? Number.parseInt(hex ?? "", 16) : Number(decimal);
          if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return whole;
          // Numbers of the C1 controls are written for windows-1252's characters, and browsers read them so.
          character =
            code >= 0x80 && code <= 0x9f
              ? decoder("windows-1252")?.decode(Uint8Array.of(code))
              : String.fromCodePoint(code);
        }
        return character === undefined ? whole : /^\s$/.test(character) ? " " : character;
      })
    : text;

// What a page's program would have filled in: `{0}`, `{name}`, `##LOC[...]##`.
const TEMPLATE = /\{[0-9]+\}|\{[A-Za-z_][A-Za-z0-9_]*\}|##LOC\[[^\]]*\]##/g;

/** The text of a page's markup as it reads: references decoded, template tokens never filled in left out, and its
 * white space single spaces. */
export const readable = (raw: string): string => {
  const text = decodeReferences(raw);
  return (text.includes("{") || text.includes("##LOC[") ? text.replace(TEMPLATE, " ") : text).replace(/\s+/g, " ");
};
