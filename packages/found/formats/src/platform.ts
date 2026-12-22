// The platform's text decoding and encoding, typed for the few calls this package makes. Workers and Node both provide
// them as globals; the foundations compile without either's types, so the subset is declared here and read from
// `globalThis`. A decoder made without streaming holds no state between calls.

/** A text decoder for one encoding, as the platform's `TextDecoder` is. */
export interface Decoder {
  readonly encoding: string;
  decode(input?: Uint8Array, options?: { readonly stream?: boolean }): string;
}

type Unpacker = {
  readonly readable: { getReader(): { read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array }> } };
  readonly writable: { getWriter(): { write(bytes: Uint8Array): Promise<void>; close(): Promise<void> } };
};

type Globals = {
  readonly DecompressionStream: new (format: "deflate") => Unpacker;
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

/** Unpacks zlib's form of deflated bytes as they come, giving what they were to `take`. `end` answers whether they were
 * whole; bytes that are not zlib's, and a `take` that throws, end it. */
export function unpacker(take: (bytes: Uint8Array) => void | Promise<void>): {
  bytes(packed: Uint8Array): Promise<void>;
  end(): Promise<boolean>;
} {
  const DecompressionStream = globals().DecompressionStream;
  const stream = new DecompressionStream("deflate");
  const writer = stream.writable.getWriter();
  const reader = stream.readable.getReader();
  let sound = true;
  const guarded = (work: Promise<void>): Promise<void> =>
    work.catch(() => {
      sound = false;
    });
  const reading = guarded(
    (async () => {
      for (;;) {
        const { done, value } = await reader.read();
        if (done || value === undefined) return;
        await take(value);
      }
    })(),
  );
  return {
    // The end of the reading is awaited too: once it has failed, nothing takes what is written.
    bytes: (packed) => (sound ? Promise.race([guarded(writer.write(packed)), reading]) : Promise.resolve()),
    async end() {
      if (sound) await Promise.race([guarded(writer.close()), reading]);
      await reading;
      return sound;
    },
  };
}
