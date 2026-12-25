// An administrator's key, and what it signs for a complete copy: an armored SSHSIG, field by field as OpenSSH's
// PROTOCOL.sshsig has it.
import assert from "node:assert/strict";
import { copyStatement, NS_COPY, type SshPublicKey } from "@civicsmith/found-signatures";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LockedRow, OwnerLocked } from "@civicsmith/kernel-store";
import { askForCompleteCopy, completeCopyAsked, completeExport } from "../../contract.ts";
import { act, Holder, looked, PROBE, value, type Who, type World } from "./support.ts";

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);
const joined = (...parts: readonly Uint8Array[]): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(parts.flatMap((part) => [...part]));
const u32 = (n: number): Uint8Array => Uint8Array.of(n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255);
const field = (of: string | Uint8Array): Uint8Array => {
  const held = typeof of === "string" ? bytes(of) : of;
  return joined(u32(held.length), held);
};
const base64 = (of: Uint8Array): string => btoa(String.fromCharCode(...of));

export type Signer = {
  readonly key: SshPublicKey;
  readonly sign: (text: string, namespace?: string) => Promise<string>;
};

export async function signer(): Promise<Signer> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(field("ssh-ed25519"), field(raw));
  return {
    key: base64(wire) as SshPublicKey,
    sign: async (text, namespace = NS_COPY) => {
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-512", bytes(text)));
      const over = joined(bytes("SSHSIG"), field(namespace), field(""), field("sha512"), field(digest));
      const made = new Uint8Array(await crypto.subtle.sign("Ed25519", pair.privateKey, over));
      const whole = joined(
        bytes("SSHSIG"),
        u32(1),
        field(wire),
        field(namespace),
        field(""),
        field("sha512"),
        field(joined(field("ssh-ed25519"), field(made))),
      );
      const lines = base64(whole).match(/.{1,70}/g) ?? [];
      return ["-----BEGIN SSH SIGNATURE-----", ...lines, "-----END SSH SIGNATURE-----", ""].join("\n");
    },
  };
}

/** An owner of rows that leave locked, one of which the member may see. */
export const OWNER: OwnerLocked<CallContext> = {
  owner: PROBE,
  seen: ({ caller }): readonly LockedRow[] =>
    String(caller) === "member" ? [{ table: "held", key: "k1", row: { key: "k1", words: "Who gave it." } }] : [],
  expungings: () => 0,
  putBack: () => 0,
};

/** The same, of which so many were expunged as is told when it is asked. */
export const ownerExpunging = (expunged: () => number): OwnerLocked<CallContext> => ({
  ...OWNER,
  expungings: expunged,
});

export type Asked = { readonly asking: number; readonly day: string; readonly reason: string };
export const REASON = "The team moves to a new host.";

/** What the administrator is to sign: the next asking, for the last day that can be named, but for what a case says. */
export async function nextAsked(w: World, more: Partial<Asked> = {}): Promise<Asked> {
  const { next, days } = await looked(w, completeCopyAsked, {}, "admin");
  return { asking: next, day: days.last, reason: REASON, ...more };
}

export const statement = ({ asking, day, reason }: Asked, by: Who = "admin"): string => {
  const made = copyStatement({ team: "harbor-team", asking, signer: by, day, reason });
  return made.ok ? made.text : assert.fail(`the permission can't be stated: ${made.field}`);
};

/** Asks for a complete copy as the administrator, whose key is approved, and answers what the act answers. */
export async function ask(w: World, more: Partial<Asked> = {}) {
  const by = await signer();
  w.custody.approved.add(by.key);
  const asked = await nextAsked(w, more);
  return act(w, askForCompleteCopy, { ...asked, signature: await by.sign(statement(asked)) }, "admin");
}

/** Has a complete copy signed for, and answers how it stands. */
export const signedFor = async (w: World, more: Partial<Asked> = {}) => value(await ask(w, more)).written;

/** Lets the time to choose pass, and has the parts made. */
export async function made(w: World): Promise<void> {
  const { last } = await looked(w, completeCopyAsked, {}, "admin");
  const until = Date.parse(last?.signed.until ?? assert.fail("nothing is signed for"));
  if (until > w.clock.now()) w.clock.advance(until - w.clock.now());
  await w.settle();
}

/** Takes the parts, and has the copy completed; and again as often as chance has the parts made again, which is one
 *  time in two, so that it isn't tried without end. Answers the fingerprint sealed. */
export async function sealed(w: World, holder: Holder): Promise<string> {
  for (let tries = 0; tries < 40; tries++) {
    await holder.everySourcePage();
    const fingerprint = await holder.make();
    const done = await act(w, completeExport, { export: holder.export, fingerprint });
    if (done.ok) return done.value.written.fingerprint;
    assert.equal(done.code, "export_incomplete");
    await w.settle();
  }
  return assert.fail("the parts never stood");
}

/** Has a complete copy that was begun made, taken whole and completed. */
export async function completed(w: World): Promise<Holder> {
  await made(w);
  const holder = await (await Holder.begin(w, "The host is closing.", "complete")).everything();
  await sealed(w, holder);
  return holder;
}
