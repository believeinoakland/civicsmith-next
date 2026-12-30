// The pictures of an office package: those that go black (`office-drawings.ts` says which), the details of the rest
// looked through, and a picture's own name.

import { sha256Hasher } from "@civicsmith/found-formats-container";
import { coverAreas } from "@civicsmith/found-images";
import { pictureTells } from "./details.ts";
import { PICTURE_OR_DRAWING } from "./office-drawings.ts";
import { decoded, isLeftOut, ownWords, PICTURE, targetOf } from "./office-parts.ts";
import type { OfficeFormat, Parts } from "./package.ts";
import { latin1 } from "./platform.ts";
import { unproven } from "./refusal.ts";
import type { LeftOuts, Passages } from "./words.ts";
import { escapeXml, expand, type Markup, valueOf } from "./xml.ts";

const isDrawing = (parts: Parts, name: string): boolean => parts.isMarkup(name) && /\.svg$/i.test(name);

const hashOf = (parts: Parts, name: string): Promise<string> =>
  parts.withBytes(name, async (bytes) => {
    const hasher = sha256Hasher();
    await hasher.update(bytes);
    return hasher.finish();
  });

/** The hashes of the parts of these names, as they now are. */
export async function hashesOf(parts: Parts, names: ReadonlySet<string>): Promise<ReadonlySet<string>> {
  const out = new Set<string>();
  for (const name of names) if (parts.has(name)) out.add(await hashOf(parts, name));
  return out;
}

/** The hash of each picture as the file has it, by its name. */
export async function pictureHashes(parts: Parts): Promise<ReadonlyMap<string, string>> {
  const out = new Map<string, string>();
  for (const name of parts.names())
    if (!parts.isMarkup(name) || isDrawing(parts, name)) out.set(name, await hashOf(parts, name));
  return out;
}

/** Makes these pictures black, but for those a copy never carries. */
export async function blackPictures(
  format: OfficeFormat,
  parts: Parts,
  names: ReadonlySet<string>,
  marked: ReadonlyMap<string, number>,
): Promise<void> {
  for (const name of names) {
    if (isLeftOut(format, name)) continue;
    if (parts.isMarkup(name)) {
      await parts.read(name, (m) => parts.write(name, m, blackDrawing(m)));
      continue;
    }
    const black = await parts.withBytes(name, (bytes) => coverAreas(bytes, [[0, 0, 65_536, 65_536]]));
    if (!black.ok) throw unproven("picture_unread", marked.get(name) ?? [...marked.values()][0] ?? null);
    await parts.put(name, black.bytes);
  }
}

// An SVG of the same size, black all over.
function blackDrawing(m: Markup): string {
  const root = m.elements.at(0)!;
  const stated = (name: string): string | null => valueOf(m, root, name);
  const kept = ["width", "height", "viewBox"].flatMap((k) => {
    const v = stated(k);
    return v !== null && /^[\d\s.,%a-z+-]*$/i.test(v) ? [` ${k}="${escapeXml(v)}"`] : [];
  });
  const box = (stated("viewBox") ?? "")
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const [x, y, w, h] = box.length === 4 && box.every(Number.isFinite) ? box : [0, 0, "100%", "100%"];
  return `<svg xmlns="http://www.w3.org/2000/svg"${kept.join("")}><rect x="${x}" y="${y}" width="${w}" height="${h}"/></svg>`;
}

/** Takes its own details out of every picture whose details repeat a removed passage, or may. */
export async function stripPictures(parts: Parts, passages: Passages, leftOut: LeftOuts): Promise<void> {
  for (const name of parts.names()) {
    if (parts.isMarkup(name) || !PICTURE.test(name)) continue;
    const told = await parts.withBytes(name, (bytes) => pictureTells(bytes, passages));
    if (told === "tells") throw unproven("still_hidden");
    if (told === "nothing") continue;
    await parts.put(name, told);
    leftOut.add("file_details");
  }
}

/** Refuses a package in a picture of which a removed passage can still be found. */
export async function provePictures(parts: Parts, passages: Passages): Promise<void> {
  for (const name of parts.names()) {
    if (parts.isMarkup(name) || !PICTURE.test(name)) continue;
    await parts.withBytes(name, (bytes) => {
      if (pictureTells(bytes, passages) !== "nothing") throw unproven("still_hidden");
      // A picture drawn by commands holds its words as text, in one byte a letter or two.
      if (!/\.(?:emf|wmf)$/i.test(name)) return;
      const s = latin1(bytes);
      if (passages.inHidden(s) || passages.inHidden(s.replaceAll("\0", ""))) throw unproven("still_hidden");
    });
  }
}

/** Gives a picture whose file is named by a removed passage a name of its own, there and wherever it is named. */
export async function renameParts(
  parts: Parts,
  black: Set<string>,
  passages: Passages,
  leftOut: LeftOuts,
): Promise<void> {
  const to = new Map<string, string>();
  for (const name of parts.names()) {
    if (!PICTURE_OR_DRAWING.test(name) || !passages.inHidden(ownWords(name), false)) continue;
    let made = "";
    for (let n = to.size + 1; made === "" || parts.has(made); n++)
      made = name.replace(/[^/]*(\.[^./]*)$/, (_, kind: string) => `picture${n}${kind}`);
    to.set(name, made);
  }
  if (!to.size) return;
  leftOut.add("hidden_words");
  for (const name of parts.names())
    await parts.read(name, async (m) => {
      const e = parts.edits();
      const source = name.replace(/(^|\/)_rels\/([^/]*)\.rels$/, "$1$2");
      for (const x of m.elements)
        for (const a of x.attrs) {
          const says = expand(m.source.slice(a.from, a.to));
          const rel = a.name === "Target" && valueOf(m, x, "TargetMode") !== "External";
          const named = rel || a.name === "xlink:href" ? targetOf(source, says) : says.replace(/^\//, "");
          if (!rel && a.name !== "xlink:href" && !/^(?:PartName|(?:manifest:)?full-path)$/.test(a.name)) continue;
          const made = to.get(named) ?? to.get(decoded(named));
          if (!made) continue;
          // An OpenDocument file names a picture from the place of the part that shows it.
          const base = a.name === "xlink:href" ? source.replace(/[^/]*$/, "") : "";
          const from = made.startsWith(base) ? made.slice(base.length) : made;
          e.put(a.from, a.to, escapeXml(rel || a.name === "PartName" ? `/${made}` : from));
        }
      if (e.any) await parts.write(name, m, e);
    });
  parts.rename(to);
  for (const [name, made] of to) if (black.delete(name)) black.add(made);
}
