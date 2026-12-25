// A timestamp authority as the cases know it: it answers a request with a token over the digest it was sent, in the
// form RFC 3161 gives one, with no signature, which nothing here claims to check.
import type { Internet, Page, Sent } from "./internet.ts";

const joined = (...parts: readonly Uint8Array[]): Uint8Array => Uint8Array.from(parts.flatMap((part) => [...part]));

function der(tag: number, ...parts: readonly Uint8Array[]): Uint8Array {
  const value = joined(...parts);
  const size = value.length;
  const length = size < 0x80 ? [size] : size < 0x100 ? [0x81, size] : [0x82, size >> 8, size & 0xff];
  return joined(Uint8Array.of(tag, ...length), value);
}

const bytes = (...values: readonly number[]): Uint8Array => Uint8Array.from(values);
const SIGNED_DATA = der(0x06, bytes(0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x07, 0x02));
const TST_INFO = der(0x06, bytes(0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x09, 0x10, 0x01, 0x04));
const SHA256 = der(0x30, der(0x06, bytes(0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01)), bytes(0x05, 0x00));
const ONE = der(0x02, bytes(1));

/** A request's digest and nonce, as it wrote them: the imprint's octets, and the integer after the imprint. */
function readQuery(query: Uint8Array): { readonly digest: Uint8Array; readonly nonce: Uint8Array } {
  const at = query.findIndex((_, i) => query[i] === 0x04 && query[i + 1] === 0x20);
  const nonce = query.subarray(at + 34);
  return { digest: query.slice(at + 2, at + 34), nonce: nonce.slice(0, 2 + Number(nonce[1])) };
}

/** What an authority may do wrong. */
export type Wrong = { readonly digest?: true; readonly nonce?: true; readonly instant?: true };

const generalized = (ms: number) => `${new Date(ms).toISOString().slice(0, 19).replace(/[-:T]/g, "")}Z`;

/** The answer to a request: a token over its digest, stating the instant given. */
export function stamped(sent: Sent, states: number, wrong: Wrong = {}): Page {
  const { digest, nonce } = readQuery(sent.body ?? new Uint8Array());
  const ascii = (text: string) => new TextEncoder().encode(text);
  const over = wrong.digest ? digest.map((byte) => byte ^ 1) : digest;
  const info = der(
    0x30,
    ONE,
    der(0x06, bytes(0x2a, 0x03)),
    der(0x30, SHA256, der(0x04, over)),
    ONE,
    der(0x18, ascii(wrong.instant ? "20261399000000Z" : generalized(states))),
    wrong.nonce ? der(0x02, bytes(9)) : nonce,
  );
  const signed = der(0x30, der(0x02, bytes(3)), der(0x31), der(0x30, TST_INFO, der(0xa0, der(0x04, info))));
  const token = der(0x30, SIGNED_DATA, der(0xa0, signed));
  return {
    headers: { "content-type": "application/timestamp-reply" },
    body: der(0x30, der(0x30, der(0x02, bytes(0))), token),
  };
}

/** An authority's refusal. */
export const REJECTED: Page = { body: der(0x30, der(0x30, der(0x02, bytes(2)))) };

export const TSA = /^http:\/\/(?:timestamp|rfc3161)\./;
const SAVE = /^https:\/\/web\.archive\.org\/save\//;

/** Has every timestamp authority answer, stating the instant it was asked. */
export const authoritiesAnswer = (net: Internet, wrong?: Wrong): void =>
  net.on(TSA, (sent) => stamped(sent, sent.at, wrong));

/** Has the public archive save what it is asked to, and name its copy. */
export const archiveSaves = (net: Internet): void =>
  net.on(SAVE, ({ address, at }) => ({
    status: 302,
    headers: {
      location: `/web/${new Date(at).toISOString().slice(0, 19).replace(/[-:T]/g, "")}/${address.replace(SAVE, "")}`,
    },
  }));

/** The addresses a public archive was asked to save. */
export const saved = (net: Internet): readonly string[] =>
  net
    .asked()
    .filter((address) => SAVE.test(address))
    .map((address) => address.replace(SAVE, ""));

/** How many times an authority was asked. */
export const stampsAsked = (net: Internet): number => net.asked().filter((address) => TSA.test(address)).length;

/** The digest an authority was sent, in hexadecimal. */
export const digestSent = (sent: Sent): string =>
  [...readQuery(sent.body ?? new Uint8Array()).digest].map((byte) => byte.toString(16).padStart(2, "0")).join("");
