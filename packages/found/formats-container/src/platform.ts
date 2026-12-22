// The platform's text decoding, raw inflation, streams and digests, typed for the few calls this package makes.
// Workers and Node both provide them as globals; the foundations compile without either's types, so the subset is
// declared here and read from `globalThis`. Text decoders made without streaming hold no state between calls, so a
// module may keep them; every inflater, stream and digest is made for its one call.

/** A text decoder for one encoding, as the platform's `TextDecoder` is. */
export interface Decoder {
  readonly encoding: string;
  decode(input?: Uint8Array, options?: { readonly stream?: boolean }): string;
}

/** A stream reader's one read. */
export type ReadResult<T> =
  { readonly done: true; readonly value?: undefined } | { readonly done: false; readonly value: T };

/** The reading end of a platform stream. */
export interface StreamReader<T> {
  read(): Promise<ReadResult<T>>;
  cancel(): Promise<void>;
}

/** The writing end of a platform stream. */
export interface StreamWriter<T> {
  write(chunk: T): Promise<void>;
  close(): Promise<void>;
  abort(reason?: unknown): Promise<void>;
}

/** A platform `ReadableStream`, as far as this package uses one. */
export interface Readable<T> {
  getReader(): StreamReader<T>;
  pipeThrough<U>(transform: { readonly readable: Readable<U>; readonly writable: Writable<T> }): Readable<U>;
}

/** A platform `WritableStream`, as far as this package uses one. */
export interface Writable<T> {
  getWriter(): StreamWriter<T>;
}

/** The controller a pulled stream fills. */
export interface PullController<T> {
  enqueue(chunk: T): void;
  close(): void;
}

/** The platform's raw-deflate decompressor: bytes in, bytes out. */
export interface Inflater {
  readonly readable: Readable<Uint8Array>;
  readonly writable: Writable<Uint8Array>;
}

/** The host's streaming digest (Workers' `crypto.DigestStream`), where it has one. */
export interface DigestStream extends Writable<Uint8Array> {
  readonly digest: Promise<ArrayBuffer>;
}

type Globals = {
  readonly TextDecoder: new (
    label?: string,
    options?: { readonly fatal?: boolean; readonly ignoreBOM?: boolean },
  ) => Decoder;
  readonly DecompressionStream: new (format: "deflate-raw") => Inflater;
  readonly ReadableStream: new <T>(source: { pull(controller: PullController<T>): void }) => Readable<T>;
  readonly crypto: {
    readonly subtle: { digest(algorithm: "SHA-256", data: Uint8Array): Promise<ArrayBuffer> };
    readonly DigestStream?: new (algorithm: "SHA-256") => DigestStream;
  };
};

const globals = (): Globals => globalThis as unknown as Globals;

/** A decoder for `label`; throws when the platform does not know the label, as the platform's constructor does.
 * `keepsMark` leaves a byte order mark in the text rather than drop it. */
export function decoder(label: string, fatal = false, keepsMark = false): Decoder {
  const TextDecoder = globals().TextDecoder;
  return new TextDecoder(label, { fatal, ignoreBOM: keepsMark });
}

/** A new raw-deflate decompressor. */
export function inflater(): Inflater {
  const DecompressionStream = globals().DecompressionStream;
  return new DecompressionStream("deflate-raw");
}

/** A stream that hands out what `next` gives each time it is pulled, and closes when `next` gives null. */
export function pulledStream(next: () => Uint8Array | null): Readable<Uint8Array> {
  const ReadableStream = globals().ReadableStream;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      const chunk = next();
      if (chunk === null) controller.close();
      else controller.enqueue(chunk);
    },
  });
}

/** The SHA-256 of `bytes` by the platform's WebCrypto. */
export async function sha256Digest(bytes: Uint8Array): Promise<ArrayBuffer> {
  return globals().crypto.subtle.digest("SHA-256", bytes);
}

/** The host's streaming SHA-256, or null where it has none. */
export function digestStream(): DigestStream | null {
  const DigestStream = globals().crypto?.DigestStream;
  return typeof DigestStream === "function" ? new DigestStream("SHA-256") : null;
}
