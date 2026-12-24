// Character references in a page's text: HTML 4's names, and of HTML 5's `apos` and the fractions. Any other name is
// left as it is written.

import { decoder } from "../platform.ts";

// Latin-1's names, in the order of its characters from U+00A0.
const LATIN =
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro " +
  "para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil " +
  "Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave " +
  "Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml " +
  "igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute " +
  "thorn yuml";

// The Greek letters' names, in the order of the small ones from U+03B1; the capitals stand as far from U+0391.
const GREEK =
  "alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigmaf sigma tau upsilon phi " +
  "chi psi omega";
const greek: readonly [string, string][] = GREEK.split(" ").flatMap((name, i): [string, string][] => {
  const small: [string, string] = [name, String.fromCharCode(0x3b1 + i)];
  // The small sigma that ends a word has no capital.
  return name === "sigmaf"
    ? [small]
    : [small, [name.charAt(0).toUpperCase() + name.slice(1), String.fromCharCode(0x391 + i)]];
});

const NAMES: ReadonlyMap<string, string> = new Map([
  ...LATIN.split(" ").map((name, i): [string, string] => [name, String.fromCharCode(0xa0 + i)]),
  ...greek,
  ...Object.entries({
    ...{ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" },
    ...{ OElig: "Œ", oelig: "œ", Scaron: "Š", scaron: "š", Yuml: "Ÿ", fnof: "ƒ", circ: "ˆ", tilde: "˜" },
    ...{ ensp: "\u2002", emsp: "\u2003", thinsp: "\u2009", zwnj: "\u200c", zwj: "\u200d" },
    ...{ lrm: "\u200e", rlm: "\u200f" },
    ...{ ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", sbquo: "‚", ldquo: "“", rdquo: "”", bdquo: "„" },
    ...{ dagger: "†", Dagger: "‡", bull: "•", hellip: "…", permil: "‰", prime: "′", Prime: "″" },
    ...{ lsaquo: "‹", rsaquo: "›", frasl: "⁄", oline: "‾", euro: "€", trade: "™" },
    ...{ larr: "←", uarr: "↑", rarr: "→", darr: "↓", harr: "↔", crarr: "↵" },
    ...{ lArr: "⇐", uArr: "⇑", rArr: "⇒", dArr: "⇓", hArr: "⇔" },
    ...{ thetasym: "ϑ", upsih: "ϒ", piv: "ϖ", image: "ℑ", weierp: "℘", real: "ℜ", alefsym: "ℵ" },
    ...{ forall: "∀", part: "∂", exist: "∃", empty: "∅", nabla: "∇", isin: "∈", notin: "∉", ni: "∋" },
    ...{ prod: "∏", lowast: "∗", prop: "∝", ang: "∠", and: "∧", or: "∨", cap: "∩", cup: "∪", int: "∫" },
    ...{ there4: "∴", sim: "∼", cong: "≅", equiv: "≡", sub: "⊂", sup: "⊃", nsub: "⊄", sube: "⊆", supe: "⊇" },
    ...{ oplus: "⊕", otimes: "⊗", perp: "⊥", sdot: "⋅", lceil: "⌈", rceil: "⌉", lfloor: "⌊", rfloor: "⌋" },
    ...{ lang: "⟨", rang: "⟩", loz: "◊", spades: "♠", clubs: "♣", hearts: "♥", diams: "♦" },
    ...{ frac13: "⅓", frac23: "⅔", frac15: "⅕", frac25: "⅖", frac35: "⅗", frac45: "⅘", frac16: "⅙" },
    ...{ frac56: "⅚", frac18: "⅛", frac38: "⅜", frac58: "⅝", frac78: "⅞" },
    ...{ minus: "−", ne: "≠", le: "≤", ge: "≥", asymp: "≈", infin: "∞", radic: "√", sum: "∑" },
  }),
]);

/** The character a reference by number stands for, or null where it is none. */
function numbered(decimal: string | undefined, hex: string | undefined): string | null {
  const code = decimal === undefined ? Number.parseInt(hex ?? "", 16) : Number(decimal);
  if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return null;
  // Numbers of the C1 controls are written for windows-1252's characters, and browsers read them so.
  return code >= 0x80 && code <= 0x9f
    ? (decoder("windows-1252")?.decode(Uint8Array.of(code)) ?? null)
    : String.fromCodePoint(code);
}

const REFERENCE = /&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([A-Za-z][A-Za-z0-9]{1,8}));/g;

/** The text with its references put as characters. One that names white space is a space: a page's own line ends no
 * paragraph. */
export const decodeReferences = (text: string): string =>
  text.includes("&")
    ? text.replace(REFERENCE, (whole: string, decimal?: string, hex?: string, name?: string) => {
        const character = name === undefined ? numbered(decimal, hex) : (NAMES.get(name) ?? null);
        return character === null ? whole : /^\s$/.test(character) ? " " : character;
      })
    : text;

// The names HTML 5 adds for the characters of ASCII, which addresses are made of: a scheme may be written with one.
const MARKS: ReadonlyMap<string, string> = new Map(
  Object.entries({
    ...{ Tab: "\t", NewLine: "\n", excl: "!", QUOT: '"', num: "#", dollar: "$", percnt: "%", AMP: "&", lpar: "(" },
    ...{ rpar: ")", ast: "*", midast: "*", plus: "+", comma: ",", period: ".", sol: "/", colon: ":", semi: ";" },
    ...{ LT: "<", equals: "=", GT: ">", quest: "?", commat: "@", lsqb: "[", lbrack: "[", bsol: "\\", rsqb: "]" },
    ...{ rbrack: "]", Hat: "^", lowbar: "_", UnderBar: "_", grave: "`", DiacriticalGrave: "`", lcub: "{" },
    ...{ lbrace: "{", verbar: "|", vert: "|", VerticalLine: "|", rcub: "}", rbrace: "}" },
  }),
);
// The names a browser reads with no `;` too: in an attribute, where no `=`, letter or digit follows.
const UNENDED: ReadonlyMap<string, string> = new Map(
  [...LATIN.split(" "), ..."amp lt gt quot AMP LT GT QUOT".split(" ")].map((name): [string, string] => [
    name,
    NAMES.get(name) ?? MARKS.get(name) ?? "",
  ]),
);
const IN_ADDRESS = /&(?:#(\d+);?|#[xX]([0-9a-fA-F]+);?|([A-Za-z][A-Za-z0-9]{1,15})(;|(?![=A-Za-z0-9])))/g;

/** An address with its references put as characters, white space as itself. A browser reads one by number with no `;`. */
export const decodeAddress = (address: string): string =>
  address.includes("&")
    ? address.replace(IN_ADDRESS, (whole: string, decimal?: string, hex?: string, name?: string, end?: string) => {
        if (name === undefined) return numbered(decimal, hex) ?? whole;
        return (end === ";" ? (NAMES.get(name) ?? MARKS.get(name)) : UNENDED.get(name)) ?? whole;
      })
    : address;

// What a page's program would have filled in: `{0}`, `{name}`, `##LOC[...]##`. The last is matched with or without its
// end, so that one that has none is passed over once and not looked for again from each beginning inside it.
const TEMPLATE = /\{[0-9]+\}|\{[A-Za-z_][A-Za-z0-9_]*\}/g;
const LOCALIZED = /##LOC\[[^\]]*(\]##)?/g;
const localized = (text: string, put: (token: string) => string): string =>
  text.includes("##LOC[") ? text.replace(LOCALIZED, (token: string, end?: string) => (end ? put(token) : token)) : text;

// The beginning of a reference or of a template's token, with nothing after it.
const BEGUN = /(?:&#?[A-Za-z0-9]{0,9}|\{[A-Za-z0-9_]*|##?|##LO?C?|##LOC\[[^\]]*(?:\]#?)?)$/;

/** Where, in the end of a text that goes on, a reference or a template's token begins that may end after it; its length
 * where none does. */
export function begunIn(tail: string): number {
  // The end of a whole token is no beginning of another.
  const at = localized(tail, (token) => " ".repeat(token.length)).search(BEGUN);
  return at < 0 ? tail.length : at;
}

/** The text of a page's markup as it reads: references decoded, template tokens never filled in left out, and its
 * white space single spaces. */
export const readable = (raw: string): string => {
  const text = localized(decodeReferences(raw), () => " ");
  return (text.includes("{") ? text.replace(TEMPLATE, " ") : text).replace(/\s+/g, " ");
};
