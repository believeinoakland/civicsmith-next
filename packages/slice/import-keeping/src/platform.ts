// The runtime's own readers of text and addresses, reached by their shape since the package compiles without the
// runtime's types.
type Address = {
  readonly href: string;
  readonly host: string;
  readonly pathname: string;
  readonly search: string;
};
const platform = globalThis as unknown as {
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly TextDecoder: new (label: string, options: object) => { decode(bytes: Uint8Array): string };
  readonly URL: new (address: string, base?: string) => Address;
};

export const utf8 = (text: string): Uint8Array => new platform.TextEncoder().encode(text);

/** The text of bytes, or `null` for bytes that are not UTF-8. A mark at the start is one of the text's own characters. */
export function textOf(bytes: Uint8Array): string | null {
  try {
    return new platform.TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** The parts of an address that was read as one. */
export const partsOf = (address: string, base?: string): Address => new platform.URL(address, base);
