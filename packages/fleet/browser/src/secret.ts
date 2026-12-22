// The member's own secret, made in their page from the password they sign in to Civicsmith with.

import type { MemberSecret, memberSecret, SecretMaking } from "../contract.ts";
import { base64url, utf8 } from "./codec.ts";

const ROUNDS: Readonly<Record<SecretMaking, number>> = { "pbkdf2-sha256-600000": 600_000 };

export const secretMakingsImpl: readonly SecretMaking[] = ["pbkdf2-sha256-600000"];

export const memberSecretImpl: typeof memberSecret = async ({ password, owner, making }) => {
  const key = await crypto.subtle.importKey("raw", utf8(password), "PBKDF2", false, ["deriveBits"]);
  const salt = utf8(`civicsmith/fleet-browser/member-secret|${making}|${owner}`);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS[making] },
    key,
    256,
  );
  return `${making}.${base64url(new Uint8Array(bits))}` as MemberSecret;
};

const MADE = /^[a-z0-9-]{1,64}\.[\w-]{43}$/;

/** Whether a text has the form of a member's secret, whichever way it says it was made. */
export const isMemberSecret = (value: unknown): value is MemberSecret => typeof value === "string" && MADE.test(value);
