// The platform's inflater, streams, digest and text decoder, typed for the few calls this package makes. Workers and
// Node both provide them as globals; the foundations compile without either's types, so the subset is declared here
// and read from `globalThis`. Every inflater and stream is made for its one call.

type ReadResult =
  { readonly done: true; readonly value?: undefined } | { readonly done: false; readonly value: Uint8Array };

interface Reader {
  read(): Promise<ReadResult>;
  cancel(): Promise<void>;
}

interface Readable {
  getReader(): Reader;
  pipeThrough(transform: { readonly readable: Readable; readonly writable: unknown }): Readable;
}

interface PullController {
  enqueue(chunk: Uint8Array): void;
  close(): void;
}

type Globals = {
  readonly DecompressionStream: new (
    format: "deflate" | "deflate-raw",
  ) => { readonly readable: Readable; readonly writable: unknown };
  readonly ReadableStream: new (source: { pull(controller: PullController): void }) => Readable;
  readonly TextDecoder: new (
    label: string,
    options?: { readonly fatal?: boolean },
  ) => { decode(u8: Uint8Array): string };
  readonly crypto: { readonly subtle: { digest(algorithm: "SHA-256", data: Uint8Array): Promise<ArrayBuffer> } };
};

const globals = (): Globals => globalThis as unknown as Globals;

/** A reader of `u8` inflated by the platform as `format` (zlib or raw deflate). */
export function inflatingReader(u8: Uint8Array, format: "deflate" | "deflate-raw"): Reader {
  const g = globals();
  let given = false;
  const source = new g.ReadableStream({
    pull(controller) {
      if (given) controller.close();
      else {
        given = true;
        controller.enqueue(u8);
      }
    },
  });
  return source.pipeThrough(new g.DecompressionStream(format)).getReader();
}

/** The SHA-256 of `bytes` by the platform's WebCrypto. */
export async function sha256Digest(bytes: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await globals().crypto.subtle.digest("SHA-256", bytes));
}

/** `bytes` decoded by the platform as `label`, failing on a malformed sequence; throws as the platform does. */
export function decodeStrict(bytes: Uint8Array, label: string): string {
  const g = globals();
  return new g.TextDecoder(label, { fatal: true }).decode(bytes);
}
