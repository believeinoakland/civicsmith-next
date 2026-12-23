// What a release's files are read by: their bytes, their digests and the signatures over them. Nothing here is Node's.
import {
  type Namespace,
  NS_FLEET,
  NS_RELEASE,
  NS_RELEASE_NOTICE,
  type SshPublicKey,
  verifySshsig,
} from "@civicsmith/found-signatures";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ReadFile, SignatureRefused, Signed } from "../contract.ts";
import { signatureOf } from "./names.ts";

/** The namespace each thing is signed in. */
export const NAMESPACES: Readonly<Record<Signed, Namespace>> = {
  main: NS_RELEASE,
  statement: NS_FLEET,
  notice: NS_RELEASE_NOTICE,
};

export const textOf = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);

export async function sha256Of(bytes: Uint8Array): Promise<Sha256Hex> {
  const digest = await crypto.subtle.digest("SHA-256", bytes as Uint8Array<ArrayBuffer>);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("") as Sha256Hex;
}

export const absent = (file: string) => ({ ok: false, code: "file_absent", file }) as const;

/** Checks the signature a release holds over the bytes given, and answers the key that made it. */
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
export async function signedBy(
  read: ReadFile,
  of: Signed,
  message: Uint8Array,
  keys: readonly string[],
): Promise<{ readonly ok: true; readonly key: SshPublicKey } | SignatureRefused | ReturnType<typeof absent>> {
  const signature = await read(signatureOf(of));
  if (signature === null) return absent(signatureOf(of));
  const verdict = await verifySshsig(textOf(signature), message, NAMESPACES[of], keys);
  return verdict.ok ? { ok: true, key: verdict.key } : { ok: false, code: "signature_refused", of, why: verdict.code };
}

export const sameBytes = (one: Uint8Array, other: Uint8Array): boolean =>
  one.length === other.length && one.every((byte, at) => byte === other[at]);

/** Text as JSON, or `null` where it is none. */
export function jsonOf(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
