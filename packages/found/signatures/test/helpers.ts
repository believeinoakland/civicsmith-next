// Shared fixtures: an independent SSHSIG signer written from PROTOCOL.sshsig with throwaway WebCrypto keys, and
// stock OpenSSH where it is on PATH.
import { execFileSync, spawnSync } from "node:child_process";
import { webcrypto } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Sha256Hex } from "../contract.ts";

export const enc = (s: string): Uint8Array => new TextEncoder().encode(s);
export const dec = (b: Uint8Array): string => new TextDecoder().decode(b);
export const b64 = (bytes: Uint8Array): string => Buffer.from(bytes).toString("base64");

/** A value passed where the contract's types would not let it, to prove a refusal rather than a throw. */
export const loose = <T>(v: unknown): T => v as T;

/** Any text taken as a digest, so a test can show a statement's line holds whatever bytes it is given. */
export const hex = (s: string): Sha256Hex => s as Sha256Hex;

export const NO_SSH_KEYGEN: false | string = spawnSync("ssh-keygen", ["-Q"]).error
  ? "ssh-keygen is not on PATH"
  : false;
export const NO_OPENSSL: false | string = spawnSync("openssl", ["version"]).error ? "openssl is not on PATH" : false;

export function scratchDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

export const u8 = (...parts: Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
};
export const u32 = (n: number): Uint8Array =>
  new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
export const sstr = (v: string | Uint8Array): Uint8Array => {
  const b = typeof v === "string" ? enc(v) : v;
  return u8(u32(b.length), b);
};
export const armor = (blob: Uint8Array): string =>
  `-----BEGIN SSH SIGNATURE-----\n${b64(blob).replace(/(.{70})/g, "$1\n")}\n-----END SSH SIGNATURE-----\n`;
export const dearmor = (text: string): Uint8Array =>
  new Uint8Array(Buffer.from(text.replace(/-----(BEGIN|END) SSH SIGNATURE-----/g, "").replace(/\s+/g, ""), "base64"));

export interface TestKey {
  readonly priv: webcrypto.CryptoKey;
  readonly raw: Uint8Array;
  readonly keyB64: string;
  readonly line: string;
}

export async function newKey(): Promise<TestKey> {
  const kp = (await webcrypto.subtle.generateKey({ name: "Ed25519" }, true, [
    "sign",
    "verify",
  ])) as webcrypto.CryptoKeyPair;
  const raw = new Uint8Array(await webcrypto.subtle.exportKey("raw", kp.publicKey));
  const wire = u8(sstr("ssh-ed25519"), sstr(raw));
  return { priv: kp.privateKey, raw, keyB64: b64(wire), line: `ssh-ed25519 ${b64(wire)} test-key` };
}

export interface SignOptions {
  hashAlg?: string;
  reserved?: Uint8Array;
  sig?: Uint8Array;
  pubBlob?: Uint8Array;
  keyType?: string;
  pubRaw?: Uint8Array;
  sigBlob?: Uint8Array;
  sigType?: string;
  magic?: string;
  version?: number;
}

/** Builds an SSHSIG field by field, so a test can set any field wrong. */
export async function sign(key: TestKey, namespace: string, message: Uint8Array, o: SignOptions = {}): Promise<string> {
  const hashAlg = o.hashAlg ?? "sha512";
  const reserved = o.reserved ?? new Uint8Array(0);
  const h = new Uint8Array(await webcrypto.subtle.digest(hashAlg === "sha256" ? "SHA-256" : "SHA-512", message));
  const signed = u8(enc("SSHSIG"), sstr(namespace), sstr(reserved), sstr(hashAlg), sstr(h));
  const sig = o.sig ?? new Uint8Array(await webcrypto.subtle.sign("Ed25519", key.priv, signed));
  const pub = o.pubBlob ?? u8(sstr(o.keyType ?? "ssh-ed25519"), sstr(o.pubRaw ?? key.raw));
  const sigBlob = o.sigBlob ?? u8(sstr(o.sigType ?? "ssh-ed25519"), sstr(sig));
  return armor(
    u8(
      enc(o.magic ?? "SSHSIG"),
      u32(o.version ?? 1),
      sstr(pub),
      sstr(namespace),
      sstr(reserved),
      sstr(hashAlg),
      sstr(sigBlob),
    ),
  );
}

/** A fresh ssh-keygen key and its signature, in the given namespace and inner hash. */
export function keygenSign(dir: string, namespace: string, message: Uint8Array, hashalg?: string) {
  const d = mkdtempSync(join(dir, "kg-"));
  execFileSync("ssh-keygen", ["-t", "ed25519", "-N", "", "-C", "fresh", "-f", join(d, "k"), "-q"]);
  writeFileSync(join(d, "m"), message);
  const args = ["-Y", "sign", "-f", join(d, "k"), "-n", namespace];
  if (hashalg !== undefined) args.push("-O", `hashalg=${hashalg}`);
  execFileSync("ssh-keygen", [...args, join(d, "m")], { stdio: ["ignore", "ignore", "ignore"] });
  return { pub: readFileSync(join(d, "k.pub"), "utf8").trim(), sig: readFileSync(join(d, "m.sig"), "utf8") };
}

/** Stock ssh-keygen's own verdict on a signature. */
export function keygenVerifies(dir: string, pubLine: string, namespace: string, sig: string, message: Uint8Array) {
  const d = mkdtempSync(join(dir, "kv-"));
  writeFileSync(join(d, "allowed"), `signer@test ${pubLine.split(/\s+/).slice(0, 2).join(" ")}\n`);
  writeFileSync(join(d, "sig"), sig);
  try {
    execFileSync(
      "ssh-keygen",
      ["-Y", "verify", "-f", join(d, "allowed"), "-I", "signer@test", "-n", namespace, "-s", join(d, "sig")],
      { input: Buffer.from(message), stdio: ["pipe", "ignore", "ignore"] },
    );
    return true;
  } catch {
    return false;
  }
}
