// Seals the results to the one key that opens them: a JWE in its compact form, by RFC 7516, 7518 and 8037.

import { subtle, type webcrypto } from "node:crypto";
import { promisify } from "node:util";
import { deflateRaw } from "node:zlib";

const ALGORITHM = "A256GCM";
const base64url = (bytes: Uint8Array): string => Buffer.from(bytes).toString("base64url");
const deflated = promisify(deflateRaw);

/** A text's bytes, after their length in four. */
function counted(text: string): Buffer {
  const bytes = Buffer.from(text);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(bytes.length);
  return Buffer.concat([length, bytes]);
}

/** The key the two sides share: RFC 7518 §4.6.2, whose one round gives the 256 bits. */
async function agreed(secret: ArrayBuffer): Promise<ArrayBuffer> {
  const round = Buffer.from([0, 0, 0, 1]);
  const bits = Buffer.from([0, 0, 1, 0]);
  return subtle.digest(
    "SHA-256",
    Buffer.concat([round, Buffer.from(secret), counted(ALGORITHM), counted(""), counted(""), bits]),
  );
}

/** Takes a text, the public half of the key as base64url, and randomness, and returns the text sealed. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export async function seal(text: string, to: string, random: (bytes: number) => Uint8Array): Promise<string> {
  const their = { kty: "OKP", crv: "X25519", x: to };
  const theirs = await subtle.importKey("jwk", their, { name: "X25519" }, false, []);
  const ours = (await subtle.generateKey({ name: "X25519" }, true, ["deriveBits"])) as webcrypto.CryptoKeyPair;
  const secret = await subtle.deriveBits({ name: "X25519", public: theirs }, ours.privateKey, 256);
  const { x } = await subtle.exportKey("jwk", ours.publicKey);
  // The key's thumbprint, RFC 7638, so that whoever holds several knows which opens it.
  const thumb = await subtle.digest("SHA-256", Buffer.from(JSON.stringify({ crv: their.crv, kty: their.kty, x: to })));
  const header = {
    alg: "ECDH-ES",
    enc: ALGORITHM,
    kid: base64url(new Uint8Array(thumb)),
    epk: { kty: their.kty, crv: their.crv, x },
    zip: "DEF",
  };
  const stated = base64url(Buffer.from(JSON.stringify(header)));
  const key = await subtle.importKey("raw", await agreed(secret), "AES-GCM", false, ["encrypt"]);
  const iv = new Uint8Array(random(12));
  const made = new Uint8Array(
    await subtle.encrypt({ name: "AES-GCM", iv, additionalData: Buffer.from(stated) }, key, await deflated(text)),
  );
  // There is no key within it to open, so the second part is empty.
  return [stated, "", base64url(iv), base64url(made.subarray(0, -16)), base64url(made.subarray(-16))].join(".");
}
