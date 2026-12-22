// The platform's UTF-8, typed here since the package compiles without the platform's types.

declare const TextEncoder: new () => { encode(text: string): Uint8Array };
declare const TextDecoder: new (
  label: "utf-8",
  options: { readonly fatal: true; readonly ignoreBOM: true },
) => { decode(bytes: Uint8Array): string };

export const toUtf8 = (text: string): Uint8Array => new TextEncoder().encode(text);

/** The text whose UTF-8 these bytes are, or `null` where they are none's. A mark at the start is kept as a character of
 *  the text, so a text read here is the bytes and nothing is passed over. */
export function fromUtf8(bytes: Uint8Array): string | null {
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return null;
  }
}
