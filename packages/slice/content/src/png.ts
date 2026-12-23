// Writes a stretch of a picture's samples as a PNG file.
import { crc32 } from "@civicsmith/found-formats-container";
import type { DecodedSamples } from "@civicsmith/found-images";
import { deflated, joinedBytes, utf8 } from "./platform.ts";

const SIGNATURE = Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);

export type Box = readonly [x0: number, y0: number, x1: number, y1: number];

function chunk(type: string, data: Uint8Array): Uint8Array {
  const all = new Uint8Array(data.length + 12);
  const view = new DataView(all.buffer);
  view.setUint32(0, data.length);
  all.set(utf8(type), 4);
  all.set(data, 8);
  view.setUint32(data.length + 8, crc32(all.subarray(4, data.length + 8)));
  return all;
}

/** The part of a picture within a box of whole pixels that lies inside it, as a PNG of its own. */
export async function cutPicture(
  { width, comps, samples }: Pick<DecodedSamples, "width" | "comps" | "samples">,
  [x0, y0, x1, y1]: Box,
): Promise<Uint8Array> {
  const [across, down] = [x1 - x0, y1 - y0];
  const rows = new Uint8Array((across * comps + 1) * down);
  for (let row = 0; row < down; row += 1) {
    const from = ((y0 + row) * width + x0) * comps;
    rows.set(samples.subarray(from, from + across * comps), row * (across * comps + 1) + 1);
  }
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, across);
  view.setUint32(4, down);
  header[8] = 8;
  header[9] = comps === 1 ? 0 : 2;
  return joinedBytes([
    SIGNATURE,
    chunk("IHDR", header),
    chunk("IDAT", await deflated(rows)),
    chunk("IEND", new Uint8Array()),
  ]);
}
