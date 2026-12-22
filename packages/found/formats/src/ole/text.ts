// The code pages text in a legacy office file is written in, by their Windows numbers.

import { type Decoder, decoder } from "../platform.ts";

const LABELS: ReadonlyMap<number, string> = new Map([
  [874, "windows-874"],
  [932, "shift_jis"],
  [936, "gbk"],
  [949, "euc-kr"],
  [950, "big5"],
  [1200, "utf-16le"],
  [1201, "utf-16be"],
  [10000, "macintosh"],
  [10007, "x-mac-cyrillic"],
  [20866, "koi8-r"],
  [21866, "koi8-u"],
  [54936, "gb18030"],
  [65001, "utf-8"],
]);

/** The name of a code page's encoding as the platform's decoder knows it, or null for one it does not. */
export function encodingOfCodePage(codePage: number): string | null {
  if (codePage >= 1250 && codePage <= 1258) return `windows-${codePage}`;
  if (codePage >= 28592 && codePage <= 28606) return `iso-8859-${codePage - 28590}`;
  return LABELS.get(codePage) ?? null;
}

/** A decoder for a code page; windows-1252 for one the platform does not know. */
export function codePageDecoder(codePage: number): Decoder {
  const known = encodingOfCodePage(codePage);
  const made = (known === null ? null : decoder(known)) ?? decoder("windows-1252");
  if (made === null) throw new Error("no decoder for windows-1252");
  return made;
}
