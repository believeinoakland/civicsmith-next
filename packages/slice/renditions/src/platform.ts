// What the platform offers beyond the language, in the few shapes used here: this package is compiled without the
// Workers types.
type Readable = { getReader(): { read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array }> } };
type Writable = { getWriter(): { write(chunk: Uint8Array): Promise<void>; close(): Promise<void> } };
type Platform = {
  readonly TextEncoder: new () => { encode(input: string): Uint8Array };
  readonly CompressionStream: new (format: "deflate") => { readonly readable: Readable; readonly writable: Writable };
};
const platform = (): Platform => globalThis as unknown as Platform;

export const utf8 = (text: string): Uint8Array => {
  const { TextEncoder } = platform();
  return new TextEncoder().encode(text);
};

export function joinedBytes(parts: readonly Uint8Array[]): Uint8Array {
  const all = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}

/** Bytes packed as a zlib stream. */
export async function deflated(bytes: Uint8Array): Promise<Uint8Array> {
  const { CompressionStream } = platform();
  const { readable, writable } = new CompressionStream("deflate");
  const writer = writable.getWriter();
  const written = writer.write(bytes).then(() => writer.close());
  const reader = readable.getReader();
  const parts: Uint8Array[] = [];
  for (let read = await reader.read(); !read.done; read = await reader.read())
    parts.push(read.value ?? new Uint8Array());
  await written;
  return joinedBytes(parts);
}
