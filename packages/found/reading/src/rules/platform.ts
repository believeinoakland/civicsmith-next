// The platform's text encoding and digest, typed for the few calls this package makes. Workers and Node both provide
// them as globals; the foundations compile without either's types, so the subset is declared here and read from
// `globalThis`.

import type { Sha256Hex } from "@civicsmith/found-formats-container";

type Globals = {
  readonly TextEncoder: new () => { encode(input: string): Uint8Array };
  readonly crypto: { readonly subtle: { digest(algorithm: "SHA-256", data: Uint8Array): Promise<ArrayBuffer> } };
};

const globals = (): Globals => globalThis as unknown as Globals;

/** The SHA-256 of a text's UTF-8 bytes, in lower-case hexadecimal. */
export async function textSha256(text: string): Promise<Sha256Hex> {
  const { TextEncoder, crypto } = globals();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("") as Sha256Hex;
}
