// What the tests in Node share: PDFs and pictures of plain samples, a bucket that records what is asked of it, an
// engine that reads what a test tells it to, and the contract's client over the Worker's handler.

import { createHash } from "node:crypto";
import { deflateSync } from "node:zlib";
import type { Sha256Hex } from "@civicsmith/found-images";
import { type OcrClient, ocrClient, type PageReading, type PageRequest } from "../contract.ts";
import type { CaptureBucket } from "../src/capture.ts";
import type { EngineBox, EngineReading, Frame, OcrEngine } from "../src/engine.ts";
import { ENGINE } from "../src/identity.ts";
import { member } from "../src/member.ts";

export const sha256 = (bytes: Uint8Array): Sha256Hex => createHash("sha256").update(bytes).digest("hex") as Sha256Hex;

/** One page of a made PDF: its image's size, components and bits, its samples when they are not all 0, and what else
 *  the page has. With `jpeg`, the samples are a JPEG file's bytes. `marks` are the page's own in place of the one image
 *  painted over all of it. */
export interface MadePage {
  readonly width: number;
  readonly height: number;
  readonly comps?: 1 | 3;
  readonly bits?: 1 | 8;
  readonly samples?: Uint8Array;
  readonly jpeg?: true;
  readonly folio?: boolean;
  readonly image?: false;
  readonly marks?: string;
}

/** A PDF of the pages, with a cross-reference table that is right. */
export function pdf(pages: readonly MadePage[]): Uint8Array {
  const objects: Buffer[] = [];
  const add = (dict: string, stream?: Uint8Array): number => {
    const body =
      stream === undefined
        ? Buffer.from(dict)
        : Buffer.concat([
            Buffer.from(`${dict.slice(0, -2)} /Length ${stream.length} >>\nstream\n`),
            stream,
            Buffer.from("\nendstream"),
          ]);
    return objects.push(body);
  };
  add("<< /Type /Catalog /Pages 2 0 R >>");
  add("");
  const font = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const kids = pages.map(({ width, height, comps = 1, bits = 8, samples, jpeg, folio, image, marks: own }) => {
    const raw = samples ?? new Uint8Array(Math.ceil((width * comps * bits) / 8) * height);
    const space = comps === 1 ? "/DeviceGray" : "/DeviceRGB";
    const im = add(
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace ${space} /BitsPerComponent ${bits}${jpeg === true ? " /Filter /DCTDecode" : ""} >>`,
      raw,
    );
    const marks = [
      own ?? (image === false ? "" : `q ${width} 0 0 ${height} 0 0 cm /Im Do Q`),
      folio === true ? "BT /F 9 Tf 10 10 Td (Page 7) Tj ET" : "",
    ];
    const contents = add("<< >>", Buffer.from(marks.join(" ")));
    return add(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Contents ${contents} 0 R ` +
        `/Resources << /XObject << /Im ${im} 0 R >> /Font << /F ${font} 0 R >> >> >>`,
    );
  });
  objects[1] = Buffer.from(`<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] >>`);
  const parts = [Buffer.from("%PDF-1.7\n")];
  const offsets: number[] = [];
  let at = parts[0]!.length;
  objects.forEach((body, i) => {
    offsets.push(at);
    const whole = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), body, Buffer.from("\nendobj\n")]);
    parts.push(whole);
    at += whole.length;
  });
  const entries = offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  parts.push(
    Buffer.from(
      `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${entries}` +
        `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${at}\n%%EOF\n`,
    ),
  );
  return new Uint8Array(Buffer.concat(parts));
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});

function chunk(type: string, data: Uint8Array): Buffer {
  const body = Buffer.concat([Buffer.from(type), data]);
  let crc = 0xffffffff;
  for (const b of body) crc = CRC[(crc ^ b) & 0xff]! ^ (crc >>> 8);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}

/** A grey PNG of the size, its samples all 0 unless given by `at`. */
export function png(width: number, height: number, at: (x: number, y: number) => number = () => 0): Uint8Array {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 0, 0, 0, 0], 8);
  const rows = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) rows[y * (width + 1) + 1 + x] = at(x, y);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return new Uint8Array(
    Buffer.concat([signature, chunk("IHDR", header), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]),
  );
}

/** A flat grey JPEG of the size, whole blocks of eight pixels each way: every block is two one-bit codes, no difference
 *  and no detail. */
export function flatJpeg(width: number, height: number): Uint8Array {
  const segment = (marker: number, ...body: number[]) => [
    0xff,
    marker,
    (body.length + 2) >> 8,
    (body.length + 2) & 0xff,
    ...body,
  ];
  const oneCode = [1, ...new Array(15).fill(0), 0];
  return Uint8Array.from([
    ...[0xff, 0xd8],
    ...segment(0xdb, 0, ...new Array(64).fill(1)),
    ...segment(0xc0, 8, height >> 8, height & 0xff, width >> 8, width & 0xff, 1, 1, 0x11, 0),
    ...segment(0xc4, 0x00, ...oneCode),
    ...segment(0xc4, 0x10, ...oneCode),
    ...segment(0xda, 1, 1, 0, 0, 63, 0),
    ...new Uint8Array((width * height) / 256),
    ...[0xff, 0xd9],
  ]);
}

/** A range asked of the bucket; null for a whole object. */
export type Asked = { readonly offset: number; readonly length: number } | null;

/** The key a test's bucket holds its file under. */
export const KEY = "oakland/captured/file";

/** A bucket of one file, under `KEY`, that records what is asked of it. `size` stands for a larger file: what is past
 *  the bytes reads as zeros, and `digest` is of all of it. `kept` is the digest the bucket says it keeps of the file,
 *  none when left out. `failAfter` makes every read after that many fail, or `fails` of them. */
export function bucketOf(
  bytes: Uint8Array,
  {
    size = bytes.length,
    failAfter = Number.POSITIVE_INFINITY,
    fails = Number.POSITIVE_INFINITY,
    kept,
  }: { size?: number; failAfter?: number; fails?: number; kept?: Sha256Hex } = {},
): CaptureBucket & { readonly asked: Asked[]; readonly digest: Sha256Hex } {
  const asked: Asked[] = [];
  return {
    asked,
    get digest() {
      const hash = createHash("sha256").update(bytes);
      for (let left = size - bytes.length; left > 0; left -= 1 << 20)
        hash.update(new Uint8Array(Math.min(left, 1 << 20)));
      return hash.digest("hex") as Sha256Hex;
    },
    async get(key, options) {
      asked.push(options?.range ?? null);
      if (asked.length > failAfter && asked.length <= failAfter + fails)
        throw new RangeError(`the store is down${".".repeat(300)}`);
      if (key !== KEY) return null;
      const { offset, length } = options?.range ?? { offset: 0, length: size };
      const part = new Uint8Array(Math.max(0, Math.min(length, size - offset)));
      part.set(bytes.subarray(offset, offset + part.length));
      return {
        size,
        ...(kept === undefined ? {} : { checksums: { sha256: new Uint8Array(Buffer.from(kept, "hex")).buffer } }),
        arrayBuffer: async () => part.buffer,
      };
    },
  };
}

/** A line across the frame, or up it. */
export const line = (text: string, confidence = 0.9, up = false): EngineBox => ({
  text,
  rect: up ? [10, 10, 20, 200] : [10, 10, 200, 20],
  confidence,
});

/** What an engine says of a frame it finds upright: one line of as many words as are rated. */
export const reads = (words: readonly number[], over: Partial<EngineReading> = {}): EngineReading => ({
  lines: [line("a line of words")],
  words,
  turned: 0,
  ...over,
});

/** Ten words, of which `read` are rated as read. */
export const tenWords = (read: number): number[] => Array.from({ length: 10 }, (_, i) => (i < read ? 0.6 : 0.59));

/** An engine that answers the readings in turn, throwing one that is an error, and keeps the frames it was given and
 *  how many of its sessions are open. */
export function engineOf(
  readings: readonly (EngineReading | Error)[],
  fault: "core-not-compiled" | "model-not-measured" | null = null,
): OcrEngine & { readonly frames: Frame[]; sessions: number } {
  const frames: Frame[] = [];
  return {
    identity: ENGINE,
    frames,
    fault: async () => fault,
    sessions: 0,
    open() {
      this.sessions++;
      return {
        close: () => {
          this.sessions--;
        },
        async read(frame) {
          const answer = readings[frames.push(frame) - 1];
          if (answer === undefined) throw new Error("the engine was asked for more readings than the test gives");
          if (answer instanceof Error) throw answer;
          return answer;
        },
      };
    },
  };
}

/** The contract's client over the Worker's handler; a request may be anything, as an older caller's might. */
export function clientOver(
  engine: OcrEngine,
  bucket?: CaptureBucket,
): OcrClient & { read(request: unknown): ReturnType<OcrClient["readPage"]> } {
  const handle = member(engine);
  const client = ocrClient({
    fetch: (url, init) =>
      handle(new Request(url, init), bucket === undefined ? {} : { CAPTURES: bucket, VERSION: "build-7" }),
  });
  return { ...client, read: (request) => client.readPage(request as PageRequest) };
}

/** Reads a page of `bytes` with `engine`. */
export const readWith = (
  engine: OcrEngine,
  bytes: Uint8Array,
  page = 0,
  bucket: CaptureBucket & { readonly digest: Sha256Hex } = bucketOf(bytes),
): ReturnType<OcrClient["readPage"]> => clientOver(engine, bucket).readPage({ key: KEY, digest: bucket.digest, page });

/** Reads a page as `readWith`, and holds that it was read. */
export async function readingOf(...args: Parameters<typeof readWith>): Promise<PageReading> {
  const answer = await readWith(...args);
  if (!answer.ok) throw new Error(`not read: ${JSON.stringify(answer)}`);
  return answer;
}

const BUILD = { build: "build-7", engine: ENGINE };

/** A refusal as the client gives it: its code, what it carries, and who answered. */
export const refused = (code: string, more: object = {}): object => ({ ok: false, code, ...BUILD, ...more });
