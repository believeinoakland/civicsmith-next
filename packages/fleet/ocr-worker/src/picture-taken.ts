// One picture taken out of a captured document, as a file of its own: the image a PDF's page paints at a rectangle, or
// the member of an office file's container that has a digest.

import { hasZipMagic, readContainerByRanges, readPart } from "@civicsmith/found-formats-container";
import type { PageFacts } from "@civicsmith/found-formats-pdf";
import { type CropCode, cropImage } from "@civicsmith/found-images";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { PageRefusal, PictureAbsentWhy, PictureNamed } from "../contract.ts";
import type { Capture } from "./capture.ts";
import { type Bare, factsOf, notRenderable } from "./page-image.ts";

export type Taken = { readonly bytes: Uint8Array } | Bare<PageRefusal>;

const notTaken = (why: PictureAbsentWhy): Bare<PageRefusal> => ({ ok: false, code: "picture-not-taken", why });

const cropWhy: { readonly [C in Exclude<CropCode, "decode-refused">]: PictureAbsentWhy } = {
  "not-a-painted-image": "no-picture-there",
  "rect-required": "no-picture-there",
  "page-unwalkable": "pictures-unlisted",
  "no-image-at-rect": "no-picture-there",
  "ambiguous-rect": "several-there",
  "inline-image": "inline-picture",
};

async function fromPage(facts: PageFacts, rect: Extract<PictureNamed, { rect: unknown }>["rect"]): Promise<Taken> {
  const crop = await cropImage(facts.images, { kind: "image", ref: "", page: facts.page, rect });
  if (crop.ok) return { bytes: crop.bytes };
  if (crop.code !== "decode-refused") return notTaken(cropWhy[crop.code]);
  if (crop.decoder === undefined) throw new Error("a picture refused by its decoder without the decoder's refusal");
  return notRenderable(crop.decoder);
}

/** The kinds of picture that are decoded here, by the ending of a member's name. */
const DECODED = /\.(?:png|jpe?g)$/i;

const hex = (digest: ArrayBuffer): string =>
  Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");

/** The member of the container whose bytes have the digest. A file's own list of its pictures names each by its digest
 *  alone, so its members are read in turn, each let go before the next. */
async function fromContainer(capture: Capture, part: string): Promise<Taken> {
  const source = { size: capture.size, read: (offset: number, length: number) => capture.readRange(offset, length) };
  const container = await readContainerByRanges(source);
  if (container === null || !container.ok) return notTaken("pictures-unlisted");
  let unread = false;
  for (const { name, uncompressedSize } of container.entries) {
    if (!DECODED.test(name)) continue;
    if (uncompressedSize > readBounds.image.cover_bytes.standard) {
      unread = true;
      continue;
    }
    const member = await readPart(source, container, name);
    if (capture.failure !== null) throw capture.failure;
    if (!member.ok) unread = true;
    else if (hex(await crypto.subtle.digest("SHA-256", member.bytes as BufferSource)) === part)
      return { bytes: member.bytes };
  }
  return notTaken(unread ? "pictures-unlisted" : "no-picture-there");
}

/** Takes the picture named out of the capture, or says why it cannot be. Rejects where the file store fails. */
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
export async function takePicture(capture: Capture, page: number, named: PictureNamed): Promise<Taken> {
  if ("part" in named)
    return hasZipMagic(capture.head) ? fromContainer(capture, named.part) : notTaken("holds-no-pictures");
  const facts = await factsOf(capture, page, false);
  if (!("ok" in facts)) return fromPage(facts, named.rect);
  return facts.code === "neither-pdf-nor-picture" ? notTaken("holds-no-pictures") : facts;
}
