// The SSH wire format's strings, each its length as a big-endian uint32 and then its bytes.

class Truncated extends Error {}

/** A reader of the wire format; it throws Truncated past the end, which `reading` answers as null. */
export class WireReader {
  private at = 0;
  private readonly buf: Uint8Array;
  constructor(buf: Uint8Array) {
    this.buf = buf;
  }
  bytes(n: number): Uint8Array {
    if (this.at + n > this.buf.length) throw new Truncated();
    const v = this.buf.slice(this.at, this.at + n);
    this.at += n;
    return v;
  }
  u32(): number {
    const b = this.bytes(4);
    return (((b[0] ?? 0) << 24) | ((b[1] ?? 0) << 16) | ((b[2] ?? 0) << 8) | (b[3] ?? 0)) >>> 0;
  }
  str(): Uint8Array {
    return this.bytes(this.u32());
  }
  get ended(): boolean {
    return this.at === this.buf.length;
  }
}

/** What `read` makes of the bytes, or null when they end too soon. */
export function reading<T>(bytes: Uint8Array, read: (r: WireReader) => T | null): T | null {
  try {
    return read(new WireReader(bytes));
  } catch (e) {
    if (e instanceof Truncated) return null;
    throw e;
  }
}

/** A number as the wire holds it: big-endian, of four bytes. */
export function wireNumber(n: number): Uint8Array {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, n);
  return out;
}

export function wireString(bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(4 + bytes.length);
  out.set(wireNumber(bytes.length));
  out.set(bytes, 4);
  return out;
}
