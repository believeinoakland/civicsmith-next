// A throwaway key that signs as `ssh-keygen -Y sign` does, so the cases hold the package to a real signature.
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

export type Signer = {
  readonly publicKey: string;
  readonly sign: (namespace: string, message: Uint8Array) => Promise<string>;
};

export async function signer(): Promise<Signer> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(counted("ssh-ed25519"), counted(raw));
  return {
    publicKey: `ssh-ed25519 ${base64(wire)}`,
    sign: async (namespace, message) => {
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-512", message as unknown as ArrayBuffer));
      const said = joined(utf8("SSHSIG"), counted(namespace), counted(""), counted("sha512"), counted(digest));
      const signature = new Uint8Array(
        await crypto.subtle.sign("Ed25519", pair.privateKey, said as unknown as ArrayBuffer),
      );
      const blob = joined(
        utf8("SSHSIG"),
        number(1),
        counted(wire),
        counted(namespace),
        counted(""),
        counted("sha512"),
        counted(joined(counted("ssh-ed25519"), counted(signature))),
      );
      const body = base64(blob).replace(/(.{70})/g, "$1\n");
      return `-----BEGIN SSH SIGNATURE-----\n${body}\n-----END SSH SIGNATURE-----\n`;
    },
  };
}
