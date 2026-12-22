// What the tests share: the fixtures (each carrying the independent decoder that made its expectation), a digest,
// and the plain-data description of a painted image the PDF reader would give.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { ColourSpace, DecodeParms, PaintedImage } from "../contract.ts";

const DIR = new URL("./fixtures/", import.meta.url);

/** A fixture's bytes. */
export const fixtureBytes = (path: string): Uint8Array => new Uint8Array(readFileSync(new URL(path, DIR)));

/** A JSON fixture, typed by the caller. */
export const fixtureJson = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, DIR), "utf8")) as T;

/** The SHA-256 of bytes, hex. */
export const sha = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");

/** Base64 to bytes. */
export const b64 = (s: string): Uint8Array => new Uint8Array(Buffer.from(s, "base64"));

/** A painted image of `filters` over `raw`, decoded by the given functions; the rest as stated. */
export function painted(
  raw: Uint8Array | null,
  over: Partial<Omit<PaintedImage, "stream">> & {
    readonly width: number;
    readonly height: number;
    readonly decoded?: Uint8Array | null;
    readonly inflated?: Uint8Array | null;
    readonly globals?: Uint8Array | null;
  },
): PaintedImage {
  const { decoded, inflated, globals, ...rest } = over;
  return {
    name: "Im0",
    inline: false,
    rect: null,
    ctm: null,
    filters: [],
    bitsPerComponent: 8,
    colorSpace: null,
    imageMask: false,
    decode: null,
    parms: null,
    hasJbig2Globals: globals !== undefined && globals !== null,
    hasSMask: false,
    hasMask: false,
    ...rest,
    stream:
      raw === null
        ? null
        : {
            raw: () => raw,
            decoded: async () => decoded ?? raw,
            inflated: async () => inflated ?? raw,
            jbig2Globals: async () => globals ?? null,
          },
  };
}

/** A device colour space by name. */
export const device = (name: string): ColourSpace => ({ kind: "name", name });

/** Decode parameters. */
export const parms = (p: DecodeParms): DecodeParms => p;

/** The packed rows with each row's unused bits zeroed, as the reference decoders write them. */
export function padded0(packed: Uint8Array, width: number, rows: number): Uint8Array {
  const rb = Math.ceil(width / 8);
  const pad = rb * 8 - width;
  const out = Uint8Array.from(packed);
  if (pad) for (let y = 0; y < rows; y++) out[(y + 1) * rb - 1]! &= (0xff << pad) & 0xff;
  return out;
}
