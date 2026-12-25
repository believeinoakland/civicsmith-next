// What a timestamp authority answers (RFC 3161), made by hand for the tests: a granted token over the digest asked
// about, which states an instant and echoes the nonce. Nothing in it is signed.

export const joined = (...all: readonly Uint8Array[]): Uint8Array => new Uint8Array(all.flatMap((one) => [...one]));
const der = (tag: number, ...of: readonly Uint8Array[]): Uint8Array => {
  const body = joined(...of);
  const size =
    body.length < 128
      ? [body.length]
      : body.length < 256
        ? [0x81, body.length]
        : [0x82, body.length >> 8, body.length & 255];
  return joined(Uint8Array.of(tag, ...size), body);
};
const SEQUENCE = 0x30;
const SET = 0x31;
const EXPLICIT = 0xa0;
const OCTETS = 0x04;
const number = (...bytes: readonly number[]) => der(0x02, Uint8Array.from(bytes));
const oid = (...bytes: readonly number[]) => der(0x06, Uint8Array.from(bytes));
const SHA256 = oid(0x60, 0x86, 0x48, 1, 0x65, 3, 4, 2, 1);
const PKCS = [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 1] as const;

export function granted(query: Uint8Array, at: string): Uint8Array {
  // The digest is the one string of 32 octets in a query; the nonce is the last number before the flag that ends it.
  const digest = query.findIndex((byte, i) => byte === OCTETS && query[i + 1] === 32);
  const imprint = query.slice(digest, digest + 34);
  const nonceAt = digest + 34;
  const nonce = query.slice(nonceAt, nonceAt + 2 + (query[nonceAt + 1] ?? 0));
  const stated = new TextEncoder().encode(`${at.slice(0, 19).replace(/[-:T]/g, "")}Z`);
  const info = der(
    SEQUENCE,
    number(1),
    oid(0x2a, 3, 4),
    der(SEQUENCE, der(SEQUENCE, SHA256, der(0x05)), imprint),
    number(7),
    der(0x18, stated),
    nonce,
  );
  const content = der(SEQUENCE, oid(...PKCS, 9, 16, 1, 4), der(EXPLICIT, der(OCTETS, info)));
  const signed = der(SEQUENCE, number(3), der(SET, der(SEQUENCE, SHA256)), content, der(SET));
  return der(SEQUENCE, der(SEQUENCE, number(0)), der(SEQUENCE, oid(...PKCS, 7, 2), der(EXPLICIT, signed)));
}
