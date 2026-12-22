// The filters a compressor puts before its coder to make programs compress better, undone here: Delta, the two branch
// converters today's tools apply to executables of their own accord (x86 and ARM64), and BCJ2, which parts an x86
// program into four streams. The converters of machines no longer shipped are not decoded, and are named unsupported.

import { type ByteStream, Fault, type Input, streamOf } from "./stream.ts";

/** A converter works on `size` bytes that lie `at` bytes into the content, and answers how many it finished. */
type Convert = (data: Uint8Array, size: number, at: number) => number;

const msByte = (b: number): boolean => b === 0 || b === 0xff;
const allowedMask = [true, true, true, false, true, false, false, false];
const maskToBit = [0, 1, 2, 2, 3, 3, 3, 3];

// An x86 call or jump holds its target relative to itself; the compressor made it absolute. The mask of the three
// bytes before says which of them looked like a call too, which decides whether this one was converted.
function x86(): Convert {
  let state = 0;
  return (data, size, at) => {
    if (size < 5) return 0;
    const ip = at + 5;
    const limit = size - 4;
    let mask = state;
    let p = 0;
    let last = -1;
    for (;;) {
      while (p < limit && (data[p]! & 0xfe) !== 0xe8) p++;
      if (p >= limit) break;
      const gap = p - last;
      if (gap > 3) mask = 0;
      else {
        mask = (mask << (gap - 1)) & 7;
        if (mask !== 0 && (!allowedMask[mask] || msByte(data[p + 4 - maskToBit[mask]!]!))) {
          last = p;
          mask = ((mask << 1) & 7) | 1;
          p++;
          continue;
        }
      }
      last = p;
      if (!msByte(data[p + 4]!)) {
        mask = ((mask << 1) & 7) | 1;
        p++;
        continue;
      }
      let source = (data[p + 4]! << 24) | (data[p + 3]! << 16) | (data[p + 2]! << 8) | data[p + 1]!;
      let target: number;
      for (;;) {
        target = (source - (ip + p)) | 0;
        if (mask === 0) break;
        const shift = maskToBit[mask]! * 8;
        if (!msByte((target >>> (24 - shift)) & 0xff)) break;
        source = target ^ ((1 << (32 - shift)) - 1);
      }
      data[p + 1] = target;
      data[p + 2] = target >>> 8;
      data[p + 3] = target >>> 16;
      data[p + 4] = target & 0x1000000 ? 0xff : 0;
      p += 5;
    }
    const gap = p - last;
    state = gap > 3 ? 0 : (mask << (gap - 1)) & 7;
    return p;
  };
}

// ARM64's branch with link, and the address of a page near enough to have been converted.
const arm64: Convert = (data, size, at) => {
  let p = 0;
  for (; p + 4 <= size; p += 4) {
    const pc = at + p;
    let word = (data[p]! | (data[p + 1]! << 8) | (data[p + 2]! << 16) | (data[p + 3]! << 24)) >>> 0;
    if (word >>> 26 === 0x25) word = 0x94000000 | ((word - Math.floor(pc / 4)) & 0x3ffffff);
    else if ((word & 0x9f000000) >>> 0 === 0x90000000) {
      const source = ((word >>> 29) & 3) | ((word >>> 3) & 0x1ffffc);
      if ((source + 0x20000) & 0x1c0000) continue;
      const target = source - Math.floor(pc / 4096);
      word = (word & 0x9000001f) | ((target & 3) << 29) | ((target & 0x3fffc) << 3);
      if (target & 0x20000) word |= 0xe00000;
    } else continue;
    data[p] = word;
    data[p + 1] = word >>> 8;
    data[p + 2] = word >>> 16;
    data[p + 3] = word >>> 24;
  }
  return p;
};

// The bytes a converter leaves unfinished wait for those that follow; at the content's end they stand as they are.
async function* converted(from: ByteStream, convert: Convert): AsyncGenerator<Uint8Array, void, void> {
  let tail = new Uint8Array(0);
  let at = 0;
  for (;;) {
    const chunk = await from.next();
    if (chunk === null) break;
    const data = new Uint8Array(tail.length + chunk.length);
    data.set(tail);
    data.set(chunk, tail.length);
    const done = convert(data, data.length, at);
    tail = data.slice(done);
    at += done;
    if (done > 0) yield data.subarray(0, done);
  }
  if (tail.length > 0) yield tail;
}

export const undoX86 = (from: ByteStream): ByteStream => streamOf(converted(from, x86()));
export const undoArm64 = (from: ByteStream): ByteStream => streamOf(converted(from, arm64));

/** Undoes Delta: each byte was stored as its difference from the one `distance` before. */
export function undoDelta(from: ByteStream, distance: number): ByteStream {
  const before = new Uint8Array(distance);
  let at = 0;
  return {
    async next() {
      const chunk = await from.next();
      if (chunk === null) return null;
      const out = new Uint8Array(chunk.length);
      for (let i = 0; i < chunk.length; i++) {
        out[i] = chunk[i]! + before[at]!;
        before[at] = out[i]!;
        at = at + 1 === distance ? 0 : at + 1;
      }
      return out;
    },
  };
}

const bcj2Chunk = 1 << 16;

async function* bcj2(main: Input, calls: Input, jumps: Input, coder: Input, size: number) {
  const probabilities = new Uint16Array(258).fill(1024);
  const head = await coder.take(5);
  let code = ((head[1]! << 24) | (head[2]! << 16) | (head[3]! << 8) | head[4]!) >>> 0;
  let range = 0xffffffff;
  if (head[0] !== 0) throw new Fault("corrupt");
  let out = new Uint8Array(bcj2Chunk + 4);
  let at = 0;
  let written = 0;
  let before = 0;
  while (written + at < size) {
    if (!(await main.fill(1))) throw new Fault("truncated");
    const { buf, end } = main;
    let { pos } = main;
    let branch = -1;
    const room = Math.min(bcj2Chunk, size - written);
    while (pos < end && at < room) {
      const b = buf[pos++]!;
      out[at++] = b;
      if ((b & 0xfe) === 0xe8 || (before === 0x0f && (b & 0xf0) === 0x80)) {
        branch = b;
        break;
      }
      before = b;
    }
    main.pos = pos;
    if (branch >= 0 && written + at < size) {
      const i = branch === 0xe8 ? before : branch === 0xe9 ? 256 : 257;
      if (range < 0x1000000) {
        range = (range << 8) >>> 0;
        code = ((code << 8) | (await coder.take(1))[0]!) >>> 0;
      }
      const p = probabilities[i]!;
      const bound = (range >>> 11) * p;
      if (code < bound) {
        range = bound;
        probabilities[i] = p + ((2048 - p) >> 5);
        before = branch;
      } else {
        range -= bound;
        code -= bound;
        probabilities[i] = p - (p >> 5);
        const w = await (branch === 0xe8 ? calls : jumps).take(4);
        const source = (w[0]! << 24) | (w[1]! << 16) | (w[2]! << 8) | w[3]!;
        const target = source - (written + at + 4);
        for (let k = 0; k < 4 && written + at < size; k++) out[at++] = target >>> (8 * k);
        before = target >>> 24;
      }
    }
    if (at >= bcj2Chunk) {
      yield out.subarray(0, at);
      written += at;
      out = new Uint8Array(bcj2Chunk + 4);
      at = 0;
    }
  }
  if (at > 0) yield out.subarray(0, at);
}

/** Joins the four streams an x86 program of `size` bytes was parted into. */
export function undoBcj2(streams: readonly [Input, Input, Input, Input], size: number): ByteStream {
  return streamOf(bcj2(...streams, size));
}
