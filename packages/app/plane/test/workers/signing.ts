// A throwaway key that signs a list as `ssh-keygen -Y sign` does, so the tests hold the package to a real signature.
import type { SignedList } from "@civicsmith/slice-ai-catalog";

/** `NS_AI_LIST` of `found/signatures`. */
const NS_AI_LIST = "civicsmith-ai-list";
const utf8 = (text: string) => new TextEncoder().encode(text);
function joined(...parts: readonly Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
const number = (n: number) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const counted = (value: string | Uint8Array) => {
  const bytes = typeof value === "string" ? utf8(value) : value;
  return joined(number(bytes.length), bytes);
};
const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

export type ListKey = { readonly line: string; readonly sign: (list: object | string) => Promise<SignedList> };

export async function listKey(): Promise<ListKey> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(counted("ssh-ed25519"), counted(raw));
  return {
    line: `ssh-ed25519 ${base64(wire)} list`,
    sign: async (list) => {
      const text = typeof list === "string" ? list : JSON.stringify(list);
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-512", utf8(text)));
      const said = joined(utf8("SSHSIG"), counted(NS_AI_LIST), counted(""), counted("sha512"), counted(digest));
      const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", pair.privateKey, said));
      const blob = joined(
        utf8("SSHSIG"),
        number(1),
        counted(wire),
        counted(NS_AI_LIST),
        counted(""),
        counted("sha512"),
        counted(joined(counted("ssh-ed25519"), counted(signature))),
      );
      const body = base64(blob).replace(/(.{70})/g, "$1\n");
      return { text, signature: `-----BEGIN SSH SIGNATURE-----\n${body}\n-----END SSH SIGNATURE-----\n` };
    },
  };
}
