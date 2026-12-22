// Timestamp tokens built field by field, as an authority writes them but for its signature, which nothing here checks.
type Bytes = Uint8Array | readonly number[];

const joined = (parts: readonly Bytes[]): Uint8Array => {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
};
const tlv = (tag: number, ...parts: readonly Bytes[]): Uint8Array => {
  const body = joined(parts);
  const n = body.length;
  const length =
    n < 0x80
      ? [n]
      : n < 0x100
        ? [0x81, n]
        : n < 0x10000
          ? [0x82, n >> 8, n & 255]
          : [0x83, n >> 16, (n >> 8) & 255, n & 255];
  return joined([[tag, ...length], body]);
};
const SHA256 = [0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01];
const fromHex = (digest: string): readonly number[] =>
  (digest.match(/../g) ?? []).map((pair) => Number.parseInt(pair, 16));

/** A token over a digest, stating an instant in whole seconds (`null` for one that cannot be read), with that many
 *  further bytes where its certificates would be. */
export function tokenOver(digest: string, states: number | null, more = 0): Uint8Array {
  const time = states === null ? "soon" : new Date(states).toISOString().replace(/[-:T]|\.\d+/g, "");
  const info = tlv(
    0x30,
    tlv(0x02, [1]),
    tlv(0x06, [0x2a]),
    tlv(0x30, tlv(0x30, tlv(0x06, SHA256)), tlv(0x04, fromHex(digest))),
    tlv(0x02, [5]),
    tlv(0x18, new TextEncoder().encode(time)),
  );
  const content = tlv(
    0x30,
    tlv(0x06, [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x09, 0x10, 0x01, 0x04]),
    tlv(0xa0, tlv(0x04, info)),
  );
  return tlv(
    0x30,
    tlv(0x06, [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x07, 0x02]),
    tlv(0xa0, tlv(0x30, tlv(0x02, [3]), tlv(0x31), content, tlv(0xa0, new Uint8Array(more)))),
  );
}
