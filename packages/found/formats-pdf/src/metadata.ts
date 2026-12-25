// What the document says of itself: `/Info`'s title, author and dates, each decoded exactly as a PDF text string
// (UTF-16BE after its mark, otherwise PDFDocEncoding), stated as none when it cannot be, and never invented from a file
// name or a heading. The title read alone goes through the cross-reference chain to the three objects it needs and no
// page.

import type { PdfMetadata } from "../contract.ts";
import { getBound, INFO_STRING_MAX } from "./bounds.ts";
import type { PdfDoc } from "./document.ts";
import { pdfVersion } from "./document.ts";
import { decodeStrict } from "./platform.ts";
import { isRef, isStr, isStream } from "./values.ts";
import { XrefReader } from "./xref.ts";

// PDFDocEncoding's code points that are not Latin-1 (ISO 32000-1 Annex D.2); 0x7F, 0x9F and 0xAD are undefined.
const PDFDOC_HIGH: Readonly<Record<number, number>> = {
  0x18: 0x02d8,
  0x19: 0x02c7,
  0x1a: 0x02c6,
  0x1b: 0x02d9,
  0x1c: 0x02dd,
  0x1d: 0x02db,
  0x1e: 0x02da,
  0x1f: 0x02dc,
  0x80: 0x2022,
  0x81: 0x2020,
  0x82: 0x2021,
  0x83: 0x2026,
  0x84: 0x2014,
  0x85: 0x2013,
  0x86: 0x0192,
  0x87: 0x2044,
  0x88: 0x2039,
  0x89: 0x203a,
  0x8a: 0x2212,
  0x8b: 0x2030,
  0x8c: 0x201e,
  0x8d: 0x201c,
  0x8e: 0x201d,
  0x8f: 0x2018,
  0x90: 0x2019,
  0x91: 0x201a,
  0x92: 0x2122,
  0x93: 0xfb01,
  0x94: 0xfb02,
  0x95: 0x0141,
  0x96: 0x0152,
  0x97: 0x0160,
  0x98: 0x0178,
  0x99: 0x017d,
  0x9a: 0x0131,
  0x9b: 0x0142,
  0x9c: 0x0153,
  0x9d: 0x0161,
  0x9e: 0x017e,
  0xa0: 0x20ac,
};

/** A PDF text string's characters, or null when they cannot be read exactly: an odd-length or unpaired-surrogate
 *  UTF-16BE string, a language-tag escape left open, a byte PDFDocEncoding leaves undefined, or a string past the
 *  ceiling, which is not read. */
export function decodePdfTextStrict(raw: Uint8Array): string | null {
  if (raw.length > INFO_STRING_MAX) return null;
  if (raw[0] === 0xfe && raw[1] === 0xff) {
    if (raw.length % 2) return null;
    const units: number[] = [];
    for (let i = 2; i < raw.length; i += 2) units.push((raw[i]! << 8) | raw[i + 1]!);
    let out = "";
    for (let i = 0; i < units.length; i++) {
      const u = units[i]!;
      if (u === 0x1b) {
        const close = units.indexOf(0x1b, i + 1);
        if (close === -1) return null;
        i = close;
      } else if (u >= 0xd800 && u <= 0xdbff) {
        const lo = units[i + 1];
        if (lo === undefined || !(lo >= 0xdc00 && lo <= 0xdfff)) return null;
        out += String.fromCharCode(u, lo);
        i++;
      } else if (u >= 0xdc00 && u <= 0xdfff) return null;
      else out += String.fromCharCode(u);
    }
    return out;
  }
  let out = "";
  for (const b of raw) {
    if (b === 0x09 || b === 0x0a || b === 0x0d || (b >= 0x20 && b < 0x7f) || (b >= 0xa1 && b <= 0xff && b !== 0xad))
      out += String.fromCharCode(b);
    else {
      const hi = PDFDOC_HIGH[b];
      if (hi === undefined) return null;
      out += String.fromCharCode(hi);
    }
  }
  return out;
}

/** What `/Info` says besides the title, by the names the contract gives it. */
const PROPERTIES = { author: "Author", created: "CreationDate", modified: "ModDate" } as const;

/** An opened document's metadata: null when no `/Info` can be read or the file is encrypted; a title or a property that
 *  is there and cannot be given is noted. */
export function readMetadata(doc: PdfDoc): PdfMetadata {
  try {
    if (doc.isEncrypted()) return null;
    const info = doc.infoDict();
    if (!info) return null;
    const said: { -readonly [K in "title" | keyof typeof PROPERTIES]?: string } = {};
    const t = doc.resolve(info.Title);
    if (isStr(t)) {
      const text = decodePdfTextStrict(t.raw);
      if (text === null) doc.note("title-undecodable", false);
      else if (text.trim().length) said.title = text;
    }
    for (const property of ["author", "created", "modified"] as const) {
      const value = info[PROPERTIES[property]];
      const v = doc.resolve(value);
      const text = isStr(v) ? decodePdfTextStrict(v.raw) : doc.unread(value) ? null : "";
      if (text === null) doc.note(`property-undecodable:${property}`, false);
      else if (text.trim().length) said[property] = text;
    }
    return { ...said, source: "/Info" };
  } catch {
    return null;
  }
}

const XML_ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

// XML text with its references decoded, or null when one names no character.
function xmlText(raw: string): string | null {
  let bad = false;
  const out = raw.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[A-Za-z]+);/g, (_all, ref: string) => {
    if (ref[0] !== "#") {
      const e = XML_ENTITIES[ref];
      if (e === undefined) bad = true;
      return e ?? "";
    }
    const cp = ref[1] === "x" ? Number.parseInt(ref.slice(2), 16) : Number.parseInt(ref.slice(1), 10);
    if (!(cp >= 0x20 || cp === 0x09 || cp === 0x0a || cp === 0x0d) || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) {
      bad = true;
      return "";
    }
    return String.fromCodePoint(cp);
  });
  return bad ? null : out;
}

// The `dc:title` an XMP packet states: its `x-default` alternative, else its first.
function xmpTitle(packet: Uint8Array): string | null {
  let text: string;
  try {
    const label =
      packet[0] === 0xfe && packet[1] === 0xff
        ? "utf-16be"
        : packet[0] === 0xff && packet[1] === 0xfe
          ? "utf-16le"
          : "utf-8";
    text = decodeStrict(packet, label);
  } catch {
    return null;
  }
  const ns = /xmlns:([A-Za-z_][\w.-]*)\s*=\s*["']http:\/\/purl\.org\/dc\/elements\/1\.1\/["']/.exec(text);
  const p = ns ? ns[1]! : "dc";
  const block = new RegExp(`<${p}:title(?:\\s[^>]*)?>([\\s\\S]*?)</${p}:title\\s*>`).exec(text);
  if (!block) return null;
  let first: string | null = null;
  for (const li of block[1]!.matchAll(/<[\w.-]+:li\b([^>]*)>([\s\S]*?)<\/[\w.-]+:li\s*>/g)) {
    const attrs = li[1]!;
    if (attrs.trim().endsWith("/")) continue;
    const inner = li[2]!.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_m, c: string) =>
      c.replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    );
    if (/</.test(inner)) continue;
    const t = xmlText(inner);
    if (t === null || !t.trim().length) continue;
    if (/xml:lang\s*=\s*["']x-default["']/.test(attrs)) return t;
    if (first === null) first = t;
  }
  return first;
}

/** The title read through the chain alone: `/Info /Title` (the newest trailer's, an earlier when it dangles), else the
 *  catalog's own XMP `dc:title`. Objects in an object stream are reached only through a stream index. */
export function pdfTitle(bytes: unknown): string | null {
  try {
    if (!(bytes instanceof Uint8Array) || pdfVersion(bytes) === null) return null;
    const f = new XrefReader(bytes);
    if (f.trailerValue("Encrypt") !== undefined) return null;
    for (const sec of f.sections()) {
      const ref = sec.trailer.Info;
      const info = isRef(ref) ? f.dict(ref) : null;
      if (!info) continue;
      const t = f.deref(info.Title);
      if (isStr(t)) {
        const text = decodePdfTextStrict(t.raw);
        if (text !== null && text.trim().length) return text;
      }
      break;
    }
    const root = f.dict(f.trailerValue("Root"));
    const meta = root ? f.deref(root.Metadata) : null;
    if (!isStream(meta)) return null;
    // A packet past its ceiling is not read at all: a title from its first part would be read from a cut packet.
    const got = f.streamData(meta, getBound("xmp"));
    const title = got?.full ? xmpTitle(got.data) : null;
    return title !== null && title.length <= INFO_STRING_MAX ? title : null;
  } catch {
    return null;
  }
}
