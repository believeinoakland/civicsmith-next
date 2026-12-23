// Bytes read as text by the platform's own decoder, which Workers and Node both provide on `globalThis`.

export interface Decoder {
  decode(bytes: Uint8Array, options?: { readonly stream: boolean }): string;
}

const platform = globalThis as unknown as {
  readonly TextDecoder: new (label?: string, options?: { readonly fatal: boolean }) => Decoder;
};

/** A decoder of the encoding named; it throws for one the platform does not know, and, where `fatal`, at bytes that are
 *  not of it. */
export const decoderOf = (encoding = "utf-8", fatal = false): Decoder => new platform.TextDecoder(encoding, { fatal });

const Base = globalThis as unknown as {
  readonly btoa: (text: string) => string;
  readonly atob: (text: string) => string;
};

/** Bytes as text that a row can hold, and back. */
export function base64(bytes: Uint8Array): string {
  let text = "";
  for (let at = 0; at < bytes.length; at += 32_768) text += String.fromCharCode(...bytes.subarray(at, at + 32_768));
  return Base.btoa(text);
}
export const fromBase64 = (text: string): Uint8Array => Uint8Array.from(Base.atob(text), (one) => one.charCodeAt(0));
