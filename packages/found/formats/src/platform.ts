// The platform's text decoding and encoding, typed for the few calls this package makes. Workers and Node both provide
// them as globals; the foundations compile without either's types, so the subset is declared here and read from
// `globalThis`. A decoder made without streaming holds no state between calls.

/** A text decoder for one encoding, as the platform's `TextDecoder` is. */
export interface Decoder {
  readonly encoding: string;
  decode(input?: Uint8Array, options?: { readonly stream?: boolean }): string;
}

type Globals = {
  readonly TextDecoder: new (
    label?: string,
    options?: { readonly fatal?: boolean; readonly ignoreBOM?: boolean },
  ) => Decoder;
  readonly TextEncoder: new () => { encode(input: string): Uint8Array };
};

const globals = (): Globals => globalThis as unknown as Globals;

/** A decoder for `label`, or null when the platform does not know the label. */
export function decoder(label: string, fatal = false): Decoder | null {
  try {
    const TextDecoder = globals().TextDecoder;
    return new TextDecoder(label, { fatal, ignoreBOM: true });
  } catch {
    return null;
  }
}

/** The UTF-8 bytes of `text`. */
export function utf8(text: string): Uint8Array {
  const TextEncoder = globals().TextEncoder;
  return new TextEncoder().encode(text);
}
