// The sealed form of a key, as the contract's rule states it: written, read, and given as a file. Nothing here opens one.

import type { SigningKey } from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { KeyBrowser, KeyFileUnreadable, MemberKey } from "../contract.ts";
import { type Bytes, crc32, fromBase64, toBase64, utf8 } from "./bytes.ts";
import { accept, refuse } from "./outcome.ts";
import { isSigningKey } from "./sshsig.ts";

export const SALT = 16;
export const IV = 12;
/** What AES-GCM adds to what it seals; a text no longer than this seals nothing. */
const TAG = 16;
/** Far more than a key's text has, so that a large file chosen by mistake is never read. */
const FILE_MOST = 10_000;

/** The parts of a sealed key beside its public half. */
export type Sealed = { readonly salt: Bytes; readonly iv: Bytes; readonly sealed: Bytes };

/** What is sealed is bound to: its form, its kind and its public half. */
export const boundTo = (key: SigningKey): Bytes => utf8(`civicsmith signing-key 1 passphrase ${key}`);

/** What tells a damaged text from a whole one. It is no secret's, and keeps nobody from making a text of their own. */
const checkOf = (...written: readonly string[]): string => crc32(utf8(written.join(" ")));

export function memberKey(key: SigningKey, parts: Sealed): MemberKey {
  const [salt, iv, sealed] = [toBase64(parts.salt), toBase64(parts.iv), toBase64(parts.sealed)];
  const text = JSON.stringify(
    {
      civicsmith: "signing-key",
      version: 1,
      kind: "passphrase",
      key,
      salt,
      iv,
      sealed,
      check: checkOf(key, salt, iv, sealed),
    },
    null,
    2,
  );
  return Object.freeze({ kind: "passphrase", key, text }) as MemberKey;
}

/** The public half and the sealed parts a text states, or null where it is damaged or not a key in this form. */
export function partsOf(text: string): { readonly key: SigningKey; readonly parts: Sealed } | null {
  let given: unknown;
  try {
    given = JSON.parse(text);
  } catch {
    // Not JSON, or cut short.
    return null;
  }
  if (typeof given !== "object" || given === null) return null;
  const { civicsmith, version, kind, key, ...rest } = given as Record<string, unknown>;
  if (civicsmith !== "signing-key" || version !== 1 || kind !== "passphrase") return null;
  if (typeof key !== "string" || !isSigningKey(key)) return null;
  const bytes = (name: string): Bytes | null => {
    const value = rest[name];
    return typeof value === "string" ? fromBase64(value) : null;
  };
  const salt = bytes("salt");
  const iv = bytes("iv");
  const sealed = bytes("sealed");
  if (salt?.length !== SALT || iv?.length !== IV || sealed === null || sealed.length <= TAG) return null;
  if (rest.check !== checkOf(key, toBase64(salt), toBase64(iv), toBase64(sealed))) return null;
  return { key, parts: { salt, iv, sealed } };
}

/** The key a text holds, or null where it holds none in this form. */
export function keyIn(text: string): MemberKey | null {
  const read = partsOf(text);
  return read === null ? null : memberKey(read.key, read.parts);
}

export const keyFileOf = (browser: KeyBrowser, key: MemberKey): File =>
  new browser.File([`${key.text}\n`], "civicsmith-signing-key.json", { type: "application/json" });

export async function readKeyFile(file: File): Promise<Outcome<MemberKey, KeyFileUnreadable>> {
  if (file.size > FILE_MOST) return refuse("key_file_unreadable");
  let key: MemberKey | null;
  try {
    key = keyIn(await file.text());
  } catch {
    // The file was moved, or the browser may not read it any more.
    key = null;
  }
  return key === null ? refuse("key_file_unreadable") : accept(key);
}
