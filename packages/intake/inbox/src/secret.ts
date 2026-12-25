// A knocker's secret: made here or their own, kept only as a digest under the team's key, and shown as a pseudonym.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { Pseudonym } from "../contract.ts";
import { utf8 } from "./platform.ts";
import type { InboxState } from "./state.ts";
import { PSEUDONYM_WORDS } from "./words.ts";

/** The fewest characters a knocker's own secret has. */
export const SECRET_CHARACTERS_MIN = 20;

/** The fewest characters of the key secrets are digested under. */
const KEY_CHARACTERS_MIN = 32;
/** The block SHA-256 works in, by which HMAC pads its key. */
const BLOCK = 64;

const fromHex = (hex: string): Uint8Array =>
  Uint8Array.from(hex.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));

/** The key given at startup, or `null` where it is none. */
export const parseKey = (value: unknown): Uint8Array | null =>
  typeof value === "string" && [...value].length >= KEY_CHARACTERS_MIN ? utf8(value) : null;

/** HMAC-SHA-256, in hexadecimal: the runtime's own is asynchronous, and a digest is needed inside a turn. */
function keyed(key: Uint8Array, text: string): string {
  const block = new Uint8Array(BLOCK);
  block.set(key.length > BLOCK ? fromHex(sha256(key)) : key);
  const padded = (by: number, rest: Uint8Array): Uint8Array => {
    const joined = new Uint8Array(BLOCK + rest.length);
    joined.set(block.map((byte) => byte ^ by));
    joined.set(rest, BLOCK);
    return joined;
  };
  return sha256(padded(0x5c, fromHex(sha256(padded(0x36, utf8(text))))));
}

/** The same letters composed differently by two keyboards are one secret. */
const composed = (secret: string): string => secret.normalize("NFC");

/** A secret's digest at this team. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export const digestOf = (state: InboxState, secret: string): string =>
  keyed(state.key, `knocker's secret\n${composed(secret)}`);

/** What tells a team's key from any other, and nothing of the key: beside each digest it says under which key that was
 *  made. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export const markOf = (key: Uint8Array): string => keyed(key, "which key this is");

/** The words a digest is shown as: forty bits of it, so that two of a team's sources are not met with one name. */
export const pseudonymOf = (digest: string): Pseudonym =>
  [...fromHex(digest.slice(0, 10))].map((byte) => PSEUDONYM_WORDS[byte]).join("-") as Pseudonym;

/** Whether a secret is too short as it is digested, counting neither the spaces around it nor what no screen shows. */
export const isWeak = (secret: string): boolean =>
  [
    ...composed(secret)
      .replace(/[\p{Cc}\p{Default_Ignorable_Code_Point}]/gu, "")
      .trim(),
  ].length < SECRET_CHARACTERS_MIN;

const LETTERS = "abcdefghijkmnpqrstuvwxyz23456789";

/** A secret of 130 random bits, in letters and digits that are not taken for one another, in groups to copy by hand. */
export const makeSecret = (state: InboxState): string =>
  [...state.bytes(26)]
    .map((byte) => LETTERS[byte % LETTERS.length])
    .join("")
    .replace(/(.{5})(?=.)/g, "$1-");
