// Values written as PDF syntax.

import type { PdfDictMap, PdfRef, PdfValue } from "../contract.ts";
import { isDelimiter, toHex } from "./bytes.ts";

function writeName(s: string): string {
  let out = "/";
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    out +=
      c <= 0x20 || c >= 0x7f || c === 0x23 || isDelimiter(c) ? `#${(c & 0xff).toString(16).padStart(2, "0")}` : s[i];
  }
  return out;
}

/** A value written as PDF syntax, each reference as `refOf` writes it, and a string by its raw bytes in hexadecimal so
 *  that no byte changes. */
export function writeValue(v: PdfValue | undefined, refOf: (ref: PdfRef) => string): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number")
    return !Number.isFinite(v) ? "0" : Number.isInteger(v) ? String(v) : String(Number(v.toFixed(6)));
  switch (v.t) {
    case "name":
      return writeName(v.v);
    case "str":
      return `<${toHex(v.raw)}>`;
    case "ref":
      return refOf(v);
    case "arr":
      return `[${v.items.map((x) => writeValue(x, refOf)).join(" ")}]`;
    case "dict":
      return writeDict(v.map, refOf);
  }
}

/** A dictionary written, without the keys in `skip`, and with `extra` before it closes. */
export function writeDict(
  map: PdfDictMap,
  refOf: (ref: PdfRef) => string,
  skip: ReadonlySet<string> | null = null,
  extra = "",
): string {
  let out = "<<";
  for (const k in map) if (!skip?.has(k)) out += ` ${writeName(k)} ${writeValue(map[k], refOf)}`;
  return `${out}${extra} >>`;
}
