import type { Container, ImageRef, ImagesUnread, ImageTypes, ReadParts, Sha256Hex, Source } from "../contract.ts";
import { sizeGuard } from "./guard.ts";
import { decoder, sha256Digest } from "./platform.ts";
import { keyOf, listEntries, normalizePartName, readPart } from "./zip.ts";

const hexDigits = Uint8Array.from("0123456789abcdef", (c) => c.charCodeAt(0));
const digitsAsText = decoder("utf-8");

export function hex(d: Uint8Array): string {
  // Made in one piece: a text added to two characters at a time keeps every step it was made by.
  const out = new Uint8Array(2 * d.length);
  for (let i = 0; i < d.length; i++) {
    out[2 * i] = hexDigits[d[i]! >> 4]!;
    out[2 * i + 1] = hexDigits[d[i]! & 15]!;
  }
  return digitsAsText.decode(out);
}

// The address is the member's content, never its name: two saves of one document may renumber `image1.png`, while the
// bytes are the image. The reference in the format's own terms is derived from the address alone, so whoever holds only
// the address composes the same reference.
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
function imageRef(part: Sha256Hex, mime: string, name: string): ImageRef {
  return { kind: "image", ref: `image ${part.slice(0, 12)}`, part, mime, name };
}

type Images =
  { readonly images: readonly ImageRef[]; readonly why: null } | { readonly images: null; readonly why: ImagesUnread };

// The list is whole or null: a citation of one unread member would otherwise be refused as absent when it is present.
export async function containerImages(
  source: Source,
  container: Container,
  dir: string,
  imageTypes: ImageTypes,
): Promise<Images> {
  const want = normalizePartName(dir);
  const members: { name: string; mime: string }[] = [];
  let declared = 0;
  for (const e of listEntries(container)) {
    const name = normalizePartName(e.name);
    if (!name.startsWith(want) || name === want || name.endsWith("/")) continue;
    const dot = name.lastIndexOf(".");
    const ext = dot > name.lastIndexOf("/") ? name.slice(dot + 1).toLowerCase() : null;
    const mime = ext !== null && Object.hasOwn(imageTypes ?? {}, ext) ? imageTypes[ext] : undefined;
    if (typeof mime !== "string") continue;
    members.push({ name, mime });
    declared += e.uncompressedSize;
  }
  // Hashing inflates every member, so the media is held to the text parts' bound, by the same metric.
  const g = sizeGuard(declared);
  if (!g.ok) return { images: null, why: { code: "media-over-size-bound", size: declared, bound: g.bound } };
  const images: ImageRef[] = [];
  for (const m of members) {
    const read = await readPart(source, container, m.name);
    if (!read.ok) {
      return {
        images: null,
        why: { code: "media-part-unreadable", name: normalizePartName(m.name), cause: read.code, ...keyOf(read) },
      };
    }
    const digest = hex(new Uint8Array(await sha256Digest(read.bytes))) as Sha256Hex;
    images.push(imageRef(digest, m.mime, m.name.slice(m.name.lastIndexOf("/") + 1)));
  }
  return { images, why: null };
}

export async function withContainerImages<T extends { readonly ok: boolean }>(
  outOrPromise: T | PromiseLike<T>,
  parts: ReadParts | null,
  dir: string,
  imageTypes: ImageTypes,
): Promise<
  T | (T & { readonly images: readonly ImageRef[] }) | (T & { readonly images: null; readonly imagesWhy: ImagesUnread })
> {
  const out = await outOrPromise;
  if (!out || !out.ok || !parts || !parts.ok || !parts.container) return out;
  const got = await containerImages(parts.bytes, parts.container, dir, imageTypes);
  return got.images ? { ...out, images: got.images } : { ...out, images: null, imagesWhy: got.why };
}
