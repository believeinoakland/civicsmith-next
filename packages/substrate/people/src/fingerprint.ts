// The fingerprint of a source and a person whose link was removed for good, made under a key of that removal's own. The
// key is held sealed under the installation's, which is never in the store.
import { sha256 } from "@civicsmith/kernel-grammar";

/** The fewest characters of the installation's key. */
const KEY_CHARACTERS_MIN = 32;
/** The block SHA-256 works in, by which HMAC pads its key. */
const BLOCK = 64;

/** The installation's key, and by what a row tells that it was sealed under this one. */
export type LinkKey = { readonly bytes: Uint8Array; readonly mark: string };

/** What a removal's own key told of a pair, with that key opened: as a part of a copy carries both. The print is a short
 *  check of the pair, four characters, and the HMAC that decides. Opening a part tests each removal against each pair, so
 *  nearly every test must end at the check, which costs a few sums where the HMAC costs four digests. */
export type Fingerprint = { readonly print: string; readonly key: string };

/** The same as a row keeps it: the key sealed, and the mark of the key it was sealed under; each `null` where a part
 *  brought neither. */
export type Sealed = {
  readonly print: string | null;
  readonly sealed: string | null;
  readonly sealed_under: string | null;
};

export type Pair = { readonly source: string; readonly person: string };

/** A pair as the check reads it, worked out once for however many tests. */
export type ReadyPair = Pair & { readonly parts: readonly number[] };

const fromHex = (hex: string): Uint8Array =>
  Uint8Array.from(hex.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));

const toHex = (bytes: Uint8Array): string => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** Text as UTF-8; this package compiles without the runtime's types, which declare `TextEncoder`. */
const utf8 = (text: string): Uint8Array =>
  new (globalThis as unknown as { TextEncoder: new () => { encode(text: string): Uint8Array } }).TextEncoder().encode(
    text,
  );

/** HMAC-SHA-256 of lines of text, in hexadecimal: the runtime's own is asynchronous, and a part is read in one turn. */
function keyed(key: Uint8Array, ...lines: readonly string[]): string {
  const block = new Uint8Array(BLOCK);
  block.set(key.length > BLOCK ? fromHex(sha256(key)) : key);
  const padded = (by: number, rest: Uint8Array): Uint8Array => {
    const joined = new Uint8Array(BLOCK + rest.length);
    joined.set(block.map((byte) => byte ^ by));
    joined.set(rest, BLOCK);
    return joined;
  };
  return sha256(padded(0x5c, fromHex(sha256(padded(0x36, utf8(lines.join("\n")))))));
}

/** The key given at startup, or `null` where it is none. */
export function parseLinkKey(value: unknown): LinkKey | null {
  if (typeof value !== "string" || [...value].length < KEY_CHARACTERS_MIN) return null;
  const bytes = utf8(value);
  return { bytes, mark: keyed(bytes, "which key this is") };
}

/** A removal's own key, combined with what only the installation's key gives; the same again undoes it. */
const masked = ({ bytes }: LinkKey, version: string, key: string): string => {
  const mask = fromHex(keyed(bytes, "a removed link's key, sealed", version));
  return toHex(fromHex(key).map((byte, at) => byte ^ (mask[at] as number)));
};

const numbers = (hex: string, each: RegExp): readonly number[] =>
  (hex.match(each) ?? []).map((digits) => Number.parseInt(digits, 16));

/** A removal's own key as the check reads it: eight numbers of 32 bits. */
const wordsOf = (key: string): readonly number[] => numbers(key, /.{8}/g);

export const readyPair = ({ source, person }: Pair): ReadyPair => ({
  source,
  person,
  parts: numbers(sha256(`${source}\n${person}`), /.{4}/g).slice(0, 7),
});

/** The check: the upper half of a sum of the pair's seven parts, each times a number of the key, and the key's last. It
 *  is as likely to be any value for one pair as for another, so without the key it tells nothing of whom it is; two
 *  pairs share one by a chance in 65,536. */
function checkOf(words: readonly number[], parts: readonly number[]): number {
  let sum = words[7] as number;
  for (let at = 0; at < 7; at++) sum = (sum + Math.imul(words[at] as number, parts[at] as number)) | 0;
  return sum >>> 16;
}

const printOf = (key: string, { source, person, parts }: ReadyPair): string =>
  checkOf(wordsOf(key), parts).toString(16).padStart(4, "0") + keyed(fromHex(key), "source and person", source, person);

/** The fingerprint of the two that a link removed here joined, under a key of that link's own. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export function fingerprintOf({ bytes }: LinkKey, version: string, pair: Pair): Fingerprint {
  const key = keyed(bytes, "a removed link's key", version);
  return { print: printOf(key, readyPair(pair)), key };
}

/** Tells whether a pair is the one a fingerprint was made of. */
export function testerOf({ print, key }: Fingerprint): (pair: ReadyPair) => boolean {
  const words = wordsOf(key);
  const check = Number.parseInt(print.slice(0, 4), 16);
  return (pair) => checkOf(words, pair.parts) === check && printOf(key, pair) === print;
}

export const seal = (by: LinkKey, version: string, made: Fingerprint | null): Sealed =>
  made === null
    ? { print: null, sealed: null, sealed_under: null }
    : { print: made.print, sealed: masked(by, version, made.key), sealed_under: by.mark };

/** The fingerprint a row keeps, or `null` where the installation's key isn't the one its key was sealed under: opened
 *  by another it would give wrong bytes, and nothing would tell. */
export const unseal = (by: LinkKey, version: string, { print, sealed, sealed_under }: Sealed): Fingerprint | null =>
  print === null || sealed === null || sealed_under !== by.mark ? null : { print, key: masked(by, version, sealed) };
