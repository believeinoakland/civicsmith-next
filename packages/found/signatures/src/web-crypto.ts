// The platform's WebCrypto, typed for the few calls this package makes. Workers and Node both provide it as
// `globalThis.crypto`; the foundations compile without either's types, so the subset is declared here. It is read at
// each call, never held, so a runtime that lacks Ed25519 is met where the key is imported.

/** An opaque key the platform holds. */
export interface PlatformKey {
  readonly type: string;
}

interface Ed25519 {
  readonly name: "Ed25519";
}

interface Subtle {
  digest(algorithm: "SHA-256" | "SHA-512", data: ArrayBuffer | ArrayBufferView): Promise<ArrayBuffer>;
  importKey(
    format: "raw" | "pkcs8",
    keyData: Uint8Array,
    algorithm: Ed25519,
    extractable: boolean,
    usages: readonly ("sign" | "verify")[],
  ): Promise<PlatformKey>;
  exportKey(format: "jwk", key: PlatformKey): Promise<{ readonly x?: string }>;
  sign(algorithm: Ed25519, key: PlatformKey, data: Uint8Array): Promise<ArrayBuffer>;
  verify(algorithm: Ed25519, key: PlatformKey, signature: Uint8Array, data: Uint8Array): Promise<boolean>;
}

/** The platform's SubtleCrypto. */
export function subtle(): Subtle {
  return (globalThis as unknown as { readonly crypto: { readonly subtle: Subtle } }).crypto.subtle;
}

export const ED25519: Ed25519 = { name: "Ed25519" };
