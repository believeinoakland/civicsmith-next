// Pictures made for the tests, by Node's own compressor.

import { crc32, deflateSync } from "node:zlib";

const chunk = (type: string, data: Uint8Array): Buffer => {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const [size, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
  size.writeUInt32BE(data.length);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([size, body, sum]);
};

/** A PNG of `w` by `h` RGB points, with a comment; `interlaced` says so in its head. */
export function png(
  w: number,
  h: number,
  at: (x: number, y: number) => readonly [number, number, number],
  { comment = "", interlaced = false }: { comment?: string; interlaced?: boolean } = {},
): Uint8Array {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 2, 0, 0, interlaced ? 1 : 0], 8);
  const rows = Buffer.alloc((1 + 3 * w) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) rows.set(at(x, y), y * (1 + 3 * w) + 1 + 3 * x);
  return new Uint8Array(
    Buffer.concat([
      Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
      chunk("IHDR", head),
      ...(comment ? [chunk("tEXt", Buffer.from(`Comment\0${comment}`, "latin1"))] : []),
      chunk("IDAT", deflateSync(rows)),
      chunk("IEND", new Uint8Array(0)),
    ]),
  );
}
