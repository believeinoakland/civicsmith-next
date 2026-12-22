// The platform's compression streams, digests and text codecs, typed for the few calls this package makes. Workers
// and Node both provide them as globals; the foundations compile without either's types, so the subset is declared
// here and read from `globalThis`. Every stream and digest is made for its one call.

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

/** A platform transform stream of bytes, as far as this package uses one. */
export interface ByteTransform {
  readonly readable: { getReader(): StreamReader<Uint8Array> };
  readonly writable: { getWriter(): StreamWriter<Uint8Array> };
}

/** The formats the platform's compression streams take. */
export type CompressionFormat = "deflate" | "deflate-raw" | "gzip";

/** A text decoder, as the platform's `TextDecoder` is. */
export interface Decoder {
  decode(input?: Uint8Array): string;
}

type Globals = {
  readonly CompressionStream: new (format: CompressionFormat) => ByteTransform;
  readonly DecompressionStream: new (format: CompressionFormat) => ByteTransform;
  readonly TextDecoder: new (label?: string, options?: { readonly fatal?: boolean }) => Decoder;
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly crypto: { readonly subtle: { digest(algorithm: "SHA-256", data: Uint8Array): Promise<ArrayBuffer> } };
};

const globals = (): Globals => globalThis as unknown as Globals;

/** A new compressor for `format`. */
export function compressor(format: CompressionFormat): ByteTransform {
  const CompressionStream = globals().CompressionStream;
  return new CompressionStream(format);
}

/** A new decompressor for `format`. */
export function decompressor(format: CompressionFormat): ByteTransform {
  const DecompressionStream = globals().DecompressionStream;
  return new DecompressionStream(format);
}

/** A decoder for `label`; throws when the platform does not know the label, or, when `fatal`, on a malformed input. */
export function decoder(label: string, fatal = false): Decoder {
  const TextDecoder = globals().TextDecoder;
  return new TextDecoder(label, { fatal });
}

/** The UTF-8 bytes of `text`. */
export function utf8(text: string): Uint8Array {
  const TextEncoder = globals().TextEncoder;
  return new TextEncoder().encode(text);
}

/** The SHA-256 of `bytes` by the platform's WebCrypto. */
export async function sha256(bytes: Uint8Array): Promise<ArrayBuffer> {
  return globals().crypto.subtle.digest("SHA-256", bytes);
}
