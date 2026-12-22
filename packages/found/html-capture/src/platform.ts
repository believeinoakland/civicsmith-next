// The platform's URL parser and UTF-8 codec, typed for the few calls this package makes. Workers and Node both provide
// them as globals; a foundation compiles without either's types, so the subset is declared here.

/** A parsed URL, as the platform's `URL` is. */
export interface ParsedUrl {
  hash: string;
  protocol: string;
  hostname: string;
  port: string;
  search: string;
  toString(): string;
}

type Globals = {
  readonly URL: new (address: string, base?: string) => ParsedUrl;
  readonly TextDecoder: new (
    label?: string,
    options?: { readonly fatal?: boolean },
  ) => {
    decode(input?: Uint8Array): string;
  };
};

const globals = (): Globals => globalThis as unknown as Globals;

/** `address` parsed against `base`, or null where it does not parse. */
export function parseUrl(address: string, base?: string): ParsedUrl | null {
  try {
    const U = globals().URL;
    return base === undefined ? new U(address) : new U(address, base);
  } catch {
    return null;
  }
}

/** `bytes` decoded as UTF-8, a malformed sequence becoming U+FFFD. */
export function utf8Text(bytes: Uint8Array): string {
  const D = globals().TextDecoder;
  return new D("utf-8", { fatal: false }).decode(bytes);
}

/** How many bytes `text` takes in UTF-8, a lone surrogate counted as the three bytes of U+FFFD. */
export function utf8Length(text: string): number {
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < text.length) {
      const d = text.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) {
        n += 4;
        i++;
      } else n += 3;
    } else n += 3;
  }
  return n;
}
