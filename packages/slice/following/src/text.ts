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
