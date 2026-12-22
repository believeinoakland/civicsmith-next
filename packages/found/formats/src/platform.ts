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
  readonly DecompressionStream: new (format: "deflate") => Inflater;
};

type Inflater = {
  readonly readable: {
    getReader(): {
      read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array }>;
      cancel(): Promise<void>;
    };
  };
  readonly writable: {
    getWriter(): { write(chunk: Uint8Array): Promise<void>; close(): Promise<void>; abort(): Promise<void> };
  };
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

/** The bytes a zlib stream unpacks to, as they come, and no more than one piece past `most`; throws where it is none. */
export async function* inflated(packed: AsyncIterable<Uint8Array>, most: number): AsyncGenerator<Uint8Array> {
  const { DecompressionStream } = globals();
  const { readable, writable } = new DecompressionStream("deflate");
  const writer = writable.getWriter();
  const reader = readable.getReader();
  const fed = (async () => {
    for await (const chunk of packed) await writer.write(chunk.slice());
    await writer.close();
  })();
  // A stream that fails, or is left, fails the feeding of it too, which the reading then tells.
  const settled = fed.catch(() => undefined);
  try {
    for (let given = 0; given <= most; ) {
      const { done, value } = await reader.read();
      if (done || value === undefined) return;
      given += value.length;
      yield value;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    await writer.abort().catch(() => undefined);
    await settled;
  }
}
