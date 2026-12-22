// Signing the list as `ssh-keygen -Y sign` does: an OpenSSH private key read, and an armored SSHSIG made with it.
import { NS_AI_LIST } from "@civicsmith/found-signatures";
import type { SignedList } from "@civicsmith/slice-ai-accounts";

const KEY_TYPE = "ssh-ed25519";
const utf8 = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);

function joined(...parts: readonly Uint8Array[]): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
const u32 = (n: number) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const counted = (value: string | Uint8Array) => {
  const bytes = typeof value === "string" ? utf8(value) : value;
  return joined(u32(bytes.length), bytes);
};
const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

/** The list key: its public line, and signing with it. */
export type ListKey = { readonly line: string; readonly sign: (text: string) => Promise<SignedList> };

/** Reads the fields of the OpenSSH wire form one after another. */
class Wire {
  readonly #bytes: Uint8Array;
  #at = 0;
  constructor(bytes: Uint8Array) {
    this.#bytes = bytes;
  }
  take(length: number): Uint8Array {
    if (this.#at + length > this.#bytes.length) throw new RangeError("cut short");
    this.#at += length;
    return this.#bytes.slice(this.#at - length, this.#at);
  }
  number(): number {
    return this.take(4).reduce((sum, byte) => sum * 256 + byte, 0);
  }
  field(): Uint8Array {
    return this.take(this.number());
  }
  text(): string {
    return new TextDecoder().decode(this.field());
  }
}

/** The two halves of an Ed25519 key in an OpenSSH private key file kept without a passphrase, or `null`. */
function halvesOf(file: string): { readonly seed: Uint8Array; readonly pub: Uint8Array } | null {
  const armor = /-----BEGIN OPENSSH PRIVATE KEY-----([A-Za-z0-9+/=\s]+)-----END OPENSSH PRIVATE KEY-----/.exec(file);
  if (armor?.[1] === undefined) return null;
  try {
    const wire = new Wire(Uint8Array.from(atob(armor[1].replace(/\s+/g, "")), (c) => c.charCodeAt(0)));
    if (new TextDecoder().decode(wire.take(15)) !== "openssh-key-v1\0") return null;
    const isOpen = wire.text() === "none" && wire.text() === "none" && wire.field().length === 0;
    if (!isOpen || wire.number() !== 1) return null;
    wire.field();
    const held = new Wire(wire.field());
    if (held.number() !== held.number() || held.text() !== KEY_TYPE) return null;
    const pub = held.field();
    const secret = held.field();
    return pub.length === 32 && secret.length === 64 ? { seed: secret.slice(0, 32), pub } : null;
  } catch {
    return null;
  }
}

/** Takes the list key's file as `ssh-keygen` wrote it, without a passphrase, and returns the key. A file that is not
 *  one is a deployment made wrong, and throws without showing any of it. */
// canon:t1np75 — There are four kinds of key: the release key, the recovery key, the ratify key and the list key
export async function listKeyOf(file: string): Promise<ListKey> {
  const halves = halvesOf(file);
  if (halves === null) throw new TypeError("ai-list: the list key is not an open OpenSSH ed25519 private key");
  // The fixed head of a PKCS #8 file that holds an Ed25519 seed.
  const head = Uint8Array.from([48, 46, 2, 1, 0, 48, 5, 6, 3, 43, 101, 112, 4, 34, 4, 32]);
  const key = await crypto.subtle.importKey("pkcs8", joined(head, halves.seed), { name: "Ed25519" }, false, ["sign"]);
  const wire = joined(counted(KEY_TYPE), counted(halves.pub));
  return {
    line: `${KEY_TYPE} ${base64(wire)}`,
    sign: async (text) => {
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-512", utf8(text)));
      const purpose = [counted(NS_AI_LIST), counted(""), counted("sha512")];
      const said = joined(utf8("SSHSIG"), ...purpose, counted(digest));
      const made = new Uint8Array(await crypto.subtle.sign("Ed25519", key, said));
      const blob = joined(
        utf8("SSHSIG"),
        u32(1),
        counted(wire),
        ...purpose,
        counted(joined(counted(KEY_TYPE), counted(made))),
      );
      const body = base64(blob).replace(/(.{70})(?=.)/g, "$1\n");
      return { text, signature: `-----BEGIN SSH SIGNATURE-----\n${body}\n-----END SSH SIGNATURE-----\n` };
    },
  };
}
