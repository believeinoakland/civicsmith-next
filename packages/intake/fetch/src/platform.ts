// What fetch uses of the platform beside what it is given at startup: the address parser, the text codecs, the timers
// and the Ed25519 key operations. Workers and Node both provide them on `globalThis`, read at each call.

/** An address as the platform's parser reads it. */
export interface ParsedAddress {
  readonly protocol: string;
  readonly hostname: string;
  readonly port: string;
  readonly origin: string;
  readonly href: string;
  readonly pathname: string;
  username: string;
  password: string;
  search: string;
  hash: string;
  toString(): string;
}

interface Platform {
  readonly URL: new (text: string, base?: string) => ParsedAddress;
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly TextDecoder: new (label: "utf-8") => { decode(bytes: Uint8Array): string };
  readonly setTimeout: (callback: () => void, milliseconds: number) => unknown;
  readonly clearTimeout: (handle: unknown) => void;
  readonly btoa: (binary: string) => string;
  readonly atob: (text: string) => string;
  readonly crypto: {
    readonly subtle: {
      importKey(
        format: "pkcs8",
        key: Uint8Array,
        algorithm: { readonly name: "Ed25519" },
        extractable: true,
        usages: readonly ["sign"],
      ): Promise<object>;
      exportKey(format: "jwk", key: object): Promise<{ readonly x?: string }>;
      sign(algorithm: { readonly name: "Ed25519" }, key: object, data: Uint8Array): Promise<ArrayBuffer>;
      digest(algorithm: "SHA-512", data: Uint8Array): Promise<ArrayBuffer>;
    };
  };
}

export const platform = (): Platform => globalThis as unknown as Platform;

/** An address parsed, relative to a base where one is given; `null` for text that is none. */
export function parseAddress(text: string, base?: string): ParsedAddress | null {
  try {
    return base === undefined ? new (platform().URL)(text) : new (platform().URL)(text, base);
  } catch {
    return null;
  }
}

export const utf8 = (text: string): Uint8Array => new (platform().TextEncoder)().encode(text);
export const textOf = (bytes: Uint8Array): string => new (platform().TextDecoder)("utf-8").decode(bytes);

/** Waits so many milliseconds; none for zero. */
export const sleep = (milliseconds: number): Promise<void> =>
  milliseconds <= 0
    ? Promise.resolve()
    : new Promise((resolve) => void platform().setTimeout(() => resolve(), milliseconds));

const CHUNK = 0x8000;

export function base64Of(bytes: Uint8Array): string {
  let binary = "";
  for (let at = 0; at < bytes.length; at += CHUNK) binary += String.fromCharCode(...bytes.subarray(at, at + CHUNK));
  return platform().btoa(binary);
}

/** The bytes a base64 text spells, or `null` where it spells none. */
export function bytesOf(base64: string): Uint8Array | null {
  try {
    const binary = platform().atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let at = 0; at < binary.length; at++) bytes[at] = binary.charCodeAt(at);
    return bytes;
  } catch {
    return null;
  }
}
