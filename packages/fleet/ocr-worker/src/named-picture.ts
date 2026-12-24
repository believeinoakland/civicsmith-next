// The file of one picture that stands beside a document's text, as the document holds it: the image a PDF's page paints
// at a rectangle, or the member of an office file's container that has a digest.

import { type Container, hasZipMagic, readContainerByRanges, readPart } from "@civicsmith/found-formats-container";
import { imagePixels } from "@civicsmith/found-images";
import type { PageRefusal, PictureAbsentWhy, PictureNamed } from "../contract.ts";
import { type Capture, hex } from "./capture.ts";
import { type Bare, factsOf, notRenderable, type PictureFile } from "./page-image.ts";
import { isPdf, isPicture } from "./picture-header.ts";

const notTaken = (why: PictureAbsentWhy): Bare<PageRefusal> => ({ ok: false, code: "picture-not-taken", why });

type Rect = Extract<PictureNamed, { readonly rect: unknown }>["rect"];

const thousandths = (points: number): number => Math.round(points * 1000);

const isAt = (placed: Rect | null, rect: Rect): boolean =>
  placed !== null && placed.every((edge, i) => thousandths(edge) === thousandths(rect[i]!));

/** The one image the page paints at exactly `rect`: a publisher's JPEG as it is stored, any other coding as a PNG. */
async function paintedAt(capture: Capture, page: number, rect: Rect): Promise<Uint8Array | Bare<PageRefusal>> {
  if (isPicture(capture.head)) return notTaken("holds-no-pictures");
  if (hasZipMagic(capture.head)) return notTaken("no-picture-there");
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  const facts = await factsOf(capture, page, notTaken("encrypted"));
  if ("ok" in facts) return facts.code === "neither-pdf-nor-picture" ? notTaken("holds-no-pictures") : facts;
  if (facts.images === null) return notTaken(facts.imagesUnread === "encrypted" ? "encrypted" : "pictures-unlisted");
  const [image, ...others] = facts.images.filter((painted) => isAt(painted.rect, rect));
  if (image === undefined) return notTaken("no-picture-there");
  if (others.length > 0) return notTaken("several-there");
  if (image.inline) return notTaken("inline-picture");
  const pixels = await imagePixels(image);
  return pixels.ok ? pixels.bytes : notRenderable(pixels);
}

/** A folder's own entry, and a package's markup, which every office file has much of: none of them is a picture. */
const NO_PICTURE = /(?:\/|\.xml|\.rels)$/i;

/** The member of the capture's container whose bytes have the digest `part`. The container's names tell nothing of a
 *  member's bytes, so the members are read one after another until one has it; that one alone is read again. */
function memberWith(capture: Capture, part: string): PictureFile {
  const source = {
    size: capture.size,
    read: (offset: number, length: number): Promise<Uint8Array> => capture.readRange(offset, length),
  };
  /** What was read through `source`, unless it was the file store that failed. */
  const held = <T>(got: T): T => {
    if (capture.failure !== null) throw capture.failure;
    return got;
  };
  let found: { readonly container: Container; readonly name: string } | null = null;
  return async () => {
    if (found !== null) {
      const again = held(await readPart(source, found.container, found.name));
      return again.ok ? again.bytes : notTaken("pictures-unlisted");
    }
    if (!hasZipMagic(capture.head)) return notTaken(isPdf(capture.head) ? "no-picture-there" : "holds-no-pictures");
    const container = held(await readContainerByRanges(source));
    if (container === null || !container.ok) return notTaken("pictures-unlisted");
    let isWhole = true;
    for (const name of container.byName.keys()) {
      if (NO_PICTURE.test(name)) continue;
      const member = held(await readPart(source, container, name));
      if (!member.ok) isWhole = false;
      else if (hex(await crypto.subtle.digest("SHA-256", member.bytes)) === part) {
        found = { container, name };
        return member.bytes;
      }
    }
    return notTaken(isWhole ? "no-picture-there" : "pictures-unlisted");
  };
}

/** The file of the picture named, which stands on `page` of the capture. */
// canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
export const namedPicture = (capture: Capture, page: number, picture: PictureNamed): PictureFile =>
  "part" in picture ? memberWith(capture, picture.part) : () => paintedAt(capture, page, picture.rect);
