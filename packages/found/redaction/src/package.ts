// An office or OpenDocument package held for editing: every part of it, each XML one with its markup, and the ZIP they
// are written into again.

import {
  type Container,
  decodeText,
  type PartRefusal,
  readContainer,
  readPart,
} from "@civicsmith/found-formats-container";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { utf8 } from "./platform.ts";
import { unproven, unreadable } from "./refusal.ts";
import { type Markup, scan } from "./xml.ts";
import { type Member, writeZip } from "./zip.ts";

/** The office formats copied. */
export type OfficeFormat = "docx" | "xlsx" | "pptx" | "odt" | "ods" | "odp";

/** A part held for editing: its markup where it is XML. */
export interface Part {
  readonly name: string;
  readonly stored: boolean;
  bytes: Uint8Array;
  markup: Markup | null;
}

/** A package's parts by name, in the file's order. */
export type Parts = Map<string, Part>;

const XML_PART = /(?:\.xml|\.rels|\.vml|\.svg|\.rdf)$/i;
const isXml = (name: string): boolean => XML_PART.test(name);

const refusalOf = (r: PartRefusal) =>
  unreadable(
    r.code === "member-encrypted"
      ? "encrypted"
      : r.code === "over-limit" || r.code === "over-inline-bound"
        ? "too_large"
        : "damaged",
  );

/** Every part of the package, each XML one scanned. */
export async function openParts(bytes: Uint8Array): Promise<Parts> {
  const container = readContainer(bytes);
  if (!container.ok) throw unreadable(container.code === "over-limit" ? "too_large" : "damaged");
  if (container.byName.size !== container.count) throw unreadable("damaged");
  const parts: Parts = new Map();
  let held = 0;
  for (const e of (container as Container).entries) {
    if (e.name.endsWith("/")) continue;
    held += e.uncompressedSize;
    // The parts, their markup and the copy are held at once, so what is unpacked is held to a part's own ceiling.
    if (held > boundOf("document", "part_bytes") * 2) throw unreadable("too_large");
    const read = await readPart(bytes, container, e.name);
    if (!read.ok) throw refusalOf(read);
    parts.set(e.name, {
      name: e.name,
      stored: e.method === 0,
      bytes: read.bytes,
      markup: markupOf(e.name, read.bytes),
    });
  }
  return parts;
}

function markupOf(name: string, bytes: Uint8Array): Markup | null {
  if (!isXml(name) || bytes.length === 0) return null;
  const text = decodeText(bytes, { kind: "xml" });
  if (!text.ok || text.replaced > 0) throw unreadable("damaged");
  const m = scan(text.text.replace(/^\ufeff/, ""));
  if (!m) throw unreadable("damaged");
  return m;
}

/** Writes a part's text anew, in UTF-8. */
export function setText(part: Part, text: string): void {
  const s = saysUtf8(text);
  part.bytes = utf8(s);
  part.markup = scan(s);
  if (!part.markup) throw unproven("copy_differs");
}

/** The ZIP of the parts. */
export const zipOf = (parts: Parts): Promise<Uint8Array> =>
  writeZip([...parts.values()].map((p): Member => ({ name: p.name, bytes: p.bytes, stored: p.stored })));

/** A part's text with its declaration saying it is UTF-8, which every part is written in. */
export const saysUtf8 = (text: string): string =>
  text.replace(/^(<\?xml\b[^>]*?\sencoding\s*=\s*)(["'])[^"']*\2/, "$1$2UTF-8$2");
