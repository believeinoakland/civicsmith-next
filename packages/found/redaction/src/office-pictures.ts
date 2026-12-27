// The pictures of an office package: one made black with every other form of it the file keeps for another program, the
// details of the rest looked through, and a picture's own name.

import { sha256Hasher } from "@civicsmith/found-formats-container";
import { coverAreas } from "@civicsmith/found-images";
import { pictureTells } from "./details.ts";
import { decoded, ownWords, PICTURE, relationships, targetOf } from "./office-parts.ts";
import type { Parts } from "./package.ts";
import { latin1 } from "./platform.ts";
import { unproven } from "./refusal.ts";
import type { LeftOuts, Passages } from "./words.ts";
import { type Element, escapeXml, expand, type Markup, valueOf } from "./xml.ts";

/** A part named in another's markup: by which of its elements. */
interface Use {
  readonly by: number;
  readonly part: string;
}

/** What one weighs in memory, in bytes about. */
const USE_WEIGHT = 100;

// Every part each markup names: by a relationship's number, or in an OpenDocument file by its place.
async function usesIn(parts: Parts): Promise<Map<string, Use[]>> {
  const targets = new Map<string, Map<string, string>>();
  for await (const r of relationships(parts)) {
    if (r.id === null || r.external) continue;
    const own = targets.get(r.source) ?? new Map<string, string>();
    const to = targetOf(r.source, r.target);
    parts.room.take(USE_WEIGHT + 2 * (r.id.length + to.length));
    own.set(r.id, to);
    targets.set(r.source, own);
  }
  const out = new Map<string, Use[]>();
  for (const name of parts.names()) {
    if (name.endsWith(".rels")) continue;
    await parts.read(name, (m) => {
      const own = targets.get(name);
      const uses: Use[] = [];
      for (const by of m.elements)
        for (const a of by.attrs) {
          const isPath = a.name === "xlink:href";
          if (!isPath && !/^[ro]:/.test(a.name)) continue;
          const says = expand(m.source.slice(a.from, a.to));
          const part = isPath ? targetOf(name, says) : own?.get(says);
          const found = part === undefined ? undefined : [part, decoded(part)].find((p) => parts.has(p));
          if (found === undefined) continue;
          parts.room.take(USE_WEIGHT);
          uses.push({ by: by.index, part: found });
        }
      out.set(name, uses);
    });
  }
  return out;
}

/** An element, and which of those in it another stands in. */
type Around = { readonly around: Element; readonly child: Element | null };

// The nearest element of a name that others stand in, or are. They stand in one another as deep as a file makes them,
// so what is found is kept for each gone past.
function nearest(local: string): (e: Element) => Around | null {
  const known = new Map<number, Around | null>();
  return (e) => {
    const passed: number[] = [];
    let found: Around | null = null;
    let child: Element | null = null;
    for (let x: Element | null = e; x; x = x.parent) {
      if (x.local === local) {
        found = { around: x, child };
        break;
      }
      const at = known.get(x.index);
      if (at !== undefined) {
        found = at;
        break;
      }
      passed.push(x.index);
      child = x;
    }
    for (const one of passed) known.set(one, found);
    return found;
  };
}

// The other pictures a program may show in the place of the picture `own`, wherever a part's markup names it: a drawing
// beside the points made of it, and what is given to a program that knows less. `uses` stand in their elements' order,
// so those in an element are one stretch of them.
function* twinsOf(m: Markup, uses: readonly Use[], own: string, index: number): Generator<string> {
  const byOf = (u: Use): Element => m.elements.at(u.by)!;
  const isPicture = (u: Use): boolean => PICTURE_OR_DRAWING.test(u.part);
  // Where among `all`, in their order, those from an element on begin.
  const placeOf = (all: readonly Use[], element: number): number => {
    let [low, high] = [0, all.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (all[middle]!.by < element) low = middle + 1;
      else high = middle;
    }
    return low;
  };
  const byPart = new Map<string, Use[]>();
  const inFrame = new Map<number, Use[]>();
  const frameOf = (e: Element): number => {
    const frame = e.name === "draw:image" ? e.parent : null;
    return frame?.name === "draw:frame" ? frame.index : -1;
  };
  const add = <K>(to: Map<K, Use[]>, key: K, u: Use): void => {
    const those = to.get(key);
    if (those) those.push(u);
    else to.set(key, [u]);
  };
  for (const u of uses) {
    add(byPart, u.part, u);
    const frame = frameOf(byOf(u));
    if (frame >= 0) add(inFrame, frame, u);
  }
  const holds = (e: Element, part: string): boolean => {
    const those = byPart.get(part) ?? [];
    return (those[placeOf(those, e.index)]?.by ?? e.past) < e.past;
  };

  const blipOf = nearest("blip");
  const eitherOf = nearest("AlternateContent");
  const owns = byPart.get(own) ?? [];
  // All in a blip that shows it. They stand in one another too, and one in another is told with it: the outer comes first.
  const blips = new Map<number, Element>();
  for (const use of owns) {
    const blip = blipOf(byOf(use))?.around;
    if (blip) blips.set(blip.index, blip);
  }
  let told = 0;
  for (const blip of [...blips.values()].sort((a, b) => a.index - b.index)) {
    if (blip.index < told) continue;
    told = blip.past;
    for (let i = placeOf(uses, blip.index); i < uses.length && uses[i]!.by < told; i++) yield uses[i]!.part;
  }
  // The frames told, and what stands beside each branch.
  const framesTold = new Set<number>();
  const others = new Map<number, readonly Use[]>();
  for (const use of owns) {
    const element = byOf(use);
    const blip = blipOf(element)?.around ?? null;
    const frame = frameOf(element);
    for (const u of framesTold.has(frame) ? [] : (inFrame.get(frame) ?? [])) yield u.part;
    framesTold.add(frame);

    const either = eitherOf(element);
    const branch = either?.child;
    if (!either || !branch) continue;
    let there = others.get(branch.index);
    if (there === undefined) {
      const beside = [
        ...uses.slice(placeOf(uses, either.around.index), placeOf(uses, branch.index)),
        ...uses.slice(placeOf(uses, branch.past), placeOf(uses, either.around.past)),
      ];
      there = beside.filter((u) => isPicture(u) && !holds(branch, u.part));
      others.set(branch.index, there);
      for (const u of there) yield u.part;
    }
    if (!there.length) continue;
    // Where a group holds several, which of the others stands for this one cannot be told.
    for (let i = placeOf(uses, branch.index); i < uses.length && uses[i]!.by < branch.past; i++) {
      const u = uses[i]!;
      const isBeside =
        (blip !== null && u.by >= blip.index && u.by < blip.past) || (frame >= 0 && frameOf(byOf(u)) === frame);
      if (u !== use && !isBeside && isPicture(u)) throw unproven("picture_unread", index);
    }
  }
}
const PICTURE_OR_DRAWING = /\.(?:png|jpe?g|jfif|gif|emf|wmf|tiff?|bmp|webp|ico|wdp|heic|svg)$/i;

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
  for (const name of names) out.add(await hashOf(parts, name));
  return out;
}

/** Makes the picture of this hash black, and every other form of it; answers the parts that are now black. */
export async function blackPicture(parts: Parts, sha256: string, index: number): Promise<Set<string>> {
  const queue: string[] = [];
  for (const name of parts.names()) {
    if (parts.isMarkup(name) && !isDrawing(parts, name)) continue;
    if ((await hashOf(parts, name)) === sha256) queue.push(name);
  }
  if (!queue.length) throw unproven("picture_unread", index);
  const uses = await usesIn(parts);
  const done = new Set<string>();
  for (let name = queue.pop(); name !== undefined; name = queue.pop()) {
    if (done.has(name)) continue;
    done.add(name);
    const own = name;
    for (const [by, all] of uses)
      if (all.some((u) => u.part === own))
        await parts.read(by, (m) => {
          for (const twin of twinsOf(m, all, own, index)) queue.push(twin);
        });
    if (isDrawing(parts, own)) {
      await parts.read(own, (m) => parts.write(own, m, blackDrawing(m)));
      continue;
    }
    const black = await parts.withBytes(own, (bytes) => coverAreas(bytes, [[0, 0, 65_536, 65_536]]));
    if (!black.ok) throw unproven("picture_unread", index);
    await parts.put(own, black.bytes);
  }
  return done;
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
