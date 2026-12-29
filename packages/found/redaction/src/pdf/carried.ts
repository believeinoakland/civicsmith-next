// What a PDF leaves to its reader to know: how wide the letters of the fonts every reader carries are, which a file need
// not state, and which letter each glyph's name means.

/** The widths of codes 32 to 255 of Windows' Latin encoding in each font every reader carries, in thousandths of an em. */
const WIDTHS: Readonly<Record<string, string>> = {
  Helvetica:
    "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 " +
    "278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 " +
    "611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 " +
    "556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584 350 556 350 222 556 333 1000 556 556 " +
    "333 1000 667 333 1000 350 611 350 350 222 222 333 333 350 556 1000 333 1000 500 333 944 350 500 667 278 " +
    "333 556 556 556 556 260 556 333 737 370 556 584 333 737 333 400 584 333 333 333 556 537 278 333 333 365 " +
    "556 834 834 834 611 667 667 667 667 667 667 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 " +
    "778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 500 556 556 556 556 278 278 278 " +
    "278 556 556 556 556 556 556 556 584 611 556 556 556 556 500 556 500",
  "Helvetica-Bold":
    "278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 " +
    "333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 " +
    "611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 " +
    "611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584 350 556 350 278 556 500 1000 556 556 " +
    "333 1000 667 333 1000 350 611 350 350 278 278 500 500 350 556 1000 333 1000 556 333 944 350 500 667 278 " +
    "333 556 556 556 556 280 556 333 737 370 556 584 333 737 333 400 584 333 333 333 611 556 278 333 333 365 " +
    "556 834 834 834 611 722 722 722 722 722 722 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 " +
    "778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 556 556 556 556 556 278 278 278 " +
    "278 611 611 611 611 611 611 611 584 611 611 611 611 611 556 611 556",
  "Times-Roman":
    "250 333 408 500 500 833 778 180 333 333 500 564 250 333 250 278 500 500 500 500 500 500 500 500 500 500 " +
    "278 278 564 564 564 444 921 722 667 667 722 611 556 722 722 333 389 722 611 889 722 722 556 722 667 556 " +
    "611 722 722 944 722 722 611 333 278 333 469 500 333 444 500 444 500 444 333 500 500 278 278 500 278 778 " +
    "500 500 500 500 333 389 278 500 500 722 500 500 444 480 200 480 541 350 500 350 333 500 444 1000 500 500 " +
    "333 1000 556 333 889 350 611 350 350 333 333 444 444 350 500 1000 333 980 389 333 722 350 444 722 250 " +
    "333 500 500 500 500 200 500 333 760 276 500 564 333 760 333 400 564 300 300 333 500 453 250 333 300 310 " +
    "500 750 750 750 444 722 722 722 722 722 722 889 667 611 611 611 611 333 333 333 333 722 722 722 722 722 " +
    "722 722 564 722 722 722 722 722 722 556 500 444 444 444 444 444 444 667 444 444 444 444 444 278 278 278 " +
    "278 500 500 500 500 500 500 500 564 500 500 500 500 500 500 500 500",
  "Times-Bold":
    "250 333 555 500 500 1000 833 278 333 333 500 570 250 333 250 278 500 500 500 500 500 500 500 500 500 500 " +
    "333 333 570 570 570 500 930 722 667 722 722 667 611 778 778 389 500 778 667 944 722 778 611 778 722 556 " +
    "667 722 722 1000 722 722 667 333 278 333 581 500 333 500 556 444 556 444 333 500 556 278 333 556 278 833 " +
    "556 500 556 556 444 389 333 556 500 722 500 500 444 394 220 394 520 350 500 350 333 500 500 1000 500 500 " +
    "333 1000 556 333 1000 350 667 350 350 333 333 500 500 350 500 1000 333 1000 389 333 722 350 444 722 250 " +
    "333 500 500 500 500 220 500 333 747 300 500 570 333 747 333 400 570 300 300 333 556 540 250 333 300 330 " +
    "500 750 750 750 500 722 722 722 722 722 722 1000 722 667 667 667 667 389 389 389 389 722 722 778 778 778 " +
    "778 778 570 778 722 722 722 722 722 611 556 500 500 500 500 500 500 722 444 444 444 444 444 278 278 278 " +
    "278 500 556 500 500 500 500 500 570 500 556 556 556 556 500 556 500",
  "Times-Italic":
    "250 333 420 500 500 833 778 214 333 333 500 675 250 333 250 278 500 500 500 500 500 500 500 500 500 500 " +
    "333 333 675 675 675 500 920 611 611 667 722 611 611 722 722 333 444 667 556 833 667 722 611 722 611 500 " +
    "556 722 611 833 611 556 556 389 278 389 422 500 333 500 500 444 500 444 278 500 500 278 278 444 278 722 " +
    "500 500 500 500 389 389 278 500 444 667 444 444 389 400 275 400 541 350 500 350 333 500 556 889 500 500 " +
    "333 1000 500 333 944 350 556 350 350 333 333 556 556 350 500 889 333 980 389 333 667 350 389 556 250 389 " +
    "500 500 500 500 275 500 333 760 276 500 675 333 760 333 400 675 300 300 333 500 523 250 333 300 310 500 " +
    "750 750 750 500 611 611 611 611 611 611 889 667 611 611 611 611 333 333 333 333 722 667 722 722 722 722 " +
    "722 675 722 722 722 722 722 556 611 500 500 500 500 500 500 500 667 444 444 444 444 444 278 278 278 278 " +
    "500 500 500 500 500 500 500 675 500 500 500 500 500 444 500 444",
  "Times-BoldItalic":
    "250 389 555 500 500 833 778 278 333 333 500 570 250 333 250 278 500 500 500 500 500 500 500 500 500 500 " +
    "333 333 570 570 570 500 832 667 667 667 722 667 667 722 778 389 500 667 611 889 722 722 611 722 667 556 " +
    "611 722 667 889 667 611 611 333 278 333 570 500 333 500 500 444 500 444 333 500 556 278 278 500 278 778 " +
    "556 500 500 500 389 389 278 556 444 667 500 444 389 348 220 348 570 350 500 350 333 500 500 1000 500 500 " +
    "333 1000 556 333 944 350 611 350 350 333 333 500 500 350 500 1000 333 1000 389 333 722 350 389 611 250 " +
    "389 500 500 500 500 220 500 333 747 266 500 606 333 747 333 400 570 300 300 333 576 500 250 333 300 300 " +
    "500 750 750 750 500 667 667 667 667 667 667 944 667 667 667 667 667 389 389 389 389 722 722 722 722 722 " +
    "722 722 570 722 722 722 722 722 611 611 500 500 500 500 500 500 500 722 444 444 444 444 444 278 278 278 " +
    "278 500 556 500 500 500 500 500 570 500 556 556 556 556 444 500 444",
};

const NAMES =
  "ff:fb00 fi:fb01 fl:fb02 ffi:fb03 ffl:fb04 nbspace:a0 sfthyphen:ad onesuperior:b9 twosuperior:b2 " +
  "threesuperior:b3 dotlessj:237 AE:c6 Aacute:c1 Acircumflex:c2 Adieresis:c4 Agrave:c0 Aring:c5 Atilde:c3 Ccedilla:c7 Eacute:c9 " +
  "Ecircumflex:ca Edieresis:cb Egrave:c8 Eth:d0 Euro:20ac Iacute:cd Icircumflex:ce Idieresis:cf Igrave:cc " +
  "Lslash:141 Ntilde:d1 OE:152 Oacute:d3 Ocircumflex:d4 Odieresis:d6 Ograve:d2 Oslash:d8 Otilde:d5 " +
  "Scaron:160 Thorn:de Uacute:da Ucircumflex:db Udieresis:dc Ugrave:d9 Yacute:dd Ydieresis:178 Zcaron:17d " +
  "aacute:e1 acircumflex:e2 acute:b4 adieresis:e4 ae:e6 agrave:e0 ampersand:26 aring:e5 asciicircum:5e " +
  "asciitilde:7e asterisk:2a at:40 atilde:e3 backslash:5c bar:7c braceleft:7b braceright:7d bracketleft:5b " +
  "bracketright:5d breve:2d8 brokenbar:a6 bullet:2022 caron:2c7 ccedilla:e7 cedilla:b8 cent:a2 " +
  "circumflex:2c6 colon:3a comma:2c copyright:a9 currency:a4 dagger:2020 daggerdbl:2021 degree:b0 " +
  "dieresis:a8 divide:f7 dollar:24 dotaccent:2d9 dotlessi:131 eacute:e9 ecircumflex:ea edieresis:eb " +
  "egrave:e8 eight:38 ellipsis:2026 emdash:2014 endash:2013 equal:3d eth:f0 exclam:21 exclamdown:a1 five:35 " +
  "florin:192 four:34 fraction:2044 germandbls:df grave:60 greater:3e guillemotleft:ab guillemotright:bb " +
  "guilsinglleft:2039 guilsinglright:203a hungarumlaut:2dd hyphen:2d iacute:ed icircumflex:ee idieresis:ef " +
  "igrave:ec less:3c logicalnot:ac lslash:142 macron:af minus:2212 mu:b5 multiply:d7 nine:39 ntilde:f1 " +
  "numbersign:23 oacute:f3 ocircumflex:f4 odieresis:f6 oe:153 ogonek:2db ograve:f2 one:31 onehalf:bd " +
  "onequarter:bc ordfeminine:aa ordmasculine:ba oslash:f8 otilde:f5 paragraph:b6 parenleft:28 parenright:29 " +
  "percent:25 period:2e periodcentered:b7 perthousand:2030 plus:2b plusminus:b1 question:3f questiondown:bf " +
  "quotedbl:22 quotedblbase:201e quotedblleft:201c quotedblright:201d quoteleft:2018 quoteright:2019 " +
  "quotesinglbase:201a quotesingle:27 registered:ae ring:2da scaron:161 section:a7 semicolon:3b seven:37 " +
  "six:36 slash:2f space:20 sterling:a3 thorn:fe three:33 threequarters:be tilde:2dc trademark:2122 two:32 " +
  "uacute:fa ucircumflex:fb udieresis:fc ugrave:f9 underscore:5f yacute:fd ydieresis:ff yen:a5 zcaron:17e " +
  "zero:30";

const byName = new Map(
  NAMES.split(" ").map((n): [string, string] => {
    const [name, code] = n.split(":") as [string, string];
    return [name, String.fromCodePoint(Number.parseInt(code, 16))];
  }),
);
const byLetter = new Map([...byName].map(([name, letter]) => [letter, name]));
/** The letters written as one that a map may spell out, each with the one it is. */
const JOINED = new Map([..."\ufb00\ufb01\ufb02\ufb03\ufb04"].map((one) => [one.normalize("NFKC"), one]));

/** The one letter that shows these: themselves, or the joined form of several; null where there is none. */
export const oneOf = (letters: string): string | null =>
  [...letters].length === 1 ? letters : (JOINED.get(letters) ?? null);

/** The letter a glyph's name means, or null where the name tells none. */
export function letterOf(name: string): string | null {
  if (/^[A-Za-z]$/.test(name)) return name;
  const plain = name.split(".")[0]!;
  const known = byName.get(plain);
  if (known) return known;
  if (/^[A-Za-z]$/.test(plain)) return plain;
  const m = /^uni([0-9A-F]{4})$|^u([0-9A-F]{4,6})$/.exec(plain);
  const code = m ? Number.parseInt(m[1] ?? m[2]!, 16) : 0;
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : null;
}

/** The name of the glyph that shows a letter, or null where it has no plain one. */
export const nameOfLetter = (letter: string): string | null =>
  /^[A-Za-z]$/.test(letter) ? letter : (byLetter.get(oneOf(letter) ?? "") ?? null);

/** The font every reader carries that `base` names, by the names files give it; null for any other. */
export function carriedFont(base: string): string | null {
  const name = base
    .replace(/^[A-Z]{6}\+/, "")
    .replace(/[\s,-]/g, "")
    .toLowerCase();
  const bold = name.includes("bold");
  const italic = /italic|oblique/.test(name);
  const family = name.replace(/bold|italic|oblique|roman|regular|newps|new|ps|mt/g, "");
  if (family === "helvetica" || family === "arial") return bold ? "Helvetica-Bold" : "Helvetica";
  if (family === "times") return `Times-${bold ? (italic ? "BoldItalic" : "Bold") : italic ? "Italic" : "Roman"}`;
  return family === "courier" ? "Courier" : null;
}

/** How wide a letter of a carried font is, in thousandths of an em; null where it is not known. `code` is its place in
 *  Windows' Latin encoding. */
export function carriedWidth(font: string, code: number): number | null {
  if (font === "Courier") return 600;
  const w = WIDTHS[font]?.split(" ")[code - 32];
  return w === undefined ? null : Number(w);
}
