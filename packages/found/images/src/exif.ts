// The EXIF Orientation, read once for every item that applies or keeps it, so the picture a member marks, the cover
// laid on it and the copy written back agree on how it is displayed. It is read as Pillow reads it for
// `exif_transpose`: IFD0's tag 0x0112, the entry's first value of any integer type (BYTE, SHORT, LONG, SSHORT, SLONG),
// inline or at its offset; anything that cannot be read so is 1.

// The byte size of each TIFF integer type an Orientation may be stored as.
const TIFF_INT: Readonly<Record<number, number>> = { 1: 1, 3: 2, 4: 4, 8: 2, 9: 4 };

/** The Orientation (1 to 8) in a TIFF-structured EXIF block; 1 when absent or unreadable. */
export function orientationOf(t: Uint8Array | null): number {
  if (!t || t.length < 8) return 1;
  const le = t[0] === 0x49 && t[1] === 0x49;
  if (!le && !(t[0] === 0x4d && t[1] === 0x4d)) return 1;
  const dv = new DataView(t.buffer, t.byteOffset, t.byteLength);
  const u16 = (o: number): number => dv.getUint16(o, le);
  const u32 = (o: number): number => dv.getUint32(o, le);
  if (u16(2) !== 42) return 1;
  const ifd = u32(4);
  if (ifd + 2 > t.length) return 1;
  const n = u16(ifd);
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + i * 12;
    if (e + 12 > t.length) return 1;
    if (u16(e) !== 0x0112) continue;
    const size = TIFF_INT[u16(e + 2)];
    const count = u32(e + 4);
    if (!size || count < 1) return 1;
    const at = size * count <= 4 ? e + 8 : u32(e + 8);
    if (at + size > t.length) return 1;
    const v = size === 1 ? t[at]! : size === 2 ? u16(at) : u32(at);
    return v >= 1 && v <= 8 ? v : 1;
  }
  return 1;
}

/** The Orientation in a PNG's first eXIf chunk, wherever it stands; 1 when there is none. The walk ends at IEND or
 *  at a chunk that runs past the data. */
export function pngOrientation(b: Uint8Array): number {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let p = 8;
  while (p + 12 <= b.length) {
    const len = dv.getUint32(p);
    const type = String.fromCharCode(b[p + 4]!, b[p + 5]!, b[p + 6]!, b[p + 7]!);
    if (p + 12 + len > b.length || type === "IEND") return 1;
    if (type === "eXIf") return orientationOf(b.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  return 1;
}

/** The Orientation in a JPEG's first EXIF APP1 before the scan, bytes between markers skipped as Pillow skips them;
 *  1 when there is none. */
export function jpegOrientation(d: Uint8Array): number {
  let p = 2;
  while (p + 4 <= d.length) {
    while (p < d.length && d[p] !== 0xff) p++;
    while (p < d.length && d[p] === 0xff) p++;
    if (p + 2 >= d.length) return 1;
    const m = d[p++]!;
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) continue;
    if (m === 0xd9 || m === 0xda) return 1;
    const len = (d[p]! << 8) | d[p + 1]!;
    if (
      m === 0xe1 &&
      len >= 8 &&
      d[p + 2] === 0x45 &&
      d[p + 3] === 0x78 &&
      d[p + 4] === 0x69 &&
      d[p + 5] === 0x66 &&
      d[p + 6] === 0 &&
      d[p + 7] === 0
    )
      return orientationOf(d.subarray(p + 8, Math.min(d.length, p + len)));
    p += len;
  }
  return 1;
}
