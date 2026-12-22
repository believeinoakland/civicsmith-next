// UTF-8 through the runtime's own coders, reached by their shape since the package compiles without the runtime's types.
const platform = globalThis as unknown as {
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly TextDecoder: new (label: string, options: object) => { decode(bytes: Uint8Array): string };
};

export const utf8 = (text: string): Uint8Array => new platform.TextEncoder().encode(text);

/** The text of bytes that are whole characters. A mark at the start is one of the text's own characters. */
export const fromUtf8 = (bytes: Uint8Array): string =>
  new platform.TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
