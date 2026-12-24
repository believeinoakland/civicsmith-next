import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash, generateKeyPairSync, sign as signBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  armorDeviceAnswer,
  type DeviceAnswer,
  deviceChallenge,
  deviceKeyOf,
  keyKind,
  keyLine,
  keyOfSignature,
  NS_DOCKET,
  NS_RATIFY,
  normalizeKey,
  type SshPublicKey,
  stateTogether,
  verifySshsig,
} from "../contract.ts";
import { enc, NO_SSH_KEYGEN, newKey, scratchDir, sign, u8, u32 } from "./helpers.ts";

const ADDRESS = "oversight.example.org";
const sha256 = (bytes: Uint8Array): Uint8Array => new Uint8Array(createHash("sha256").update(bytes).digest());

interface Answering {
  readonly origin?: string;
  readonly flags?: number;
  readonly more?: Uint8Array;
  readonly rest?: string;
  readonly address?: string;
  readonly challenge?: Uint8Array;
}

/** A device written from the Web Authentication standard, over a throwaway key made for `ADDRESS`. */
function device() {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const spki = new Uint8Array(publicKey.export({ type: "spki", format: "der" }));
  const key = deviceKeyOf(spki, ADDRESS);
  assert.ok(key);
  const answer = async (message: Uint8Array, o: Answering = {}): Promise<DeviceAnswer> => {
    const challenge = Buffer.from(o.challenge ?? (await deviceChallenge(message, NS_RATIFY))).toString("base64url");
    const clientDataJSON = enc(
      `{"type":"webauthn.get","challenge":"${challenge}","origin":"${o.origin ?? `https://${ADDRESS}`}",${o.rest ?? '"crossOrigin":false'}}`,
    );
    const authenticatorData = u8(
      sha256(enc(o.address ?? ADDRESS)),
      Uint8Array.of(o.flags ?? 0x05),
      u32(7),
      o.more ?? new Uint8Array(0),
    );
    const signature = new Uint8Array(signBytes("sha256", u8(authenticatorData, sha256(clientDataJSON)), privateKey));
    return { clientDataJSON, authenticatorData, signature };
  };
  const armored = async (message: Uint8Array, o: Answering = {}): Promise<string> => {
    const made = armorDeviceAnswer(key, NS_RATIFY, await answer(message, o));
    assert.ok(made.ok);
    return made.armored;
  };
  return { key, spki, answer, armored };
}

/** What stock OpenSSH says of a signature: whether it is a good one. */
function keygenVerifies(key: SshPublicKey, armored: string, message: Uint8Array): boolean {
  const dir = scratchDir("device-");
  writeFileSync(join(dir, "allowed"), `owner ${keyLine(key)}\n`);
  writeFileSync(join(dir, "sig"), armored);
  const args = ["-Y", "verify", "-n", NS_RATIFY, "-f", join(dir, "allowed"), "-I", "owner", "-s", join(dir, "sig")];
  return spawnSync("ssh-keygen", args, { input: message }).status === 0;
}

const MESSAGE = enc("bio-ratify INQ-2026-0001 the finding\n");

// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
test("a device's answer is a signature by its key, over the one statement and in the one namespace", async () => {
  const { key, armored } = device();
  // The numbers a signature is made of vary in length on the wire, each about every other time, so several are made.
  for (let i = 0; i < 20; i++) {
    const signature = await armored(MESSAGE);
    assert.deepEqual(await verifySshsig(signature, MESSAGE, NS_RATIFY, [keyLine(key)]), {
      ok: true,
      key,
      namespace: NS_RATIFY,
    });
  }
  const signature = await armored(MESSAGE);
  assert.deepEqual(keyOfSignature(signature), { ok: true, key });
  const code = async (message: Uint8Array, namespace: typeof NS_RATIFY | typeof NS_DOCKET, keys: readonly string[]) => {
    const judged = await verifySshsig(signature, message, namespace, keys);
    return judged.ok ? "ok" : judged.code;
  };
  assert.equal(await code(enc("another"), NS_RATIFY, [key]), "bad-signature");
  assert.equal(await code(MESSAGE, NS_DOCKET, [key]), "wrong-namespace");
  assert.equal(await code(MESSAGE, NS_RATIFY, [device().key]), "unknown-key");
});

// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
test("stock ssh-keygen verifies a device's signature, and refuses it over anything else", {
  skip: NO_SSH_KEYGEN,
}, async () => {
  const { key, armored } = device();
  const signature = await armored(MESSAGE);
  assert.equal(keygenVerifies(key, signature, MESSAGE), true);
  assert.equal(keygenVerifies(key, signature, enc("another")), false);
});

test("an answer is refused where nobody was there, from another address, or with more of the device in it", async () => {
  const { key, answer } = device();
  const packed = async (o: Answering) => armorDeviceAnswer(key, NS_RATIFY, await answer(MESSAGE, o));
  const refused: Record<string, Answering> = {
    "nobody was there": { flags: 0x04 },
    "another site": { origin: "https://oversight.example.org.evil.example" },
    "a site whose name only ends alike": { origin: "https://evil-oversight.example.org" },
    "no secure connection": { origin: `http://${ADDRESS}` },
    "inside another site's page": { rest: '"crossOrigin":true,"topOrigin":"https://evil.example"' },
    "inside another site's page, said later": { rest: '"topOrigin":"https://evil.example","crossOrigin":true' },
    "a field that tells of the device": { rest: '"crossOrigin":false,"androidPackageName":"com.android.chrome"' },
    "an extension's output": { flags: 0x85, more: Uint8Array.of(0xa0) },
    "an extension told and not given": { flags: 0x85 },
    "an account of the device": { flags: 0x45 },
  };
  for (const [name, o] of Object.entries(refused)) assert.equal((await packed(o)).ok, false, name);
  assert.equal((await packed({ origin: `https://www.${ADDRESS}:8443` })).ok, true);
  // Chromium's `client_data_json.cc` adds this to one answer in five.
  const added = `"other_keys_can_be_added_here":"do not compare clientDataJSON against a template. See https://goo.gl/yabPex"`;
  assert.equal((await packed({ rest: `"crossOrigin":false,${added}` })).ok, true);
  // Bound to another address, or answering another challenge: well formed, and not this key's signature of this.
  for (const o of [{ address: "evil.example" }, { challenge: enc("another") }]) {
    const made = await packed(o);
    assert.ok(made.ok);
    const judged = await verifySshsig(made.armored, MESSAGE, NS_RATIFY, [key]);
    assert.equal(judged.ok ? "ok" : judged.code, "bad-signature");
  }
});

test("a device's key is read from what the browser gives, and named by one text", () => {
  const { key, spki } = device();
  assert.equal(keyKind(key), "device");
  assert.equal(normalizeKey(key), key);
  assert.equal(normalizeKey(`${keyLine(key)} a comment`), key);
  assert.equal(normalizeKey(`owner@example.org ${keyLine(key)}`), key);
  assert.equal(normalizeKey(`ssh-ed25519 ${key}`), null);
  assert.equal(normalizeKey(key.replace(/=*$/, "AAAA")), null);
  assert.notEqual(deviceKeyOf(spki, "another.example.org"), key);
  for (const address of ["", "ssh:", "https://a.example", "A.example", "a.example\n"])
    assert.equal(deviceKeyOf(spki, address), null, address);
  const other = generateKeyPairSync("ed25519").publicKey.export({ type: "spki", format: "der" });
  assert.equal(deviceKeyOf(new Uint8Array(other), ADDRESS), null);
});

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
test("one signature over several statements is each one's own, by a key of either kind", async () => {
  const held = device();
  const personal = await newKey();
  for (const count of [1, 2, 3, 6, 7]) {
    const statements = Array.from({ length: count }, (_, i) => enc(`bio-ratify INQ-2026-${i} digest\n`));
    const joined = await stateTogether(statements);
    assert.ok(joined.ok);
    assert.equal(joined.after.length, count);
    for (const [key, once] of [
      [held.key, await held.armored(joined.statement)],
      [personal.keyB64, await sign(personal, NS_RATIFY, joined.statement)],
    ] as const)
      for (const [i, after] of joined.after.entries())
        for (const [j, statement] of statements.entries()) {
          const judged = await verifySshsig(once + after, statement, NS_RATIFY, [key]);
          assert.equal(judged.ok ? "ok" : judged.code, i === j ? "ok" : "bad-signature", `${count}: ${i}, ${j}`);
        }
  }
});

test("a damaged account of what a statement was signed with is refused, and no statements can't be joined", async () => {
  const { key, armored } = device();
  const joined = await stateTogether([MESSAGE, enc("another"), enc("a third")]);
  assert.ok(joined.ok);
  const [after = ""] = joined.after;
  const once = await armored(joined.statement);
  const code = async (text: string) => {
    const judged = await verifySshsig(once + text, MESSAGE, NS_RATIFY, [key]);
    return judged.ok ? "ok" : judged.code;
  };
  assert.equal(await code(after.replace(/\n/g, "\r\n")), "ok");
  assert.equal(await code(after.replace("right", "left")), "bad-signature");
  assert.equal(await code(after.split("\n").slice(0, 2).join("\n")), "bad-signature");
  assert.equal(await code(`${after}more\n`), "malformed");
  assert.equal(await code("civicsmith-together\n"), "malformed");
  assert.equal(await code(""), "bad-signature");
  assert.deepEqual(await stateTogether([]), { ok: false, code: "malformed" });
});

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
test("one signature over several statements is over no pair of them, nor of any a statement names", async () => {
  const { key, armored } = device();
  const hex = (text: string) => createHash("sha256").update(text).digest("hex");
  const marked = (text: string) => hex(`civicsmith-statement\n${text}`);
  const isTaken = async (signature: string, message: string) =>
    (await verifySshsig(signature, enc(message), NS_RATIFY, [key])).ok;

  const texts = ["a\n", "b\n", "c\n", "d\n"];
  const joined = await stateTogether(texts.map(enc));
  assert.ok(joined.ok);
  const [token, , ...above] = (joined.after[0] ?? "").split("\n");
  const fromPair = `${await armored(joined.statement)}${[token, ...above].join("\n")}`;
  for (const digest of [hex, marked])
    assert.equal(await isTaken(fromPair, `civicsmith-pair ${digest("a\n")} ${digest("b\n")}\n`), false);

  const hidden = `civicsmith-pair ${marked("a\n")} ${marked("b\n")}\n`;
  const naming = await stateTogether([enc(hidden), enc("c\n")]);
  assert.ok(naming.ok);
  const own = `${await armored(naming.statement)}${naming.after[0]}`;
  assert.equal(await isTaken(own, hidden), true);
  const beneath = own.replace("civicsmith-together\n", `civicsmith-together\nright ${marked("b\n")}\n`);
  assert.equal(await isTaken(beneath, "a\n"), false);
  assert.equal((await stateTogether([enc(`civicsmith-together ${hex(hidden)}\n`)])).ok, false);
});

// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
test("a shell, sha256sum and ssh-keygen are enough to check one of several statements signed together", {
  skip: NO_SSH_KEYGEN,
}, async () => {
  const { key, armored } = device();
  const statements = [MESSAGE, enc("another"), enc("a third"), enc("a fourth"), enc("a fifth")];
  const joined = await stateTogether(statements);
  assert.ok(joined.ok);
  const once = await armored(joined.statement);
  const script = `
    digest=$( (echo civicsmith-statement; cat statement) | sha256sum | cut -d' ' -f1)
    while read -r side other; do
      case $side in
        left) digest=$(printf 'civicsmith-pair %s %s\\n' "$other" "$digest" | sha256sum | cut -d' ' -f1) ;;
        right) digest=$(printf 'civicsmith-pair %s %s\\n' "$digest" "$other" | sha256sum | cut -d' ' -f1) ;;
      esac
    done < sig
    printf 'civicsmith-together %s\\n' "$digest" | ssh-keygen -Y verify -n bio-ratify -f allowed -I owner -s sig`;
  for (const [i, statement] of statements.entries()) {
    const cwd = scratchDir("together-");
    writeFileSync(join(cwd, "statement"), statement);
    writeFileSync(join(cwd, "sig"), once + joined.after[i]);
    writeFileSync(join(cwd, "allowed"), `owner ${keyLine(key)}\n`);
    assert.match(execFileSync("sh", ["-c", script], { cwd, encoding: "utf8" }), /Good "bio-ratify" signature/);
  }
});
