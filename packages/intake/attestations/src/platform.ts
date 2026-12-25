// What this package uses of the platform beside what it is given at startup: the text encoder and the Ed25519 key
// operations. Workers and Node both provide them on `globalThis`, read at each call.

interface Platform {
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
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

export const utf8 = (text: string): Uint8Array => new (platform().TextEncoder)().encode(text);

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
