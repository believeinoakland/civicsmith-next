// A web page's character references: as `found/formats` reads them, so that each character it gives is found where it is
// written; and as a browser may, so that a name written in any of them is found where it is looked for.

import { decodeAs } from "./platform.ts";

// Latin-1's names, in the order of its characters from U+00A0.
const LATIN = (
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro " +
  "para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil " +
  "Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave " +
  "Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml " +
  "igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute " +
  "thorn yuml"
).split(" ");

// The Greek letters' names, from U+03B1; the capitals stand as far from U+0391.
const GREEK = (
  "alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigmaf sigma tau upsilon phi " +
  "chi psi omega"
).split(" ");

// The other names the reader knows, whose characters are signs: which sign each is tells nothing here.
const SIGNS =
  "circ tilde ndash mdash lsquo rsquo sbquo ldquo rdquo bdquo dagger Dagger bull hellip permil prime Prime lsaquo rsaquo " +
  "frasl oline euro trade larr uarr rarr darr harr crarr lArr uArr rArr dArr hArr forall part exist empty nabla isin " +
  "notin ni prod lowast prop ang and or cap cup int there4 sim cong equiv sub sup nsub sube supe oplus otimes perp sdot " +
  "lceil rceil lfloor rfloor lang rang loz spades clubs hearts diams minus ne le ge asymp infin radic sum";

const READ: ReadonlyMap<string, string> = new Map([
  ...SIGNS.split(" ").map((n): [string, string] => [n, "•"]),
  ...LATIN.map((n, i): [string, string] => [n, String.fromCharCode(0xa0 + i)]),
  ...GREEK.map((n, i): [string, string] => [n, String.fromCharCode(0x3b1 + i)]),
  ...GREEK.filter((n) => n !== "sigmaf").map((n): [string, string] => [
    n[0]!.toUpperCase() + n.slice(1),
    String.fromCharCode(0x391 + GREEK.indexOf(n)),
  ]),
  ...Object.entries({
    ...{ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" },
    ...{ OElig: "Œ", oelig: "œ", Scaron: "Š", scaron: "š", Yuml: "Ÿ", fnof: "ƒ" },
    ...{ ensp: " ", emsp: " ", thinsp: " ", zwnj: "\u200c", zwj: "\u200d", lrm: "\u200e", rlm: "\u200f" },
    ...{ thetasym: "ϑ", upsih: "ϒ", piv: "ϖ", image: "ℑ", weierp: "℘", real: "ℜ", alefsym: "ℵ" },
    ...{ frac13: "⅓", frac23: "⅔", frac15: "⅕", frac25: "⅖", frac35: "⅗", frac45: "⅘", frac16: "⅙" },
    ...{ frac56: "⅚", frac18: "⅛", frac38: "⅜", frac58: "⅝", frac78: "⅞" },
  }),
]);

/** One reference as the reader takes it. */
export const REFERENCE = /&(?:#\d{1,7}|#[xX][0-9a-fA-F]{1,6}|[A-Za-z][A-Za-z0-9]{1,8});/g;

function numbered(ref: string): string | null {
  const code = /^#x/i.test(ref) ? Number.parseInt(ref.slice(2), 16) : Number(ref.slice(1));
  if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return null;
  // Numbers of the C1 controls are written for Windows' characters, and browsers read them so.
  return code >= 0x80 && code <= 0x9f ? decodeAs(Uint8Array.of(code), "windows-1252") : String.fromCodePoint(code);
}

/** A text as `found/formats` reads it: a reference it does not know stays as it is written. */
export const asRead = (s: string): string =>
  s.includes("&")
    ? s.replace(REFERENCE, (whole) => {
        const name = whole.slice(1, -1);
        return (name[0] === "#" ? numbered(name) : READ.get(name)) ?? whole;
      })
    : s;

// HTML 5 names a letter with a mark by the letter and the mark's name, and a letter of another cut by its cut's.
const MARKS: Readonly<Record<string, string>> = {
  acute: "\u0301",
  breve: "\u0306",
  caron: "\u030c",
  cedil: "\u0327",
  circ: "\u0302",
  dblac: "\u030b",
  dot: "\u0307",
  grave: "\u0300",
  macr: "\u0304",
  ogon: "\u0328",
  ring: "\u030a",
  tilde: "\u0303",
  uml: "\u0308",
};
const MARKED = new RegExp(`^([A-Za-z])(${Object.keys(MARKS).join("|")})$`);
const LETTERS: Readonly<Record<string, string>> = {
  ...{ Dstrok: "Đ", dstrok: "đ", Hstrok: "Ħ", hstrok: "ħ", Lstrok: "Ł", lstrok: "ł", Tstrok: "Ŧ", tstrok: "ŧ" },
  ...{ imath: "ı", inodot: "ı", jmath: "j", kgreen: "ĸ", ENG: "Ŋ", eng: "ŋ", IJlig: "Ĳ", ijlig: "ĳ", napos: "ŉ" },
  ...{ fflig: "ﬀ", filig: "ﬁ", fllig: "ﬂ", ffilig: "ﬃ", ffllig: "ﬄ", fjlig: "fj", Lmidot: "Ŀ", lmidot: "ŀ" },
  ...{ percnt: "%", bsol: "\\", AMP: "&", ZeroWidthSpace: "\u200b", NoBreak: "\u2060" },
};
// The names a browser knows without their semicolon, longest first, since it takes the longest that fits.
const BARE = [...LATIN, "amp", "lt", "gt", "quot"].sort((a, b) => b.length - a.length).join("|");
const ANY = new RegExp(`&(?:(#\\d{1,7}|#[xX][0-9a-fA-F]{1,6});?|([A-Za-z][A-Za-z0-9]{1,31});|(${BARE}))`, "g");

function named(name: string): string | null {
  const known = READ.get(name) ?? LETTERS[name];
  if (known !== undefined) return known;
  const marked = MARKED.exec(name);
  if (marked) return (marked[1]! + MARKS[marked[2]!]!).normalize("NFC");
  return /^[A-Za-z](?:fr|opf|scr)$/.test(name) ? name[0]! : null;
}

/** A text as a browser may show it, for a passage to be looked for in. A name known to none is a sign. */
export const asShown = (s: string): string =>
  s.includes("&")
    ? s.replace(ANY, (_, number?: string, name?: string, bare?: string) => {
        if (number !== undefined) return numbered(number) ?? " ";
        const whole = named(name ?? bare!);
        if (whole !== null) return whole;
        const longest = new RegExp(`^(?:${BARE})`).exec(name!)?.[0];
        return longest === undefined ? " " : `${READ.get(longest)}${name!.slice(longest.length)};`;
      })
    : s;
