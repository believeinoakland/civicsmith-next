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

interface P256 {
  readonly name: "ECDSA";
  readonly namedCurve: "P-256";
}

interface Es256 {
  readonly name: "ECDSA";
  readonly hash: "SHA-256";
}

// canon:h0xddj — An installed copy only verifies a release's signature and carries no way to sign one
/** Digest, key import for verifying, and verify: no signing operation is declared, so none can be called. */
interface Subtle {
  digest(algorithm: "SHA-256" | "SHA-512", data: ArrayBuffer | ArrayBufferView): Promise<ArrayBuffer>;
  importKey(
    format: "raw",
    keyData: Uint8Array,
    algorithm: Ed25519 | P256,
    extractable: boolean,
    usages: readonly "verify"[],
  ): Promise<PlatformKey>;
  verify(algorithm: Ed25519 | Es256, key: PlatformKey, signature: Uint8Array, data: Uint8Array): Promise<boolean>;
}

/** The platform's SubtleCrypto. */
export function subtle(): Subtle {
  return (globalThis as unknown as { readonly crypto: { readonly subtle: Subtle } }).crypto.subtle;
}

export const ED25519: Ed25519 = { name: "Ed25519" };
export const P256: P256 = { name: "ECDSA", namedCurve: "P-256" };
export const ES256: Es256 = { name: "ECDSA", hash: "SHA-256" };
