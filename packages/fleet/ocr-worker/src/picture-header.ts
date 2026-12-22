// Whether a capture is a picture file, and the size its header states, read from its first bytes.

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const isPng = (b: Uint8Array): boolean => PNG.every((v, i) => b[i] === v);

/** Whether the bytes open as a JPEG or a PNG does. */
export const isPicture = (b: Uint8Array): boolean => isPng(b) || (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff);

/** The size a picture's header states, or null when it is not in the bytes given; the picture's decoder judges the
 *  whole of it either way. */
export function pictureSize(b: Uint8Array): { readonly width: number; readonly height: number } | null {
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (isPng(b)) return b.length >= 24 ? { width: view.getUint32(16), height: view.getUint32(20) } : null;
  // A JPEG's frame header follows its application segments.
  let at = 2;
  while (at + 9 <= b.length && b[at] === 0xff) {
    const marker = b[at + 1]!;
    if (marker === 0xff) {
      at++;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) return null;
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
      return { width: view.getUint16(at + 7), height: view.getUint16(at + 5) };
    at += 2 + view.getUint16(at + 2);
  }
  return null;
}
