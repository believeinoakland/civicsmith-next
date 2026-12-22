// gzip (RFC 1952): members end to end, each a deflate stream between a header and a trailer that states its CRC-32 and
// its length. Every tool reads several members as one content, so they are read so here; the first names the file.

import { u16, u32 } from "../bytes.ts";
import { archiveDirectoryMax, archiveNameMax } from "../zip.ts";
import { Crc32 } from "./checks.ts";
import { inflate, inflateSpace } from "./inflate.ts";
import { type ByteStream, Fault, type Input, Over, streamOf } from "./stream.ts";

/** What a gzip member's header says of the file: its name's bytes, and its time in seconds, each null if not said. */
export type GzipSays = { readonly name: Uint8Array | null; readonly modified: number | null };

export async function gzipHeader(input: Input): Promise<GzipSays> {
  const crc = new Crc32();
  const take = async (length: number): Promise<Uint8Array> => {
    const b = await input.take(length);
    crc.update(b);
    return b;
  };
  const text = async (max: number, over: Over): Promise<Uint8Array> => {
    const out: number[] = [];
    for (;;) {
      const b = (await take(1))[0]!;
      if (b === 0) return Uint8Array.from(out);
      if (out.length === max) throw over;
      out.push(b);
    }
  };
  const head = await take(10);
  const flags = head[3]!;
  if (head[0] !== 0x1f || head[1] !== 0x8b) throw new Fault("corrupt");
  if (head[2] !== 8 || flags & 0xe0) throw new Fault("unsupported");
  if (flags & 4) await take(u16(await take(2), 0));
  const name = flags & 8 ? await text(archiveNameMax, new Over("limit.archive.name", archiveNameMax)) : null;
  if (flags & 16) await text(archiveDirectoryMax, new Over("limit.archive.directory", archiveDirectoryMax));
  if (flags & 2) {
    const stated = crc.value & 0xffff;
    if (u16(await input.take(2), 0) !== stated) throw new Fault("corrupt");
  }
  return { name: name?.length ? name : null, modified: u32(head, 4) || null };
}

async function* decode(input: Input): AsyncGenerator<Uint8Array, void, void> {
  const space = new Uint8Array(inflateSpace);
  for (;;) {
    const content = inflate(input, space);
    const crc = new Crc32();
    let size = 0;
    for (;;) {
      const chunk = await content.next();
      if (chunk === null) break;
      crc.update(chunk);
      size += chunk.length;
      yield chunk;
    }
    const foot = await input.take(8);
    // The length is stated in 32 bits, whatever the content's.
    if (u32(foot, 0) !== crc.value || u32(foot, 4) !== size >>> 0) throw new Fault("corrupt");
    if (!(await input.fill(2)) || input.buf[input.pos] !== 0x1f || input.buf[input.pos + 1] !== 0x8b) return;
    await gzipHeader(input);
  }
}

/** The content of the member whose header was just read and of every one after it. */
export function gunzip(input: Input): ByteStream {
  return streamOf(decode(input));
}
