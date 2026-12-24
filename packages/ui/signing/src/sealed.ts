// The text of a key of either kind, as the contract's rule states it: written, read, and given as a file. Nothing here
// opens one.

import { keyKind, normalizeKey } from "@civicsmith/found-signatures";
import type { SigningKey } from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DeviceKey, KeyBrowser, KeyFileUnreadable, MemberKey, PersonalKey } from "../contract.ts";
import { type Bytes, crc32, fromBase64, toBase64, utf8 } from "./bytes.ts";
import { accept, refuse } from "./outcome.ts";
import { isSigningKey } from "./sshsig.ts";

export const SALT = 16;
export const IV = 12;
/** What AES-GCM adds to what it seals; a text no longer than this seals nothing. */
const TAG = 16;
/** Far more than a key's text has, so that a large file chosen by mistake is never read. */
const FILE_MOST = 10_000;

/** Whether a text is a device's public key, written in its one form. */
export function isDeviceKey(text: string): text is SigningKey {
  const read = normalizeKey(text);
  return read !== null && read === text && keyKind(read) === "device";
}

/** The parts of a sealed key beside its public half. */
export type Sealed = { readonly salt: Bytes; readonly iv: Bytes; readonly sealed: Bytes };

/** What is sealed is bound to: its form, its kind and its public half. */
export const boundTo = (key: SigningKey): Bytes => utf8(`civicsmith signing-key 1 passphrase ${key}`);

/** What tells a damaged text from a whole one. It is no secret's, and keeps nobody from making a text of their own. */
const checkOf = (...written: readonly string[]): string => crc32(utf8(written.join(" ")));

/** A key's text: what every kind states, then the kind's own parts, in the order the check takes them. */
function textOf(kind: "passphrase" | "device", key: SigningKey, parts: Readonly<Record<string, string>>): string {
  const check = checkOf(key, ...Object.values(parts));
  return JSON.stringify({ civicsmith: "signing-key", version: 1, kind, key, ...parts, check }, null, 2);
}

export function personalKey(key: SigningKey, parts: Sealed): PersonalKey {
  const text = textOf("passphrase", key, {
    salt: toBase64(parts.salt),
    iv: toBase64(parts.iv),
    sealed: toBase64(parts.sealed),
  });
  return Object.freeze({ kind: "personal", key, text }) as PersonalKey;
}

/** A device's key, and the id its credential has in the browser: no byte where the browser never learned it. */
export const deviceKey = (key: SigningKey, credential: Bytes): DeviceKey =>
  Object.freeze({
    kind: "device",
    key,
    text: textOf("device", key, { credential: toBase64(credential) }),
  }) as DeviceKey;

/** What a text states of a key: its public half and its kind's own parts. */
type Stated =
  | { readonly kind: "personal"; readonly key: SigningKey; readonly parts: Sealed }
  | { readonly kind: "device"; readonly key: SigningKey; readonly credential: Bytes };

/** What a text states, or null where it is damaged or not a key in one of these forms. */
function statedIn(text: string): Stated | null {
  let given: unknown;
  try {
    given = JSON.parse(text);
  } catch {
    // Not JSON, or cut short.
    return null;
  }
  if (typeof given !== "object" || given === null) return null;
  const { civicsmith, version, kind, key, check, ...rest } = given as Record<string, unknown>;
  if (civicsmith !== "signing-key" || version !== 1 || typeof key !== "string") return null;
  const bytes = (name: string): Bytes | null => {
    const value = rest[name];
    return typeof value === "string" ? fromBase64(value) : null;
  };
  if (kind === "device") {
    const credential = bytes("credential");
    if (credential === null || check !== checkOf(key, toBase64(credential)) || !isDeviceKey(key)) return null;
    return { kind, key, credential };
  }
  if (kind !== "passphrase" || !isSigningKey(key)) return null;
  const salt = bytes("salt");
  const iv = bytes("iv");
  const sealed = bytes("sealed");
  if (salt?.length !== SALT || iv?.length !== IV || sealed === null || sealed.length <= TAG) return null;
  if (check !== checkOf(key, toBase64(salt), toBase64(iv), toBase64(sealed))) return null;
  return { kind: "personal", key, parts: { salt, iv, sealed } };
}

/** The sealed parts of a personal key, whose text this package wrote. */
export const sealedOf = (key: PersonalKey): Sealed => (statedIn(key.text) as Stated & { kind: "personal" }).parts;

/** The credential's id of a device's key, whose text this package wrote. */
export const credentialOf = (key: DeviceKey): Bytes => (statedIn(key.text) as Stated & { kind: "device" }).credential;

/** The key a text holds, or null where it holds none in one of these forms. */
export function keyIn(text: string): MemberKey | null {
  const stated = statedIn(text);
  if (stated === null) return null;
  return stated.kind === "device" ? deviceKey(stated.key, stated.credential) : personalKey(stated.key, stated.parts);
}

export const keyFileOf = (browser: KeyBrowser, key: PersonalKey): File =>
  new browser.File([`${key.text}\n`], "civicsmith-signing-key.json", { type: "application/json" });

export async function readKeyFile(file: File): Promise<Outcome<PersonalKey, KeyFileUnreadable>> {
  if (file.size > FILE_MOST) return refuse("key_file_unreadable");
  let key: MemberKey | null;
  try {
    key = keyIn(await file.text());
  } catch {
    // The file was moved, or the browser may not read it any more.
    key = null;
  }
  // A device's key has no file: a text of one is nothing this package gave out.
  return key?.kind === "personal" ? accept(key) : refuse("key_file_unreadable");
}
