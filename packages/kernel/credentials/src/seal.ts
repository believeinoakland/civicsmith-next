// How an outside secret is sealed: AES-256-GCM through the platform's WebCrypto, under a key derived for each keeping
// package from the one the composition root binds, with the row the sealed text stands in as additional data, so what
// is sealed opens only under that key, for that package and in that row.
import type { Randomness } from "@civicsmith/kernel-store";
import { hex } from "./secrets.ts";

interface GcmParams {
  readonly name: "AES-GCM";
  readonly iv: Uint8Array;
  readonly additionalData: Uint8Array;
}

// The platform's WebCrypto and text codecs, typed for what sealing uses; Workers and Node both provide them on
// `globalThis`, read at each call.
interface Platform {
  readonly crypto: {
    readonly subtle: {
      importKey(
        format: "raw",
        keyData: Uint8Array,
        algorithm: "HKDF",
        extractable: false,
        usages: readonly "deriveKey"[],
      ): Promise<object>;
      deriveKey(
        algorithm: {
          readonly name: "HKDF";
          readonly hash: "SHA-256";
          readonly salt: Uint8Array;
          readonly info: Uint8Array;
        },
        base: object,
        derived: { readonly name: "AES-GCM"; readonly length: 256 },
        extractable: false,
        usages: readonly ("encrypt" | "decrypt")[],
      ): Promise<object>;
      encrypt(algorithm: GcmParams, key: object, data: Uint8Array): Promise<ArrayBuffer>;
      decrypt(algorithm: GcmParams, key: object, data: Uint8Array): Promise<ArrayBuffer>;
    };
  };
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly TextDecoder: new (
    label: "utf-8",
    options: { readonly fatal: true; readonly ignoreBOM: true },
  ) => { decode(bytes: ArrayBuffer): string };
}

const platform = (): Platform => globalThis as unknown as Platform;
const utf8 = (text: string): Uint8Array => new (platform().TextEncoder)().encode(text);
const unhex = (text: string): Uint8Array =>
  Uint8Array.from({ length: text.length / 2 }, (_, at) => Number.parseInt(text.slice(at * 2, at * 2 + 2), 16));

/** The nonce's length: the one GCM takes without hashing it first. */
const NONCE_BYTES = 12;

/** A sealed text as it is kept, both parts in hexadecimal: its nonce, and the encryption with its tag. */
export type SealedText = { readonly nonce: string; readonly sealed: string };

/** Seals and opens the texts of one keeping package. */
export class Seal {
  // Private at run time too, so that nothing that prints or walks this object shows the key.
  readonly #key: string;

  constructor(key: string) {
    this.#key = key;
  }

  async #derived(owner: string): Promise<object> {
    const { subtle } = platform().crypto;
    const base = await subtle.importKey("raw", utf8(this.#key), "HKDF", false, ["deriveKey"]);
    return subtle.deriveKey(
      { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: utf8(`civicsmith sealed secret 1 ${owner}`) },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  }

  /** Seals the text for the owner, bound to the identity given, under a fresh nonce: one used twice under a key would
   *  give both texts away. */
  async close(randomness: Randomness, owner: string, identity: string, text: string): Promise<SealedText> {
    const iv = new Uint8Array(NONCE_BYTES);
    randomness.fill(iv);
    const params: GcmParams = { name: "AES-GCM", iv, additionalData: utf8(identity) };
    const sealed = await platform().crypto.subtle.encrypt(params, await this.#derived(owner), utf8(text));
    return { nonce: hex(iv), sealed: hex(new Uint8Array(sealed)) };
  }

  /** The text sealed for the owner and bound to the identity given, or `null` where it does not open. */
  async open(owner: string, identity: string, kept: SealedText): Promise<string | null> {
    const key = await this.#derived(owner);
    const params: GcmParams = { name: "AES-GCM", iv: unhex(kept.nonce), additionalData: utf8(identity) };
    try {
      const opened = await platform().crypto.subtle.decrypt(params, key, unhex(kept.sealed));
      return new (platform().TextDecoder)("utf-8", { fatal: true, ignoreBOM: true }).decode(opened);
    } catch {
      // The platform's error says only that the tag did not verify; nothing of it is worth passing on.
      return null;
    }
  }
}
