import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createPrivateKey, createPublicKey } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  fleetStatement,
  type Namespace,
  NS_FLEET,
  NS_RATIFY,
  NS_RELEASE,
  signerPublicLine,
  signSshsig,
  verifySshsig,
} from "../contract.ts";
import { b64, enc, keygenVerifies, loose, NO_SSH_KEYGEN, scratchDir } from "./helpers.ts";

const DIR = scratchDir("found-signatures-signer-");

const envelope = (seed: Uint8Array, label = "bio-release"): string => `BIOKEY-RAW1.${label}.${b64(seed)}`;
const seedOf = (k: number): Uint8Array => new Uint8Array(32).map((_, i) => (i * k + 7) % 256);
const SEED = seedOf(31);
const ENV = envelope(SEED);

// RFC 8032 §7.1, test 1: a seed and the public key it gives.
const RFC8032 = {
  seed: new Uint8Array(Buffer.from("9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60", "hex")),
  pub: Buffer.from("d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a", "hex"),
};

async function signed(env: string, msg: Uint8Array, ns: Namespace): Promise<string> {
  const r = await signSshsig(env, msg, ns);
  assert.ok(r.ok, JSON.stringify(r));
  return r.armored;
}
async function publicLine(env: string, comment?: string): Promise<string> {
  const r = comment === undefined ? await signerPublicLine(env) : await signerPublicLine(env, comment);
  assert.ok(r.ok, JSON.stringify(r));
  return r.line;
}
const codeOf = (r: { ok: boolean; code?: string }): string => (r.ok ? "ok" : (r.code ?? ""));

/** An independent reader of the SSHSIG blob, from PROTOCOL.sshsig. */
function readBlob(armored: string) {
  const m = /^-----BEGIN SSH SIGNATURE-----\n([\s\S]*)\n-----END SSH SIGNATURE-----\n$/.exec(armored);
  assert.ok(m?.[1] !== undefined, "armor");
  const lines = m[1].split("\n");
  for (const [i, l] of lines.entries()) {
    assert.match(l, /^[A-Za-z0-9+/=]+$/);
    if (i < lines.length - 1) assert.equal(l.length, 70, "wrapped at 70 columns");
    else assert.ok(l.length > 0 && l.length <= 70, "last line");
  }
  const blob = Buffer.from(lines.join(""), "base64");
  assert.equal(b64(blob), lines.join(""), "canonical base64");
  let o = 0;
  const bytes = (n: number): Buffer => {
    assert.ok(o + n <= blob.length, "truncated");
    const v = blob.subarray(o, o + n);
    o += n;
    return v;
  };
  const str = (): Buffer => bytes(bytes(4).readUInt32BE(0));
  const magic = bytes(6).toString();
  const version = bytes(4).readUInt32BE(0);
  const pub = str();
  const namespace = str().toString();
  const reserved = str();
  const hashAlg = str().toString();
  const sig = str();
  assert.equal(o, blob.length, "no trailing bytes");
  const sub = (b: Buffer) => {
    const n1 = b.readUInt32BE(0);
    const t = b.subarray(4, 4 + n1).toString();
    const n2 = b.readUInt32BE(4 + n1);
    const v = b.subarray(8 + n1, 8 + n1 + n2);
    assert.equal(8 + n1 + n2, b.length);
    return { t, v };
  };
  return { magic, version, pub: sub(pub), pubBlob: pub, namespace, reserved, hashAlg, sig: sub(sig) };
}

/** A fresh ssh-keygen key, with its seed read out of the openssh-key-v1 file. */
function keygenKey() {
  const d = mkdtempSync(join(DIR, "kg-"));
  execFileSync("ssh-keygen", ["-t", "ed25519", "-N", "", "-C", "fresh", "-f", join(d, "k"), "-q"]);
  const raw = Buffer.from(
    readFileSync(join(d, "k"), "utf8")
      .replace(/-----[^-]+-----/g, "")
      .replace(/\s+/g, ""),
    "base64",
  );
  let o = 15;
  const str = (): Buffer => {
    const n = raw.readUInt32BE(o);
    const v = raw.subarray(o + 4, o + 4 + n);
    o += 4 + n;
    return v;
  };
  assert.equal(str().toString(), "none");
  str();
  str();
  assert.equal(raw.readUInt32BE(o), 1);
  o += 4;
  str();
  const priv = str();
  let p = 8;
  const pstr = (): Buffer => {
    const n = priv.readUInt32BE(p);
    const v = priv.subarray(p + 4, p + 4 + n);
    p += 4 + n;
    return v;
  };
  assert.equal(pstr().toString(), "ssh-ed25519");
  const pub = pstr();
  const sk = pstr();
  assert.deepEqual(sk.subarray(32), pub);
  return {
    file: join(d, "k"),
    seed: new Uint8Array(sk.subarray(0, 32)),
    pubLine: readFileSync(join(d, "k.pub"), "utf8").trim(),
  };
}

function keygenSign(file: string, namespace: string, message: Uint8Array): string {
  const m = join(mkdtempSync(join(DIR, "ks-")), "m");
  writeFileSync(m, message);
  execFileSync("ssh-keygen", ["-Y", "sign", "-f", file, "-n", namespace, m], { stdio: ["ignore", "ignore", "ignore"] });
  return readFileSync(`${m}.sig`, "utf8");
}

const fleet = fleetStatement({
  version: "1.0.0",
  plane: { sha256: "a".repeat(64), bytes: 1, asset: "p.mjs" },
  members: [],
});
assert.ok(fleet.ok);
const MESSAGES = [
  new Uint8Array(0),
  enc("hello bio release\n"),
  new Uint8Array(70_000).map((_, i) => (i * 131 + 17) % 251),
  enc(fleet.text),
];
const NAMESPACES: Namespace[] = [
  NS_RELEASE,
  NS_RATIFY,
  NS_FLEET,
  loose("x"),
  loose("a-namespace-long-enough-to-move-the-wrap-points"),
];

test("a signature is a version-1 SSHSIG: ssh-ed25519 key and signature, the namespace, empty reserved, sha512", async () => {
  const pubB64 = (await publicLine(ENV)).split(" ")[1];
  for (const ns of NAMESPACES)
    for (const msg of MESSAGES) {
      const b = readBlob(await signed(ENV, msg, ns));
      assert.equal(b.magic, "SSHSIG");
      assert.equal(b.version, 1);
      assert.equal(b.pub.t, "ssh-ed25519");
      assert.equal(b.pub.v.length, 32);
      assert.equal(b64(b.pubBlob), pubB64);
      assert.equal(b.namespace, ns);
      assert.equal(b.reserved.length, 0);
      assert.equal(b.hashAlg, "sha512");
      assert.equal(b.sig.t, "ssh-ed25519");
      assert.equal(b.sig.v.length, 64);
    }
});

test("a signature verifies for its namespace and key, and for no other namespace, key or message", async () => {
  const pub = await publicLine(ENV);
  const otherPub = await publicLine(envelope(seedOf(5)));
  for (const ns of NAMESPACES)
    for (const msg of MESSAGES) {
      const sig = await signed(ENV, msg, ns);
      assert.deepEqual(await verifySshsig(sig, msg, ns, [pub]), { ok: true, key: pub.split(" ")[1], namespace: ns });
      for (const other of NAMESPACES.filter((n) => n !== ns)) {
        assert.equal(codeOf(await verifySshsig(sig, msg, other, [pub])), "wrong-namespace");
      }
      assert.equal(codeOf(await verifySshsig(sig, msg, ns, [otherPub])), "unknown-key");
      const changed = msg.length ? Uint8Array.from(msg, (x, i) => (i === msg.length - 1 ? x ^ 1 : x)) : enc("x");
      assert.equal(codeOf(await verifySshsig(sig, changed, ns, [pub])), "bad-signature");
    }
});

test("signing covers the exact bytes of the message, whatever byte view carries them", async () => {
  const msg = enc("exact bytes\n");
  const want = await signed(ENV, msg, NS_RELEASE);
  for (const v of [Buffer.from(msg), new Uint8Array(msg), new Uint8Array(Buffer.from("xxexact bytes\n")).subarray(2)]) {
    assert.equal(await signed(ENV, v, NS_RELEASE), want);
  }
  assert.equal((await verifySshsig(want, msg, NS_RELEASE, [await publicLine(ENV)])).ok, true);
});

test("the same inputs sign the same output, and a different seed, message or namespace a different one", async () => {
  const msg = enc("deterministic\n");
  const one = await signed(ENV, msg, NS_RELEASE);
  for (let i = 0; i < 5; i++) assert.equal(await signed(ENV, msg, NS_RELEASE), one);
  assert.equal(await signed(`  ${ENV}\n`, msg, NS_RELEASE), one);
  assert.equal(await signed(envelope(SEED, "another-label"), msg, NS_RELEASE), one);
  assert.notEqual(await signed(envelope(seedOf(3)), msg, NS_RELEASE), one);
  assert.notEqual(await signed(ENV, enc("deterministic!\n"), NS_RELEASE), one);
  assert.notEqual(await signed(ENV, msg, NS_RATIFY), one);
});

// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("stock ssh-keygen accepts a signature for its namespace and key, and refuses another namespace or message", {
  skip: NO_SSH_KEYGEN,
}, async () => {
  for (const seed of [SEED, seedOf(97), RFC8032.seed]) {
    const env = envelope(seed);
    const pub = await publicLine(env);
    for (const ns of NAMESPACES)
      for (const msg of MESSAGES) {
        assert.equal(keygenVerifies(DIR, pub, ns, await signed(env, msg, ns), msg), true, `${ns} ${msg.length}`);
      }
    const msg = enc("refuse me\n");
    const sig = await signed(env, msg, NS_RELEASE);
    assert.equal(keygenVerifies(DIR, pub, NS_RATIFY, sig, msg), false);
    assert.equal(keygenVerifies(DIR, pub, NS_RELEASE, sig, enc("refuse me!\n")), false);
  }
});

// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("with an ssh-keygen key's seed, the signature is byte for byte what ssh-keygen -Y sign writes", {
  skip: NO_SSH_KEYGEN,
}, async () => {
  for (let i = 0; i < 3; i++) {
    const k = keygenKey();
    const env = envelope(k.seed);
    assert.equal(await publicLine(env, "fresh"), k.pubLine);
    for (const ns of [NS_RELEASE, NS_FLEET])
      for (const msg of MESSAGES) {
        assert.equal(await signed(env, msg, ns), keygenSign(k.file, ns, msg), `${ns} ${msg.length}`);
      }
  }
});

test("an envelope is read with surrounding whitespace ignored, whatever its label", async () => {
  for (const [label, seed] of [
    ["bio-release", SEED],
    ["bio-ratify", seedOf(9)],
    ["", seedOf(1)],
    ["any label", RFC8032.seed],
  ] as const) {
    const env = envelope(seed, label);
    const want = await signed(envelope(seed), enc("m"), NS_RELEASE);
    for (const text of [env, `  ${env}`, `${env}\n`, `\t\n${env} \r\n`]) {
      assert.equal(await signed(text, enc("m"), NS_RELEASE), want);
    }
  }
});

test("any other shape is not-an-envelope, and a seed of another length is seed-length with its length", async () => {
  const shapes: unknown[] = [
    undefined,
    null,
    "",
    "   ",
    0,
    42,
    {},
    [],
    "BIOKEY-RAW1",
    "BIOKEY-RAW1.",
    "BIOKEY-RAW1.bio-release",
    "BIOKEY-RAW1.bio-release.",
    `BIOKEY1.bio-release.${b64(SEED)}`,
    `biokey-raw1.bio-release.${b64(SEED)}`,
    `BIOKEY-RAW2.bio-release.${b64(SEED)}`,
    `XBIOKEY-RAW1.bio-release.${b64(SEED)}`,
    `BIOKEY-RAW1.bio-release.${b64(SEED)}.extra`,
    `BIOKEY-RAW1.bio.release.${b64(SEED)}`,
    `BIOKEY-RAW1.bio-release.${b64(SEED).slice(0, 20)} ${b64(SEED).slice(20)}`,
    `BIOKEY-RAW1.bio-release.${b64(SEED).slice(0, 20)}\n${b64(SEED).slice(20)}`,
    `BIOKEY-RAW1.bio-release.${b64(SEED).replace("=", "")}`,
    `BIOKEY-RAW1.bio-release.${b64(SEED)}!`,
    `BIOKEY-RAW1.bio-release.%%%%${b64(SEED)}`,
    `prefix BIOKEY-RAW1.bio-release.${b64(SEED)}`,
  ];
  const calls = [
    (e: unknown) => signSshsig(loose(e), enc("m"), NS_RELEASE),
    (e: unknown) => signerPublicLine(loose(e)),
  ];
  for (const call of calls) {
    for (const s of shapes) assert.deepEqual(await call(s), { ok: false, code: "not-an-envelope" }, String(s));
    assert.deepEqual(await call(`BIOKEY-RAW1.bio-release.${b64(new Uint8Array(0))}`), {
      ok: false,
      code: "not-an-envelope",
    });
    for (const n of [1, 16, 31, 33, 64]) {
      const env = `BIOKEY-RAW1.bio-release.${b64(new Uint8Array(n).fill(5))}`;
      assert.deepEqual(await call(env), { ok: false, code: "seed-length", bytes: n }, `${n} bytes`);
    }
  }
});

test("the public line is the envelope key's ssh-ed25519 line, with the comment given or bio-release", async () => {
  const rfc = envelope(RFC8032.seed);
  const wire = Buffer.concat([
    Buffer.from([0, 0, 0, 11]),
    Buffer.from("ssh-ed25519"),
    Buffer.from([0, 0, 0, 32]),
    RFC8032.pub,
  ]);
  assert.equal(await publicLine(rfc), `ssh-ed25519 ${b64(wire)} bio-release`);
  assert.equal(await publicLine(rfc, "operator@release"), `ssh-ed25519 ${b64(wire)} operator@release`);
  assert.equal(await publicLine(` ${rfc}\n`), await publicLine(rfc));
  for (const k of [3, 11, 200]) {
    assert.match(
      await publicLine(envelope(seedOf(k))),
      /^ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43} bio-release$/,
    );
  }
  assert.notEqual(await publicLine(envelope(seedOf(3))), await publicLine(envelope(seedOf(4))));
});

test("the public line agrees with an independent node:crypto derivation of the same seed", async () => {
  for (const seed of [SEED, seedOf(13), RFC8032.seed, new Uint8Array(32).map((_, i) => (i * 19 + 2) % 256)]) {
    const pkcs8 = Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), Buffer.from(seed)]);
    const priv = createPrivateKey({ key: pkcs8, format: "der", type: "pkcs8" });
    const x = Buffer.from(String(createPublicKey(priv).export({ format: "jwk" }).x), "base64url");
    const wire = Buffer.concat([Buffer.from([0, 0, 0, 11]), Buffer.from("ssh-ed25519"), Buffer.from([0, 0, 0, 32]), x]);
    assert.equal(await publicLine(envelope(seed)), `ssh-ed25519 ${b64(wire)} bio-release`);
  }
});

test("a signature and a public line carry no form of the seed", async () => {
  for (const seed of [SEED, seedOf(55), RFC8032.seed]) {
    const env = envelope(seed);
    const forms = [b64(seed), Buffer.from(seed).toString("hex"), Buffer.from(seed).toString("base64url")];
    const outputs = [await publicLine(env), await publicLine(env, "c")];
    for (const ns of NAMESPACES) outputs.push(await signed(env, enc("m\n"), ns));
    for (const out of outputs) {
      for (const f of forms) assert.ok(!out.includes(f), "a textual form of the seed");
      const bytes = out.startsWith("ssh-ed25519")
        ? Buffer.from(out.split(" ")[1] ?? "", "base64")
        : Buffer.from(out.replace(/-----[^-]+-----/g, "").replace(/\s+/g, ""), "base64");
      assert.equal(bytes.indexOf(Buffer.from(seed)), -1, "the seed's bytes");
      assert.equal(bytes.indexOf(Buffer.from(seed).subarray(0, 8)), -1, "a run of the seed's bytes");
    }
  }
});

test("signing and the public line print nothing and write no file", () => {
  const work = mkdtempSync(join(DIR, "quiet-"));
  const contractPath = fileURLToPath(new URL("../contract.ts", import.meta.url));
  const child = `
    const said = [];
    for (const k of ["log", "info", "warn", "error", "debug", "trace", "dir"]) console[k] = () => said.push(k);
    for (const s of [process.stdout, process.stderr]) s.write = () => { said.push("write"); return true; };
    const s = await import(${JSON.stringify(contractPath)});
    const env = ${JSON.stringify(ENV)};
    const out = [await s.signSshsig(env, new TextEncoder().encode("m"), "bio-release"), await s.signerPublicLine(env)];
    await s.signSshsig(env + "!", new Uint8Array(1), "bio-release");
    await s.signerPublicLine("BIOKEY-RAW1.x.AAAA");
    const { writeSync } = await import("node:fs");
    writeSync(3, JSON.stringify({ said, ok: out.map((r) => r.ok) }));
  `;
  const r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", child], {
    cwd: work,
    env: { ...process.env, HOME: work, TMPDIR: work },
    stdio: ["ignore", "pipe", "pipe", "pipe"],
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, "");
  assert.equal(r.stderr, "");
  assert.deepEqual(JSON.parse(String(r.output[3])), { said: [], ok: [true, true] });
  assert.deepEqual(readdirSync(work), []);
});
