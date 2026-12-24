// A prepared case signed by an owner's throwaway key as `ssh-keygen` signs, and taken through the published record's own
// steps, with every file it is owed read from this package.
import assert from "node:assert/strict";
import {
  caseRatifyStatement,
  NS_RATIFY,
  normalizeKey,
  ratifyStatement,
  type SshPublicKey,
  sha256Hex,
} from "@civicsmith/found-signatures";
import { instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { writeFinding } from "@civicsmith/slice-case-document";
import {
  carryFile,
  clearEdition,
  type EditionRef,
  filesOwed,
  publishEdition,
  readyEdition,
  verifyEdition,
} from "@civicsmith/slice-publication";
import * as C from "../../contract.ts";
import { TIPS, type World } from "./support.ts";

function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}

// ---- keys ----

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);
const joined = (...all: readonly Uint8Array[]): Uint8Array => new Uint8Array(all.flatMap((one) => [...one]));
const u32 = (n: number): Uint8Array => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const field = (given: string | Uint8Array): Uint8Array => {
  const its = typeof given === "string" ? bytes(given) : given;
  return joined(u32(its.length), its);
};
const base64 = (given: Uint8Array): string => btoa(String.fromCharCode(...given));

export type Key = { readonly key: SshPublicKey; readonly wire: Uint8Array; readonly priv: CryptoKey };

export async function newKey(): Promise<Key> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(field("ssh-ed25519"), field(raw));
  const key = normalizeKey(base64(wire));
  assert.ok(key !== null);
  return { key, wire, priv: pair.privateKey };
}

async function sign(by: Key, namespace: string, message: Uint8Array): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-512", message));
  const over = joined(bytes("SSHSIG"), field(namespace), field(""), field("sha512"), field(hash));
  const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", by.priv, over));
  const blob = joined(
    bytes("SSHSIG"),
    u32(1),
    field(by.wire),
    field(namespace),
    field(""),
    field("sha512"),
    field(joined(field("ssh-ed25519"), field(signature))),
  );
  return `-----BEGIN SSH SIGNATURE-----\n${base64(blob).replace(/(.{70})/g, "$1\n")}\n-----END SSH SIGNATURE-----\n`;
}

const overDigest = (digest: string) => {
  const read = sha256Hex(digest);
  assert.ok(read !== null);
  return read;
};

// ---- a case ----

/** Signs and publishes a prepared case, reading every file its published record is owed from here, a piece at a time. */
// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
export async function publish(w: World, preparation: string, project = TIPS): Promise<EditionRef> {
  const ann = await w.as("ann");
  const prepared = value(C.preparedFor(w.preparing, ann, project, preparation as C.PreparationId));
  value(await C.recheck(w.preparing, ann, prepared));
  const { document, text } = prepared;
  const findings = [];
  for (const one of document.chain) {
    const statement = ratifyStatement(one.inquiry, overDigest(sha256(writeFinding(one, document.format))));
    findings.push({ finding: one.key, signature: await sign(w.key, NS_RATIFY, statement) });
  }
  const evidence = [];
  for (const { sha256: digest, document: of } of document.materials)
    evidence.push({
      material: digest,
      signature: await sign(w.key, NS_RATIFY, ratifyStatement(of, overDigest(digest))),
    });
  const statement = caseRatifyStatement(document.case, document.edition, overDigest(sha256(text)));
  const signed = { text, signature: await sign(w.key, NS_RATIFY, statement), findings, evidence };
  const verified = value(await verifyEdition(w.publication, ann, signed, ann.caller));
  const signedAt = instantAt(w.clock.now(), "second");
  const cleared = value(clearEdition(w.publication, verified, { signedAt, delivered: "by_signer" }));
  for (const owed of filesOwed(cleared)) {
    const whole: Uint8Array[] = [];
    for (let offset = 0; ; ) {
      const { bytes: piece, size } = value(
        await C.readOwedFile(w.preparing, ann, prepared, owed, { offset, length: 64 }),
      );
      whole.push(piece);
      offset += piece.length;
      if (offset >= size) break;
    }
    value(await carryFile(w.publication, cleared, owed.sha256, joined(...whole)));
  }
  const readied = value(await readyEdition(w.publication, ann, cleared));
  value(C.lastLook(w.preparing, ann, prepared));
  value(publishEdition(w.publication, readied));
  value(C.preparedWasPublished(w.preparing, project, preparation as C.PreparationId, prepared.as));
  return prepared.as;
}
