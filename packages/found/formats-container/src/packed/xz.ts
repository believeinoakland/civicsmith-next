// The XZ container: streams end to end, each a row of blocks with a check over its content, an index that states every
// block's sizes again, and a footer. All of it is held against what was read, so a file whose parts disagree is corrupt.

import { sha256Hasher } from "../archive.ts";
import { crc32, u32 } from "../bytes.ts";
import { hex } from "../images.ts";
import { Crc32, Crc64 } from "./checks.ts";
import { undoArm64, undoDelta, undoX86 } from "./filters.ts";
import { dictionaryOf, unlzma2 } from "./lzma.ts";
import { type ByteStream, Fault, type Input, streamOf } from "./stream.ts";
import { Window } from "./window.ts";

const magic = [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00] as const;
// The largest index field is a number of nine bytes; one over what a number holds exactly is no size at all.
const sizeBytesMax = 9;

type Check = {
  readonly length: number;
  update(bytes: Uint8Array): void | Promise<void>;
  value(): string | Promise<string>;
};

function checkOf(kind: number): Check {
  if (kind === 0) return { length: 0, update() {}, value: () => "" };
  if (kind === 1) {
    const crc = new Crc32();
    return {
      length: 4,
      update: (b) => crc.update(b),
      value: () => hex(Uint8Array.of(crc.value, crc.value >>> 8, crc.value >>> 16, crc.value >>> 24)),
    };
  }
  if (kind === 4) {
    const crc = new Crc64();
    return { length: 8, update: (b) => crc.update(b), value: () => crc.value };
  }
  if (kind === 10) {
    const sha = sha256Hasher();
    return { length: 32, update: (b) => sha.update(b), value: () => sha.finish() };
  }
  throw new Fault("unsupported");
}

// A number in sevens, lowest first; `next` gives each byte.
function numberFrom(next: () => number): number {
  let value = 0;
  for (let i = 0; i < sizeBytesMax; i++) {
    const b = next();
    value += (b & 0x7f) * 2 ** (7 * i);
    if ((b & 0x80) === 0) {
      if ((b === 0 && i > 0) || !Number.isSafeInteger(value)) break;
      return value;
    }
  }
  throw new Fault("corrupt");
}

type Filter = (from: ByteStream) => ByteStream;
type BlockHeader = {
  readonly length: number;
  readonly coded: number | null;
  readonly content: number | null;
  readonly dictionary: number;
  readonly filters: readonly Filter[];
};

function blockHeader(b: Uint8Array): BlockHeader {
  const end = b.length - 4;
  if (crc32(b.subarray(0, end)) !== u32(b, end)) throw new Fault("corrupt");
  let at = 1;
  const next = (): number => {
    if (at >= end) throw new Fault("corrupt");
    return b[at++]!;
  };
  const flags = next();
  if (flags & 0x3c) throw new Fault("unsupported");
  const coded = flags & 0x40 ? numberFrom(next) : null;
  const content = flags & 0x80 ? numberFrom(next) : null;
  const filters: Filter[] = [];
  let dictionary = -1;
  for (let i = 0; i <= (flags & 3); i++) {
    const id = numberFrom(next);
    const size = numberFrom(next);
    if (at + size > end) throw new Fault("corrupt");
    const properties = b.subarray(at, at + size);
    at += size;
    const last = i === (flags & 3);
    if ((id === 0x21) !== last) throw new Fault("unsupported");
    if (id === 0x21 && size === 1) dictionary = dictionaryOf(properties[0]!);
    else if (id === 0x03 && size === 1) filters.unshift((from) => undoDelta(from, properties[0]! + 1));
    else if (id === 0x04 && size === 0) filters.unshift(undoX86);
    else if (id === 0x0a && size === 0) filters.unshift(undoArm64);
    else throw new Fault("unsupported");
  }
  while (at < end) if (b[at++] !== 0) throw new Fault("unsupported");
  return { length: b.length, coded, content, dictionary, filters };
}

const written = (value: number): Uint8Array => {
  const out: number[] = [];
  let v = value;
  for (; v >= 0x80; v = Math.floor(v / 0x80)) out.push((v % 0x80) | 0x80);
  out.push(v);
  return Uint8Array.from(out);
};

async function padding(input: Input, from: number): Promise<void> {
  while ((input.at - from) % 4 !== 0) if ((await input.take(1))[0] !== 0) throw new Fault("corrupt");
}

async function* decode(input: Input, allowed: number): AsyncGenerator<Uint8Array, void, void> {
  const window = new Window(allowed);
  for (;;) {
    const head = await input.take(12);
    if (!magic.every((m, i) => head[i] === m)) throw new Fault("corrupt");
    const flags = head.slice(6, 8);
    if (crc32(flags) !== u32(head, 8)) throw new Fault("corrupt");
    if (flags[0] !== 0 || flags[1]! > 15) throw new Fault("unsupported");

    // The blocks' sizes, as the index must state them: kept as a sum, since a file may hold a great many blocks.
    const blocks = new Crc64();
    let count = 0;
    for (;;) {
      if (!(await input.fill(1))) throw new Fault("truncated");
      const size = input.buf[input.pos]!;
      if (size === 0) break;
      const header = blockHeader(await input.take((size + 1) * 4));
      const start = input.at;
      const check = checkOf(flags[1]!);
      let content = 0;
      let stream = unlzma2(input, header.dictionary, header.content, window);
      for (const filter of header.filters) stream = filter(stream);
      for (;;) {
        const chunk = await stream.next();
        if (chunk === null) break;
        content += chunk.length;
        await check.update(chunk);
        yield chunk;
      }
      const coded = input.at - start;
      if ((header.coded ?? coded) !== coded || (header.content ?? content) !== content) throw new Fault("corrupt");
      await padding(input, start);
      if (hex(await input.take(check.length)) !== (await check.value())) throw new Fault("corrupt");
      blocks.update(written(header.length + coded + check.length));
      blocks.update(written(content));
      count++;
    }

    const indexStart = input.at;
    const crc = new Crc32();
    const stated = new Crc64();
    const byte = async (): Promise<number> => {
      const b = await input.take(1);
      crc.update(b);
      return b[0]!;
    };
    const number = async (): Promise<number> => {
      const bytes: number[] = [];
      do bytes.push(await byte());
      while (bytes[bytes.length - 1]! & 0x80 && bytes.length < sizeBytesMax);
      let i = 0;
      return numberFrom(() => bytes[i++] ?? 0x80);
    };
    await byte();
    if ((await number()) !== count) throw new Fault("corrupt");
    for (let i = 0; i < count; i++) {
      stated.update(written(await number()));
      stated.update(written(await number()));
    }
    while ((input.at - indexStart) % 4 !== 0) if ((await byte()) !== 0) throw new Fault("corrupt");
    if (stated.value !== blocks.value || u32(await input.take(4), 0) !== crc.value) throw new Fault("corrupt");
    const indexSize = input.at - indexStart;

    const foot = await input.take(12);
    if (crc32(foot.subarray(4, 10)) !== u32(foot, 0) || foot[10] !== 0x59 || foot[11] !== 0x5a)
      throw new Fault("corrupt");
    if ((u32(foot, 4) + 1) * 4 !== indexSize || foot[8] !== flags[0] || foot[9] !== flags[1])
      throw new Fault("corrupt");

    // Zeros in fours may stand between streams, and another stream continues the content.
    while ((await input.fill(4)) && u32(input.buf, input.pos) === 0) input.pos += 4;
    if (!(await input.fill(1)) || input.buf[input.pos] !== magic[0]) return;
  }
}

/** The content of every XZ stream from the input's place on; afterwards the input stands after the last. */
export function unxz(input: Input, allowed: number): ByteStream {
  return streamOf(decode(input, allowed));
}
