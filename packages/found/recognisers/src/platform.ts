// The platform's text encoding and decoding, typed for the few calls this package makes. Workers and Node both provide
// them as globals; the foundations compile without either's types, so the subset is declared here and read from
// `globalThis`. An encoder, and a decoder made without streaming, hold no state between calls.

interface Encoder {
  encode(input: string): Uint8Array;
}

interface Decoder {
  decode(input?: Uint8Array): string;
}

type Globals = {
  readonly TextEncoder: new () => Encoder;
  readonly TextDecoder: new (label?: string, options?: { readonly fatal?: boolean }) => Decoder;
};

const globals = (): Globals => globalThis as unknown as Globals;

/** The UTF-8 bytes of `text`. */
export function utf8(text: string): Uint8Array {
  const TextEncoder = globals().TextEncoder;
  return new TextEncoder().encode(text);
}

/** `bytes` read as UTF-8, an invalid sequence read as U+FFFD. */
export function fromUtf8(bytes: Uint8Array): string {
  const TextDecoder = globals().TextDecoder;
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}
