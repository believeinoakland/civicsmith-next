// Small files as they stand in a text's own characters, and what a text's structure tells of them.
import assert from "node:assert/strict";
import type * as C from "../../contract.ts";
import { open } from "./texts.ts";

export const base64 = (bytes: string | Uint8Array): string => Buffer.from(bytes as string).toString("base64");
const after = (first: readonly number[], length: number): Uint8Array => {
  const bytes = new Uint8Array(length);
  bytes.set(first);
  return bytes;
};
export const PDF = base64(`%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n${"%".repeat(500)}`);
/** The beginning of a compound file, as an object of Word's or Excel's is kept. */
export const OBJECT = base64(after([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], 600));
/** A PNG of these sides and so many bytes. */
export function png(width: number, height: number, length: number): string {
  const bytes = after([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52], length);
  new DataView(bytes.buffer).setUint32(16, width);
  new DataView(bytes.buffer).setUint32(20, height);
  return base64(bytes);
}
/** A JPEG of these sides, whose frame stands after a colour profile of so many bytes, as a camera's and an editor's do. */
export function jpeg(width: number, height: number, profile: number): string {
  const bytes = after([0xff, 0xd8, 0xff, 0xe2, profile >> 8, profile & 255], profile + 9000);
  bytes.set([0xff, 0xc0, 0, 17, 8, height >> 8, height & 255, width >> 8, width & 255], 4 + profile);
  return base64(bytes);
}
/** Bytes of no kind known, of every value as those of a packed file are, the same each time. */
export const mixed = (length: number): Uint8Array => {
  let state = 1;
  return Uint8Array.from({ length }, () => ((state = (state * 1_103_515_245 + 12_345) % 2_147_483_648) >> 16) & 255);
};
export const untold = (length: number): string => base64(mixed(length));
/** A PDF as one is packed, of so many bytes and some. */
export const packed = (length: number): Uint8Array =>
  Buffer.concat([Buffer.from("%PDF-1.7\n1 0 obj\n<<>>\nstream\n"), mixed(length)]);
/** Words of so many characters and some. */
export const prose = (length: number): string =>
  "A standard says so, and nobody may be denied a copy of it. ".repeat(Math.ceil(length / 58));
/** Bytes as `uuencode` writes them, in a file of this name. */
export function uuencoded(bytes: Uint8Array, name = "a.pdf"): string {
  const digit = (n: number): string => String.fromCharCode((n & 63) + 32 || 96).replace(" ", "`");
  const all = [`begin 644 ${name}`];
  for (let i = 0; i < bytes.length; i += 45) {
    const line = bytes.subarray(i, i + 45);
    let out = digit(line.length);
    for (let j = 0; j < line.length; j += 3) {
      const three = ((line[j] ?? 0) << 16) | ((line[j + 1] ?? 0) << 8) | (line[j + 2] ?? 0);
      out += digit(three >> 18) + digit(three >> 12) + digit(three >> 6) + digit(three);
    }
    all.push(out);
  }
  return `${all.join("\n")}\n\`\nend\n`;
}
/** Text as lines of so many characters. */
export const lines = (text: string, width = 76): string =>
  (text.match(new RegExp(`.{1,${width}}`, "g")) ?? []).join("\n");

/** What a text's structure lists as active, each by its kind and part. */
export async function activeIn(text: string, format: C.DocumentFormat): Promise<readonly string[]> {
  const structure = await (await open(text, format)).structure();
  assert.ok(structure.ok && structure.active !== null);
  return structure.active.map((a) => `${a.kind} ${"part" in a ? a.part : a.link.target}`);
}
