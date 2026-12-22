// The pictures a workbook holds, each known by the hash of its bytes: those of its drawings, which the workbook keeps
// together, and those an older form keeps in its sheets.

import {
  type ImageRef,
  type ImagesUnread,
  normalizePartName,
  type Sha256Hasher,
  type Sha256Hex,
  sha256Hasher,
} from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal } from "../../contract.ts";
import { unpacker } from "../platform.ts";
import { IMAGE_TYPES } from "../registry.ts";
import type { Book } from "./book.ts";
import { Drawing, type PictureTaker } from "./drawing.ts";
import { ID, Records, walkSubstream } from "./records.ts";

/** Gathers a workbook's pictures, each once. */
export class Pictures {
  private readonly found = new Map<Sha256Hex, ImageRef>();
  private lost: "inflate-failed" | "member-truncated" | null = null;

  private add(sha256: Sha256Hex, extension: string): void {
    if (this.found.has(sha256)) return;
    this.found.set(sha256, {
      kind: "image",
      ref: `image ${sha256.slice(0, 12)}`,
      part: sha256,
      mime: IMAGE_TYPES[extension] ?? "application/octet-stream",
      name: `image${this.found.size + 1}.${extension}`,
    });
  }

  /** Takes a picture a sheet's own record holds, as its bytes pass. */
  readonly old = (extension: string): PictureTaker => {
    const hasher = sha256Hasher();
    return {
      bytes: (b) => hasher.update(b),
      end: async (whole) => {
        if (whole) this.add(await hasher.finish(), extension);
        else this.lost ??= "member-truncated";
      },
    };
  };

  /** Reads those the workbook keeps together. A metafile is packed in the file, and is known by what it is unpacked. */
  // canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
  async read(book: Book, breathe?: () => Promise<void>): Promise<DocumentRefusal | null> {
    const drawing = new Drawing({
      picture: (extension, packed) => {
        const hasher = sha256Hasher();
        const finish = async (): Promise<void> => this.add(await hasher.finish(), extension);
        if (!packed) return { bytes: (b) => hasher.update(b), end: finish };
        const unpacked = unpacker(within(hasher));
        return {
          bytes: (b) => unpacked.bytes(b),
          end: async () => {
            if (await unpacked.end()) await finish();
            else this.lost ??= "inflate-failed";
          },
        };
      },
    });
    const walked = await walkSubstream(
      new Records(book.stream, 0, book.stream.size, book.cipher),
      (r) =>
        r.id !== ID.drawingGroup
          ? undefined
          : (async () => {
              for (let b: Uint8Array | null = r.data; b !== null; b = await r.continued()) await drawing.push(b);
              return undefined;
            })(),
      breathe,
    );
    if (!drawing.whole) this.lost ??= "member-truncated";
    return walked === null || walked.ok ? null : walked;
  }

  /** The list, whole or none with why. */
  told(part: string): { readonly images: readonly ImageRef[] | null; readonly why: ImagesUnread | null } {
    return this.lost === null
      ? { images: [...this.found.values()], why: null }
      : {
          images: null,
          why: { code: "media-part-unreadable", name: normalizePartName(part), cause: this.lost },
        };
  }
}

/** Hands bytes on until they are more than an office document's parts may declare, and then fails. */
function within(hasher: Sha256Hasher): (bytes: Uint8Array) => Promise<void> {
  let size = 0;
  return async (bytes) => {
    size += bytes.length;
    if (size > readBounds.office.text_bytes.standard) throw new RangeError("over");
    await hasher.update(bytes);
  };
}
