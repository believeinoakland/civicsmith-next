// The runtime's own Web Crypto and its two text helpers, typed for the few calls this package makes. A browser, Workers
// and Node all have them as globals; the foundations compile without any one's types, so the subset is declared here.
// They are read at each call and never held, so a browser that lacks one is met where it is used.

/** An opaque key the runtime holds. */
export interface RuntimeKey {
  readonly type: string;
}

interface Gcm {
  readonly name: "AES-GCM";
  readonly iv: Uint8Array;
  readonly additionalData: Uint8Array;
}

type Derived =
  | { readonly name: "PBKDF2"; readonly hash: "SHA-256"; readonly salt: Uint8Array; readonly iterations: number }
  | { readonly name: "HKDF"; readonly hash: "SHA-256"; readonly salt: Uint8Array; readonly info: Uint8Array }
  | { readonly name: "X25519"; readonly public: RuntimeKey };

interface Subtle {
  importKey(
    format: "raw" | "pkcs8",
    bytes: Uint8Array,
    algorithm: "PBKDF2" | "HKDF" | "X25519" | "AES-GCM",
    extractable: false,
    usages: readonly ("deriveBits" | "encrypt" | "decrypt")[],
  ): Promise<RuntimeKey>;
  deriveBits(how: Derived, key: RuntimeKey, bits: number): Promise<ArrayBuffer>;
  encrypt(how: Gcm, key: RuntimeKey, bytes: Uint8Array): Promise<ArrayBuffer>;
  decrypt(how: Gcm, key: RuntimeKey, bytes: Uint8Array): Promise<ArrayBuffer>;
}

interface Runtime {
  readonly crypto: { readonly subtle: Subtle };
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  btoa(bytes: string): string;
  atob(text: string): string;
}

const runtime = globalThis as unknown as Runtime;

export const subtle = (): Subtle => runtime.crypto.subtle;

export const utf8 = (text: string): Uint8Array => new runtime.TextEncoder().encode(text);

/** Base64url without padding. */
export const toText = (bytes: Uint8Array): string =>
  runtime
    .btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");

/** The bytes of a text already known to be base64url without padding. */
export const fromText = (text: string): Uint8Array =>
  Uint8Array.from(runtime.atob(text.replace(/-/g, "+").replace(/_/g, "/")), (one) => one.charCodeAt(0));

export function joined(...parts: readonly Uint8Array[]): Uint8Array {
  const all = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}
