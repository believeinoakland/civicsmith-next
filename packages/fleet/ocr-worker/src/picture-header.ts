// What a capture is, read from its first bytes.

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const isPng = (b: Uint8Array): boolean => PNG.every((v, i) => b[i] === v);

/** Whether the bytes open as a JPEG or a PNG does. */
export const isPicture = (b: Uint8Array): boolean => isPng(b) || (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff);

/** Whether the bytes open as a PDF does: its signature and version in the first 1,024 of them. */
export const isPdf = (b: Uint8Array): boolean =>
  /%PDF-\d\.\d/.test(new TextDecoder("latin1").decode(b.subarray(0, 1024)));
