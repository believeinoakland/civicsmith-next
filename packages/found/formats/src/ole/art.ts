// The drawings of a legacy office file (OfficeArt): the shapes with the words they draw, and the pictures, each by the
// hash of its bytes. A drawing is records within records, each with its kind and its length.

import { type ImageRef, type ImagesUnread, normalizePartName, sha256Hasher } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal } from "../../contract.ts";
import { decoder, unpacker } from "../platform.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { sourceUnreadable } from "../source.ts";
import { type Ole, type OleEntry, pathOf } from "./index.ts";

const HEADER = 8;
const STORE_ENTRY = 0xf007;
const GROUP = 0xf003;
const SHAPE = 0xf004;
const SHAPE_ID = 0xf00a;
const PROPERTIES: ReadonlySet<number> = new Set([0xf00b, 0xf121, 0xf122]);

const DRAWN_WORDS = 0xc0;
const PICTURE = 0x104;
const DESCRIPTION = 0x381;
/** Flags of a shape: that it is hidden, and that this is stated. */
const FLAGS = 0x3bf;
const HIDDEN = 0x20002;
/** The flag of the shape that stands for the whole of a drawing, whose members are in no group. */
const PATRIARCH = 4;

/** A shape: its number, the words it draws as a picture (a watermark's), what the file says of it for those who cannot
 * see it, whether it shows a picture, whether the file hides it or a group it is in, and the shape that places the
 * outermost of its groups, null for one in none. */
export type Shape = {
  readonly id: number;
  readonly words: string | null;
  readonly description: string | null;
  readonly picture: boolean;
  readonly hidden: boolean;
  readonly group: Shape | null;
};

/** A picture a store names: in the drawings' own bytes, or in the stream kept for them, at an offset. */
export type Stored = { readonly at: number; readonly length: number; readonly delayed: boolean; readonly name: string };

/** What a stretch of drawings holds. */
export type Art = { readonly shapes: readonly Shape[]; readonly stored: readonly Stored[] };

const u16 = (b: Uint8Array, at: number): number => (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);
const u32 = (b: Uint8Array, at: number): number => (u16(b, at) | (u16(b, at + 2) << 16)) >>> 0;
const wide = (b: Uint8Array): string => (decoder("utf-16le")?.decode(b) ?? "").replace(/\0[\s\S]*$/, "");

const isBlip = (type: number): boolean => type >= 0xf018 && type <= 0xf117;

/** Reads the records in `b`, which hold a drawing's or its store's; null where one runs past what holds it. `gap` is
 * the bytes before each record at the top that are none, from the second on. */
export function artOf(b: Uint8Array, gap = 0): Art | null {
  const shapes: Drawn[] = [];
  const stored: Stored[] = [];
  let sound = true;
  // Records within records are kept as the places still to be read, so no depth of them is a depth of calls.
  const open: Holder[] = [];
  for (let at = 0; at + HEADER <= b.length; ) {
    const end = at + HEADER + u32(b, at + 4);
    if (end > b.length) return null;
    open.push({ from: at, to: end, shape: null, group: { leader: null, within: null } });
    at = end + gap;
  }
  open.reverse();
  for (let holder = open.pop(); holder !== undefined; holder = open.pop()) {
    const { to, shape, group } = holder;
    const inside: Holder[] = [];
    for (let at = holder.from; at + HEADER <= to; ) {
      const head = u16(b, at);
      const type = u16(b, at + 2);
      const from = at + HEADER;
      const end = from + u32(b, at + 4);
      if (end > to) {
        sound = false;
        break;
      }
      at = end;
      if (type === SHAPE) {
        const drawn: Drawn = {
          ...{ id: 0, words: null, description: null, picture: false, hidden: false, patriarch: false },
          group: group.leader ?? group.within,
        };
        group.leader ??= drawn;
        shapes.push(drawn);
        inside.push({ from, to: end, shape: drawn, group });
      } else if (type === STORE_ENTRY) stored.push(...entryAt(b, from, end));
      else if ((head & 0xf) === 0xf)
        inside.push({ from, to: end, shape, group: type === GROUP ? { leader: null, within: group.leader } : group });
      else if (type === SHAPE_ID && shape !== null) {
        shape.id = u32(b, from);
        shape.patriarch = (u32(b, from + 4) & PATRIARCH) !== 0;
      } else if (PROPERTIES.has(type) && shape !== null) propertiesOf(b.subarray(from, end), head >>> 4, shape);
      else if (isBlip(type)) stored.push({ at: from - HEADER, length: end - from + HEADER, delayed: false, name: "" });
    }
    // One by one, since a file may hold more than a call takes arguments.
    for (const one of inside.reverse()) open.push(one);
  }
  // A group is placed in the text by its first shape, which holds nothing itself and stands before all that is in it.
  for (const shape of shapes) {
    const { group } = shape;
    if (group === null) continue;
    if (group.patriarch) {
      shape.group = null;
      continue;
    }
    shape.hidden ||= group.hidden;
    shape.group = group.group ?? group;
    if (shape.picture) shape.group.picture = true;
  }
  return sound ? { shapes, stored } : null;
}

type Drawn = {
  id: number;
  words: string | null;
  description: string | null;
  picture: boolean;
  hidden: boolean;
  patriarch: boolean;
  group: Drawn | null;
};
type Holder = {
  readonly from: number;
  readonly to: number;
  readonly shape: Drawn | null;
  readonly group: { leader: Drawn | null; readonly within: Drawn | null };
};

/** What stands from `at` to `end` of a stream in records of a drawing: its shapes read, and its pictures by where they
 * are, none of their bytes asked for; null where a record runs past the end. */
export async function artIn(
  read: (offset: number, length: number) => Promise<Uint8Array | null>,
  at: number,
  end: number,
): Promise<Art | null> {
  const shapes: Shape[] = [];
  const stored: Stored[] = [];
  for (let from = at; from + HEADER <= end; ) {
    const head = await read(from, HEADER + ENTRY_BYTES + NAME_BYTES);
    if (head === null || head.length < HEADER) return null;
    const type = u16(head, 2);
    const next = from + HEADER + u32(head, 4);
    if (next > end) return null;
    if (type === STORE_ENTRY)
      for (const one of entryAt(head, HEADER, next - from))
        stored.push(one.delayed ? one : { ...one, at: from + one.at });
    else if (isBlip(type)) stored.push({ at: from, length: next - from, delayed: false, name: "" });
    else if (next - from <= readBounds.office.structural_part_bytes.standard) {
      const bytes = await read(from, next - from);
      const art = bytes === null ? null : artOf(bytes);
      if (art === null) return null;
      for (const one of art.shapes) shapes.push(one);
      for (const one of art.stored) stored.push(one.delayed ? one : { ...one, at: from + one.at });
    } else return null;
    from = next;
  }
  return { shapes, stored };
}

const NOWHERE = 0xffffffff;
const ENTRY_BYTES = 36;
/** The most bytes of a picture's name, whose length is one byte. */
const NAME_BYTES = 255;

/** A store's entry: the picture after it, or where in the other stream it is; none for a place left free. */
function entryAt(b: Uint8Array, from: number, end: number): Stored[] {
  if (from + ENTRY_BYTES > end) return [];
  const named = b[from + 33] ?? 0;
  const at = from + ENTRY_BYTES + named;
  const name = wide(b.subarray(from + ENTRY_BYTES, Math.min(at, end)));
  if (at + HEADER <= end) return [{ at, length: end - at, delayed: false, name }];
  const [length, uses, offset] = [u32(b, from + 20), u32(b, from + 24), u32(b, from + 28)];
  return length === 0 || uses === 0 || offset === NOWHERE ? [] : [{ at: offset, length, delayed: true, name }];
}

function propertiesOf(b: Uint8Array, count: number, shape: Drawn): void {
  let long = 6 * count;
  for (let i = 0; i < count && 6 * i + 6 <= b.length; i++) {
    const id = u16(b, 6 * i);
    const value = u32(b, 6 * i + 2);
    const number = id & 0x3fff;
    if (number === PICTURE && value !== 0) shape.picture = true;
    if (number === FLAGS && (value & HIDDEN) === HIDDEN) shape.hidden = true;
    // A long value stands after all the properties, in their order.
    if ((id & 0x8000) === 0) continue;
    const words = long + value <= b.length ? wide(b.subarray(long, long + value)) || null : null;
    if (number === DRAWN_WORDS) shape.words = words;
    else if (number === DESCRIPTION) shape.description = words;
    long += value;
  }
}

// ---- pictures ----

type Kind = { readonly mime: string; readonly extension: string; readonly packed: boolean };
const kind = (extension: string, packed = false): Kind => ({
  mime: IMAGE_TYPES[extension] ?? `image/x-${extension}`,
  extension,
  packed,
});
const KINDS: ReadonlyMap<number, Kind> = new Map([
  [0xf01a, kind("emf", true)],
  [0xf01b, kind("wmf", true)],
  [0xf01c, kind("pict", true)],
  [0xf01d, kind("jpeg")],
  [0xf01e, kind("png")],
  [0xf01f, kind("bmp")],
  [0xf029, kind("tiff")],
  [0xf02a, kind("jpeg")],
]);

/** A picture to be hashed: the stream it is in, where its bytes are there, and what they are. */
export type Picture = {
  readonly stream: OleEntry;
  readonly at: number;
  readonly length: number;
  readonly kind: Kind;
  /** The size it unpacks to, null for one kept as it is. */
  readonly unpacked: number | null;
  readonly name: string;
};

/** A drawing program's own picture, written without a record of its own. */
export const bareMetafile: Kind = kind("wmf");

/** The picture whose record stands at an offset of a stream; null where none does. */
export async function pictureAt(
  ole: Ole,
  stream: OleEntry,
  { at, name }: Pick<Stored, "at" | "name">,
): Promise<Picture | DocumentRefusal | null> {
  const head = await ole.read(stream, at, 80);
  if (!(head instanceof Uint8Array)) return head.code === "source-unreadable" ? sourceUnreadable : null;
  const known = KINDS.get(u16(head, 2));
  const length = u32(head, 4);
  if (known === undefined || head.length < HEADER || at + HEADER + length > stream.size) return null;
  // One or two marks of 16 bytes stand first, as the record's own number says.
  const marks = 16 * (1 + ((u16(head, 0) >>> 4) & 1));
  const before = marks + (known.packed ? 34 : 1);
  if (length < before) return null;
  const packed = known.packed && head[HEADER + marks + 32] === 0;
  const stated = packed ? Math.min(length - before, u32(head, HEADER + marks + 28)) : length - before;
  return {
    stream,
    at: at + HEADER + before,
    length: stated,
    kind: known,
    unpacked: packed ? u32(head, HEADER + marks) : null,
    name,
  };
}

const PIECE = 256 * 1024;

/** Every picture by its hash, in order, or none and why: a list that lacks one would have a picture that is there
 * refused as absent. */
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
export async function picturesOf(
  ole: Ole,
  pictures: readonly Picture[],
  breathe: () => Promise<void>,
): Promise<
  | { readonly ok: true; readonly images: readonly ImageRef[] | null; readonly why: ImagesUnread | null }
  | DocumentRefusal
> {
  const { standard } = readBounds.office.text_bytes;
  const size = pictures.reduce((n, p) => n + (p.unpacked ?? p.length), 0);
  if (size > standard) return { ok: true, images: null, why: { code: "media-over-size-bound", size, bound: standard } };
  const images: ImageRef[] = [];
  for (const [n, { stream, at, length, kind, unpacked, name }] of pictures.entries()) {
    const hasher = sha256Hasher();
    let lost = false;
    async function* bytes(): AsyncGenerator<Uint8Array> {
      for (let done = 0; done < length; done += PIECE) {
        const read = await ole.read(stream, at + done, Math.min(PIECE, length - done));
        if (!(read instanceof Uint8Array)) {
          lost = read.code === "source-unreadable";
          return;
        }
        yield read;
        await breathe();
      }
    }
    let whole = 0;
    let sound = true;
    const take = async (chunk: Uint8Array): Promise<void> => {
      whole += chunk.length;
      // One that unpacks to more than it states is refused before more of it is.
      if (whole > (unpacked ?? length)) throw new RangeError("over");
      await hasher.update(chunk);
    };
    if (unpacked === null) for await (const chunk of bytes()) await take(chunk);
    else {
      const packed = unpacker(take);
      for await (const chunk of bytes()) await packed.bytes(chunk);
      sound = await packed.end();
    }
    if (lost) return sourceUnreadable;
    if (!sound || whole !== (unpacked ?? length)) {
      const cause = sound || whole > (unpacked ?? length) ? "size-mismatch" : "inflate-failed";
      return {
        ok: true,
        images: null,
        why: { code: "media-part-unreadable", name: normalizePartName(pathOf(stream)), cause },
      };
    }
    const part = await hasher.finish();
    images.push({
      kind: "image",
      ref: `image ${part.slice(0, 12)}`,
      part,
      mime: kind.mime,
      name: name || `picture ${n + 1}.${kind.extension}`,
    });
  }
  return { ok: true, images, why: null };
}
