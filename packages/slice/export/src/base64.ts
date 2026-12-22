// Base64 written and read here, since the package compiles without the platform's types and is checked with outside it.

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const CODES = Uint8Array.from(ALPHABET, (digit) => digit.charCodeAt(0));
const PADDING = 61;
// How many characters are made into text at once: a call takes only so many arguments.
const AT_ONCE = 8192;

const NONE = 255;
const DIGITS = new Uint8Array(128).fill(NONE);
for (const [value, code] of CODES.entries()) DIGITS[code] = value;

/** The bytes as padded base64. */
export function toBase64(bytes: Uint8Array): string {
  const codes = new Uint8Array(Math.ceil(bytes.length / 3) * 4).fill(PADDING);
  const code = (sextet: number): number => CODES[sextet & 63] ?? PADDING;
  for (let from = 0, to = 0; from < bytes.length; from += 3, to += 4) {
    const second = bytes[from + 1];
    const third = bytes[from + 2];
    const held = ((bytes[from] ?? 0) << 16) | ((second ?? 0) << 8) | (third ?? 0);
    codes[to] = code(held >> 18);
    codes[to + 1] = code(held >> 12);
    if (second !== undefined) codes[to + 2] = code(held >> 6);
    if (third !== undefined) codes[to + 3] = code(held);
  }
  const text: string[] = [];
  for (let at = 0; at < codes.length; at += AT_ONCE)
    text.push(String.fromCharCode(...codes.subarray(at, at + AT_ONCE)));
  return text.join("");
}

/** The bytes a text spells exactly as `toBase64` writes them, or `null` where it is no such text. */
export function fromBase64(text: string): Uint8Array | null {
  if (text.length % 4 !== 0) return null;
  const padding = text.endsWith("==") ? 2 : text.endsWith("=") ? 1 : 0;
  const digits = text.length - padding;
  const bytes = new Uint8Array((text.length / 4) * 3 - padding);
  let held = 0;
  let bits = 0;
  let to = 0;
  for (let at = 0; at < digits; at++) {
    const digit = DIGITS[text.charCodeAt(at)] ?? NONE;
    if (digit === NONE) return null;
    held = ((held << 6) | digit) & 0xffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[to++] = held >> bits;
    }
  }
  // Bits left over are of no byte: bytes have one spelling only.
  return (held & ((1 << bits) - 1)) === 0 ? bytes : null;
}
