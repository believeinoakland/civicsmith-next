import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { test } from "node:test";
import * as contract from "../contract.ts";
import {
  captureAccountStatement,
  caseRatifyStatement,
  keyOfSignature,
  type Namespace,
  NS_DOCKET,
  NS_FLEET,
  NS_NOTICE,
  NS_RATIFY,
  NS_RELEASE,
  NS_RELEASE_NOTICE,
  normalizeKey,
  ratifyStatement,
  verifySshsig,
} from "../contract.ts";
import {
  armor,
  dearmor,
  enc,
  hex,
  keygenSign,
  loose,
  NO_SSH_KEYGEN,
  newKey,
  scratchDir,
  sign,
  sstr,
  type TestKey,
  u8,
} from "./helpers.ts";

const DIR = scratchDir("found-signatures-sshsig-");
const KEY = await newKey();
const OTHER = await newKey();

/** Flips one bit of the raw Ed25519 signature, the blob's last 64 bytes, inside an armored SSHSIG. */
function flipSignatureBit(armored: string, bit: number): string {
  const blob = dearmor(armored);
  const at = blob.length - 64 + (bit >> 3);
  blob[at] = (blob[at] ?? 0) ^ (1 << (bit & 7));
  return armor(blob);
}

// A signature pinned from OpenSSH 9.6p1, so an ssh-keygen-made signature is checked on every machine.
const PINNED = {
  pub: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMAATz95Xd15iuuK5zLFjBydY8u2jG37egk1MvtDAph sparky-release",
  msg: "hello bio release\n",
  sig: `-----BEGIN SSH SIGNATURE-----
U1NIU0lHAAAAAQAAADMAAAALc3NoLWVkMjU1MTkAAAAg4wABPP3ld3XmK64rnMsWMHJ1jy
7aMbft6CTUy+0MCmEAAAALYmlvLXJlbGVhc2UAAAAAAAAABnNoYTUxMgAAAFMAAAALc3No
LWVkMjU1MTkAAABAk3JISyJJOyePcA2Oge+Juv5QR/QDQxZHAsEdPXWR1aXgHZ+Mr4lkQL
2y4ylxfMGENlue22wQJPGLDCquud/hCQ==
-----END SSH SIGNATURE-----
`,
};

const NAMESPACE_EXPORTS = ["NS_DOCKET", "NS_FLEET", "NS_NOTICE", "NS_RATIFY", "NS_RELEASE", "NS_RELEASE_NOTICE"];
const ALL: readonly Namespace[] = [NS_RELEASE, NS_RATIFY, NS_FLEET, NS_NOTICE, NS_DOCKET, NS_RELEASE_NOTICE];
const CODES = ["malformed", "wrong-namespace", "unknown-key", "bad-signature", "crypto-unavailable"];

// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
test("the six namespaces are fixed distinct strings, and a signature made in one never verifies in another", async () => {
  assert.equal(NS_RELEASE, "bio-release");
  assert.equal(NS_RATIFY, "bio-ratify");
  assert.equal(NS_FLEET, "bio-release-fleet");
  assert.equal(NS_NOTICE, "bio-working-on");
  assert.equal(NS_DOCKET, "bio-docket");
  assert.equal(NS_RELEASE_NOTICE, "bio-release-notice");
  assert.deepEqual(
    Object.keys(contract)
      .filter((k) => k.startsWith("NS_"))
      .sort(),
    NAMESPACE_EXPORTS,
  );
  assert.equal(new Set(ALL).size, 6);
  for (const k of NAMESPACE_EXPORTS) assert.equal(Reflect.set(contract, k, "x"), false);
  const msg = enc("one message\n");
  for (const signedIn of ALL) {
    const sig = await sign(KEY, signedIn, msg);
    for (const checkedIn of ALL) {
      const r = await verifySshsig(sig, msg, checkedIn, [KEY.line]);
      if (signedIn === checkedIn) assert.equal(r.ok, true);
      else assert.deepEqual(r, { ok: false, code: "wrong-namespace", expected: checkedIn, got: signedIn });
    }
  }
});

// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("a pinned OpenSSH signature verifies, naming its key and namespace", async () => {
  const r = await verifySshsig(PINNED.sig, enc(PINNED.msg), NS_RELEASE, [PINNED.pub]);
  assert.deepEqual(r, { ok: true, key: PINNED.pub.split(" ")[1], namespace: NS_RELEASE });
});

// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("fresh ssh-keygen signatures verify in sha512 and sha256, and not over another message", {
  skip: NO_SSH_KEYGEN,
}, async () => {
  for (const hashalg of [undefined, "sha512", "sha256"]) {
    const msg = enc(`fresh message ${hashalg}\n`);
    const f = keygenSign(DIR, NS_RATIFY, msg, hashalg);
    assert.deepEqual(await verifySshsig(f.sig, msg, NS_RATIFY, [f.pub]), {
      ok: true,
      key: f.pub.split(/\s+/)[1],
      namespace: NS_RATIFY,
    });
    const other = await verifySshsig(f.sig, enc(`fresh message ${hashalg}!\n`), NS_RATIFY, [f.pub]);
    assert.equal(other.ok ? "ok" : other.code, "bad-signature");
  }
});

const codeOf = (r: { ok: boolean; code?: string }): string => (r.ok ? "ok" : (r.code ?? ""));

test("the declared inner hash decides the hash: sha512 and sha256 verify, and a relabelled one does not", async () => {
  const msg = enc("hash choice\n");
  for (const hashAlg of ["sha512", "sha256"]) {
    assert.equal(
      (await verifySshsig(await sign(KEY, NS_RELEASE, msg, { hashAlg }), msg, NS_RELEASE, [KEY.line])).ok,
      true,
    );
  }
  const h = new Uint8Array(await webcrypto.subtle.digest("SHA-256", msg));
  const signed256 = u8(enc("SSHSIG"), sstr(NS_RELEASE), sstr(new Uint8Array(0)), sstr("sha256"), sstr(h));
  const sig = new Uint8Array(await webcrypto.subtle.sign("Ed25519", KEY.priv, signed256));
  const relabelled = await sign(KEY, NS_RELEASE, msg, { hashAlg: "sha512", sig });
  assert.equal(codeOf(await verifySshsig(relabelled, msg, NS_RELEASE, [KEY.line])), "bad-signature");
});

test("the reserved field is part of the signed bytes", async () => {
  const msg = enc("reserved\n");
  const withReserved = await sign(KEY, NS_RELEASE, msg, { reserved: enc("x") });
  assert.equal((await verifySshsig(withReserved, msg, NS_RELEASE, [KEY.line])).ok, true);
});

test("a bare base64 key, a full key line and an allowed_signers line all name the same allowed key", async () => {
  const msg = enc("key forms\n");
  const sig = await sign(KEY, NS_RATIFY, msg);
  const forms = [
    KEY.keyB64,
    KEY.line,
    `ssh-ed25519 ${KEY.keyB64}`,
    `alice@group ssh-ed25519 ${KEY.keyB64} comment here`,
    `  ${KEY.line}  `,
  ];
  for (const form of forms) {
    assert.deepEqual(await verifySshsig(sig, msg, NS_RATIFY, [form]), {
      ok: true,
      key: KEY.keyB64,
      namespace: NS_RATIFY,
    });
    assert.equal((await verifySshsig(sig, msg, NS_RATIFY, ["junk", OTHER.line, form])).ok, true);
    assert.equal(normalizeKey(form), KEY.keyB64);
  }
  for (const notIt of [OTHER.keyB64, OTHER.line, `ssh-rsa ${KEY.keyB64}`, "", "AAAA", KEY.keyB64.slice(0, -4)]) {
    assert.equal(codeOf(await verifySshsig(sig, msg, NS_RATIFY, [notIt])), "unknown-key");
  }
  for (const notAKey of ["", "AAAA", `ssh-rsa ${KEY.keyB64}`, KEY.keyB64.slice(0, -4), "two words"]) {
    assert.equal(normalizeKey(notAKey), null);
  }
});

test("the signature covers exactly the bytes of the message, whatever byte view carries them", async () => {
  const msg = enc("exact bytes\n");
  const sig = await sign(KEY, NS_RELEASE, msg);
  const views: unknown[] = [
    msg,
    Buffer.from(msg),
    msg.buffer.slice(msg.byteOffset, msg.byteOffset + msg.length),
    new DataView(msg.buffer, msg.byteOffset, msg.length),
  ];
  for (const v of views) assert.equal((await verifySshsig(sig, loose(v), NS_RELEASE, [KEY.line])).ok, true);
  for (const other of [enc("exact bytes"), enc("exact bytes\n\n"), enc("Exact bytes\n"), new Uint8Array(0)]) {
    assert.equal(codeOf(await verifySshsig(sig, other, NS_RELEASE, [KEY.line])), "bad-signature");
  }
});

test("bad armor, magic, version, key or signature type or length, or an unknown hash is malformed", async () => {
  const msg = enc("malformed\n");
  const good = await sign(KEY, NS_RELEASE, msg);
  const cases: Record<string, string> = {
    "no armor": "just text",
    "armor with no body": "-----BEGIN SSH SIGNATURE-----\n-----END SSH SIGNATURE-----",
    "not base64 inside": "-----BEGIN SSH SIGNATURE-----\n%%%%\n-----END SSH SIGNATURE-----",
    "truncated blob": armor(dearmor(good).slice(0, 40)),
    "bad magic": await sign(KEY, NS_RELEASE, msg, { magic: "SSHXIG" }),
    "version 2": await sign(KEY, NS_RELEASE, msg, { version: 2 }),
    "version 0": await sign(KEY, NS_RELEASE, msg, { version: 0 }),
    "rsa key type": await sign(KEY, NS_RELEASE, msg, { keyType: "ssh-rsa" }),
    "31-byte key": await sign(KEY, NS_RELEASE, msg, { pubRaw: KEY.raw.slice(0, 31) }),
    "33-byte key": await sign(KEY, NS_RELEASE, msg, { pubRaw: u8(KEY.raw, new Uint8Array([0])) }),
    "signature type mismatch": await sign(KEY, NS_RELEASE, msg, { sigType: "ssh-rsa" }),
    "63-byte signature": await sign(KEY, NS_RELEASE, msg, { sig: new Uint8Array(63) }),
    "65-byte signature": await sign(KEY, NS_RELEASE, msg, { sig: new Uint8Array(65) }),
    "sha1 hash": await sign(KEY, NS_RELEASE, msg, { hashAlg: "sha1" }),
    "SHA512 spelled in capitals": await sign(KEY, NS_RELEASE, msg, { hashAlg: "SHA512" }),
    "empty hash name": await sign(KEY, NS_RELEASE, msg, { hashAlg: "" }),
  };
  for (const [name, armored] of Object.entries(cases)) {
    assert.deepEqual(await verifySshsig(armored, msg, NS_RELEASE, [KEY.line]), { ok: false, code: "malformed" }, name);
    assert.deepEqual(keyOfSignature(armored), { ok: false, code: "malformed" }, name);
  }
  assert.deepEqual(keyOfSignature(good), { ok: true, key: KEY.keyB64 });
});

test("wrong-namespace names what was expected and got; unknown-key and bad-signature name the signing key", async () => {
  const msg = enc("reasons\n");
  const sig = await sign(KEY, NS_RATIFY, msg);
  assert.deepEqual(await verifySshsig(sig, msg, NS_RELEASE, [KEY.line]), {
    ok: false,
    code: "wrong-namespace",
    expected: NS_RELEASE,
    got: NS_RATIFY,
  });
  assert.deepEqual(await verifySshsig(sig, msg, NS_RATIFY, [OTHER.line]), {
    ok: false,
    code: "unknown-key",
    key: KEY.keyB64,
  });
  assert.deepEqual(await verifySshsig(sig, enc("reasons!\n"), NS_RATIFY, [KEY.line]), {
    ok: false,
    code: "bad-signature",
    key: KEY.keyB64,
  });
  // The namespace is judged before the key list, and the key list before the signature.
  assert.equal(codeOf(await verifySshsig(sig, enc("other"), NS_RELEASE, [])), "wrong-namespace");
  assert.equal(codeOf(await verifySshsig(sig, enc("other"), NS_RATIFY, [])), "unknown-key");
});

test("crypto-unavailable when the runtime refuses to import the key", async (t) => {
  const msg = enc("no crypto\n");
  const sig = await sign(KEY, NS_RELEASE, msg);
  t.mock.method(globalThis.crypto.subtle, "importKey", async () => {
    throw new Error("Ed25519 not supported");
  });
  assert.deepEqual(await verifySshsig(sig, msg, NS_RELEASE, [KEY.line]), { ok: false, code: "crypto-unavailable" });
});

test("verifying never throws, whatever it is given", async () => {
  const msg = enc("never throws\n");
  const good = await sign(KEY, NS_RELEASE, msg);
  const armoreds: unknown[] = [
    undefined,
    null,
    0,
    42,
    {},
    [],
    "",
    good,
    good.replace(/[A-Z]/g, "a"),
    armor(new Uint8Array(3)),
    {
      toString() {
        throw new Error("hostile");
      },
    },
  ];
  const messages: unknown[] = [undefined, null, "a string", 12, {}, [1, 2], msg, new Uint8Array(0)];
  const namespaces: unknown[] = [undefined, null, NS_RELEASE, 7, {}];
  const keyLists: unknown[] = [
    undefined,
    null,
    "a string",
    [KEY.line],
    [null, undefined, 3, {}, KEY.line],
    { length: 2 },
  ];
  for (const a of armoreds)
    for (const m of messages)
      for (const n of namespaces)
        for (const k of keyLists) {
          const r = await verifySshsig(loose(a), loose(m), loose(n), loose(k));
          if (r.ok) assert.ok(a === good && n === NS_RELEASE && m === msg);
          else assert.ok(CODES.includes(r.code), r.code);
        }
  for (const a of armoreds) assert.doesNotThrow(() => keyOfSignature(loose(a)));
  for (let n = 0; n < 300; n++) {
    const blob = webcrypto.getRandomValues(new Uint8Array(n));
    const r = await verifySshsig(armor(u8(enc("SSHSIG"), blob)), msg, NS_RELEASE, [KEY.line]);
    assert.equal(r.ok, false);
  }
});

// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
test("a signature never verifies for another namespace or message, and every tampered signature is bad-signature", async () => {
  const messages = [
    enc("m1\n"),
    ratifyStatement("B", hex("0".repeat(64))),
    caseRatifyStatement("B", 1, hex("0".repeat(64))),
    captureAccountStatement(hex("0".repeat(64)), "my account\nof the capture\n"),
    captureAccountStatement(hex("0".repeat(64)), ""),
  ];
  for (const [i, m] of messages.entries()) {
    const sig = await sign(KEY, NS_RATIFY, m);
    for (const [j, other] of messages.entries()) {
      const r = await verifySshsig(sig, other, NS_RATIFY, [KEY.line]);
      assert.equal(r.ok, i === j);
      if (i !== j) assert.equal(codeOf(r), "bad-signature");
    }
    for (const ns of [NS_RELEASE, NS_FLEET, NS_NOTICE, NS_DOCKET, NS_RELEASE_NOTICE, "", "bio-ratify ", "BIO-RATIFY"]) {
      assert.equal(codeOf(await verifySshsig(sig, m, loose(ns), [KEY.line])), "wrong-namespace");
    }
    for (let bit = 0; bit < m.length * 8; bit += 3) {
      const t = m.slice();
      t[bit >> 3] = (t[bit >> 3] ?? 0) ^ (1 << (bit & 7));
      assert.equal(codeOf(await verifySshsig(sig, t, NS_RATIFY, [KEY.line])), "bad-signature");
    }
  }
  const m = enc("tamper the signature\n");
  const sig = await sign(KEY, NS_RELEASE, m);
  for (let bit = 0; bit < 512; bit++) {
    const r = await verifySshsig(flipSignatureBit(sig, bit), m, NS_RELEASE, [KEY.line]);
    assert.equal(codeOf(r), "bad-signature", `bit ${bit}`);
  }
  // A key substituted into someone else's signature does not carry it.
  const swapped = await sign(OTHER as TestKey, NS_RELEASE, m, { sig: dearmor(sig).slice(-64) });
  assert.equal(codeOf(await verifySshsig(swapped, m, NS_RELEASE, [KEY.line, OTHER.line])), "bad-signature");
});
