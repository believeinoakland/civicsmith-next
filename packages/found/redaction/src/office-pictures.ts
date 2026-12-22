// The pictures of an office package: one made black with every other form of it the file keeps for another program, the
// details of the rest looked through, and a picture's own name.

import { sha256Hasher } from "@civicsmith/found-formats-container";
import { coverAreas } from "@civicsmith/found-images";
import { pictureTells } from "./details.ts";
import { ownWords, PICTURE, relationships, targetOf } from "./office-parts.ts";
import { type Part, type Parts, setText } from "./package.ts";
import { latin1 } from "./platform.ts";
import { unproven } from "./refusal.ts";
import type { LeftOuts, Passages } from "./words.ts";
import { Edits, type Element, escapeXml, expand, type Markup, valueOf } from "./xml.ts";

// A target as the name of a part it may be: written with an address's codes or without.
function decoded(target: string): string {
  try {
    return decodeURIComponent(target);
  } catch {
    return target;
  }
}

/** A part named in another's markup. */
interface Use {
  readonly by: Element;
  readonly part: string;
}

// Every part each markup names: by a relationship's number, or in an OpenDocument file by its place.
function usesIn(parts: Parts): Map<string, Use[]> {
  const targets = new Map<string, Map<string, string>>();
  for (const r of relationships(parts)) {
    if (r.id === null || r.external) continue;
    const own = targets.get(r.source) ?? new Map<string, string>();
    own.set(r.id, targetOf(r.source, r.target));
    targets.set(r.source, own);
  }
  const out = new Map<string, Use[]>();
  for (const [name, { markup: m }] of parts) {
    if (!m || name.endsWith(".rels")) continue;
    const own = targets.get(name);
    const uses: Use[] = [];
    for (const by of m.elements)
      for (const a of by.attrs) {
        const says = expand(m.source.slice(a.from, a.to));
        const part =
          a.name === "xlink:href" ? targetOf(name, says) : /^[ro]:/.test(a.name) ? own?.get(says) : undefined;
        const found = part === undefined ? undefined : [part, decoded(part)].find((p) => parts.has(p));
        if (found !== undefined) uses.push({ by, part: found });
      }
    out.set(name, uses);
  }
  return out;
}

const within = (e: Element, x: Element): boolean => x.from >= e.from && x.to <= e.to;
const above = (e: Element, local: string): Element | null => {
  for (let x: Element | null = e; x; x = x.parent) if (x.local === local) return x;
  return null;
};

// The other pictures a program may show in the place of one: a drawing beside the points made of it, and what is given
// to a program that knows less.
function* twinsOf(uses: readonly Use[], use: Use, index: number): Generator<string> {
  const blip = above(use.by, "blip");
  const frame = use.by.name === "draw:image" ? use.by.parent : null;
  const beside = (u: Use): boolean =>
    (blip !== null && within(blip, u.by)) ||
    (frame?.name === "draw:frame" && u.by.parent === frame && u.by.name === "draw:image");
  for (const u of uses) if (beside(u)) yield u.part;
  const either = above(use.by, "AlternateContent");
  const branch = either?.children.find((c) => within(c, use.by));
  if (!either || !branch) return;
  const pictured = uses.filter((u) => within(either, u.by) && PICTURE_OR_DRAWING.test(u.part));
  const here = new Set(pictured.filter((u) => within(branch, u.by)).map((u) => u.part));
  const there = pictured.filter((u) => !within(branch, u.by) && !here.has(u.part));
  // Where a group holds several, which of the others stands for this one cannot be told.
  if (there.length && pictured.some((u) => within(branch, u.by) && u !== use && !beside(u)))
    throw unproven("picture_unread", index);
  for (const u of there) yield u.part;
}
const PICTURE_OR_DRAWING = /\.(?:png|jpe?g|jfif|gif|emf|wmf|tiff?|bmp|webp|ico|wdp|heic|svg)$/i;

const isDrawing = (p: Part): boolean => p.markup !== null && /\.svg$/i.test(p.name);

async function hashOf(p: Part): Promise<string> {
  const hasher = sha256Hasher();
  await hasher.update(p.bytes);
  return hasher.finish();
}

/** The hashes of the parts of these names, as they now are. */
export async function hashesOf(parts: Parts, names: ReadonlySet<string>): Promise<ReadonlySet<string>> {
  const out = new Set<string>();
  for (const name of names) out.add(await hashOf(parts.get(name)!));
  return out;
}

/** Makes the picture of this hash black, and every other form of it; answers the parts that are now black. */
export async function blackPicture(parts: Parts, sha256: string, index: number): Promise<Set<string>> {
  const queue: string[] = [];
  for (const p of parts.values()) {
    if (p.markup && !isDrawing(p)) continue;
    if ((await hashOf(p)) === sha256) queue.push(p.name);
  }
  if (!queue.length) throw unproven("picture_unread", index);
  const uses = usesIn(parts);
  const done = new Set<string>();
  for (let name = queue.pop(); name !== undefined; name = queue.pop()) {
    if (done.has(name)) continue;
    done.add(name);
    for (const all of uses.values()) for (const u of all) if (u.part === name) queue.push(...twinsOf(all, u, index));
    const part = parts.get(name)!;
    if (isDrawing(part)) {
      setText(part, blackDrawing(part.markup!));
      continue;
    }
    const black = await coverAreas(part.bytes, [[0, 0, 65_536, 65_536]]);
    if (!black.ok) throw unproven("picture_unread", index);
    part.bytes = black.bytes;
  }
  return done;
}

// An SVG of the same size, black all over.
function blackDrawing(m: Markup): string {
  const root = m.elements[0]!;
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
export function stripPictures(parts: Parts, passages: Passages, leftOut: LeftOuts): void {
  for (const p of parts.values()) {
    if (p.markup || !PICTURE.test(p.name)) continue;
    const told = pictureTells(p.bytes, passages);
    if (told === "tells") throw unproven("still_hidden");
    if (told === "nothing") continue;
    p.bytes = told;
    leftOut.add("file_details");
  }
}

/** Refuses a package in a picture of which a removed passage can still be found. */
export function provePictures(parts: Parts, passages: Passages): void {
  for (const p of parts.values()) {
    if (p.markup || !PICTURE.test(p.name)) continue;
    if (pictureTells(p.bytes, passages) !== "nothing") throw unproven("still_hidden");
    // A picture drawn by commands holds its words as text, in one byte a letter or two.
    if (!/\.(?:emf|wmf)$/i.test(p.name)) continue;
    const s = latin1(p.bytes);
    if (passages.inHidden(s) || passages.inHidden(s.replaceAll("\0", ""))) throw unproven("still_hidden");
  }
}

/** Gives a picture whose file is named by a removed passage a name of its own, there and wherever it is named. */
export function renameParts(parts: Parts, black: Set<string>, passages: Passages, leftOut: LeftOuts): void {
  const to = new Map<string, string>();
  for (const { name } of parts.values()) {
    if (!PICTURE_OR_DRAWING.test(name) || !passages.inHidden(ownWords(name), false)) continue;
    let made = "";
    for (let n = to.size + 1; made === "" || parts.has(made); n++)
      made = name.replace(/[^/]*(\.[^./]*)$/, (_, kind: string) => `picture${n}${kind}`);
    to.set(name, made);
  }
  if (!to.size) return;
  leftOut.add("hidden_words");
  for (const p of parts.values()) {
    const m = p.markup;
    if (!m) continue;
    const e = new Edits();
    const source = p.name.replace(/(^|\/)_rels\/([^/]*)\.rels$/, "$1$2");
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
    if (e.any) setText(p, e.apply(m.source));
  }
  const all = [...parts.values()];
  parts.clear();
  for (const p of all) {
    const name = to.get(p.name) ?? p.name;
    parts.set(name, { ...p, name });
    if (name !== p.name && black.delete(p.name)) black.add(name);
  }
}
