// UTF-8 through the runtime's own coders, reached by their shape since the package compiles without the runtime's types.
const platform = globalThis as unknown as {
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly TextDecoder: new (label: string, options: object) => { decode(bytes: Uint8Array): string };
};

export const utf8 = (text: string): Uint8Array => new platform.TextEncoder().encode(text);

/** The text of bytes, or `null` for bytes that are not UTF-8. */
export function fromUtf8(bytes: Uint8Array): string | null {
  try {
    return new platform.TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** The bytes a text takes as UTF-8, counted without making them. */
export function utf8Length(text: string): number {
  let bytes = text.length;
  for (let i = 0; i < text.length; i++) {
    const unit = text.charCodeAt(i);
    // A surrogate pair is two units and four bytes; half of one is written as U+FFFD, three bytes.
    if (unit > 0x7ff) bytes += unit >= 0xd800 && unit <= 0xdbff && isLow(text.charCodeAt(i + 1)) ? (i++, 2) : 2;
    else if (unit > 0x7f) bytes += 1;
  }
  return bytes;
}
const isLow = (unit: number): boolean => unit >= 0xdc00 && unit <= 0xdfff;
