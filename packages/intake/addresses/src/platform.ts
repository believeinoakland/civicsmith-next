// The platform's address parser. Workers and Node both provide it on `globalThis`, read at each call.

/** An address as the platform's parser reads it. */
export interface ParsedAddress {
  readonly protocol: string;
  readonly hostname: string;
  readonly port: string;
  readonly pathname: string;
  readonly search: string;
}

/** An address parsed; `null` for text that is none. */
export function parseAddress(text: string): ParsedAddress | null {
  const { URL } = globalThis as unknown as { readonly URL: new (text: string) => ParsedAddress };
  try {
    return new URL(text);
  } catch {
    return null;
  }
}
