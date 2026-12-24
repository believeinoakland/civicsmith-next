// The member's key, made, kept, moved and used, over the cryptography of Node, which is the browser's,
// and over a stand-in for a device that answers as Web Authentication states.

import assert from "node:assert/strict";
import { test } from "node:test";
import { crc32 } from "node:zlib";
import { type Namespace, verifySshsig } from "@civicsmith/found-signatures";
import { SIGNING_KEY_KINDS, type SigningKey } from "@civicsmith/kernel-credentials";
import type { Actor } from "@civicsmith/kernel-store";
import {
  type DeviceKey,
  deviceKeyFrom,
  KEY_KINDS,
  type KeyBrowser,
  keepKey,
  keptKey,
  keyFileOf,
  type MemberKey,
  makeKey,
  type Opening,
  type PersonalKey,
  readKeyFile,
  removeKey,
  signWith,
} from "../contract.ts";

const PASSPHRASE = "three gray herons at Merritt";
const OPENING: Opening & { kind: "personal" } = { kind: "personal", passphrase: PASSPHRASE };
const WRONG: Opening = { kind: "personal", passphrase: "three gray herons at Temescal" };
const ANA = "member-ana" as Actor;
const BEN = "member-ben" as Actor;

/** A device: its storage, and all of the private half that was ever read out of the cryptography on it. */
function device() {
  const held = new Map<string, string>();
  const read: Buffer[] = [];
  const localStorage = {
    getItem: (name: string) => held.get(name) ?? null,
    setItem: (name: string, value: string) => void held.set(name, value),
    removeItem: (name: string) => void held.delete(name),
  } as Storage;
  const subtle = new Proxy(crypto.subtle, {
    get: (real, name) => {
      const method = Reflect.get(real, name) as (...given: unknown[]) => Promise<ArrayBuffer>;
      return async (...given: unknown[]) => {
        const answer = await method.apply(real, given);
        if (name === "exportKey" && given[0] === "pkcs8") read.push(Buffer.from(answer.slice(0)));
        return answer;
      };
    },
  });
  const browser = {
    crypto: { subtle, getRandomValues: (into: Uint8Array<ArrayBuffer>) => crypto.getRandomValues(into) },
    localStorage,
    File,
  } as unknown as KeyBrowser;
  return { browser, held, read };
}

async function made(browser: KeyBrowser, opening: Opening & { kind: "personal" } = OPENING): Promise<PersonalKey> {
  const key = await makeKey(browser, opening);
  assert.ok(key.ok && key.value.kind === "personal");
  return key.value;
}

/** A key's text with some of it changed on purpose, and the check the contract states made anew over it. */
function remade(key: MemberKey, changed: Readonly<Record<string, string>>): File {
  const text = { ...(JSON.parse(key.text) as Record<string, string>), ...changed };
  const check = crc32(`${text.key} ${text.salt} ${text.iv} ${text.sealed}`).toString(16).padStart(8, "0");
  return new File([JSON.stringify({ ...text, check })], "key.json");
}

const verified = (signature: string | undefined, text: string, namespace: Namespace, key: MemberKey) =>
  verifySshsig(signature as string, new TextEncoder().encode(text), namespace, [key.key]);

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:1446gt — Sign in the browser with a key the browser holds
test("a key kept on the device signs each text it was given, once opened, and nothing else", async () => {
  const { browser } = device();
  const key = await made(browser);
  assert.deepEqual(keepKey(browser, ANA, key), { ok: true, value: true });
  const kept = keptKey(browser, ANA);
  assert.ok(kept.ok && kept.value !== null);
  assert.equal(kept.value.key, key.key);

  const texts = ["bio-ratify-case CASE-1 1 aa\n", "bio-ratify Q-2 bb\n", "Año, exactly as shown"];
  const shown = [...texts];
  const signing = signWith(browser, kept.value, OPENING, "bio-ratify", texts);
  texts[0] = "put in while the key was being opened";
  const signed = await signing;
  assert.ok(signed.ok);
  assert.equal(signed.value.key, key.key);
  assert.equal(signed.value.signatures.length, shown.length);
  for (const [at, text] of shown.entries())
    assert.equal((await verified(signed.value.signatures[at], text, "bio-ratify", key)).ok, true);
  const elsewhere = await verified(signed.value.signatures[0], shown[0] as string, "bio-docket", key);
  assert.equal(!elsewhere.ok && elsewhere.code, "wrong-namespace");
});

// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
test("what the device and the file hold is sealed: only the passphrase opens it, and only beside its own public half", async () => {
  const { browser, held, read } = device();
  const key = await made(browser);
  const other = await made(browser);
  keepKey(browser, ANA, key);
  const everywhere = [...held.entries()].flat().join("\n") + (await keyFileOf(browser, key).text());
  assert.equal(everywhere.includes(PASSPHRASE), false);
  assert.equal(read.length, 2);
  // The last 32 bytes of an Ed25519 key in PKCS #8 are the secret itself.
  for (const secret of read.flatMap((bytes) => [bytes, bytes.subarray(-32)]))
    for (const form of ["base64", "base64url", "hex"] as const)
      assert.equal(everywhere.includes(secret.toString(form).replace(/=+$/, "")), false);

  assert.deepEqual(await signWith(browser, key, WRONG, "bio-ratify", ["a"]), { ok: false, code: "passphrase_wrong" });
  assert.deepEqual(await signWith(browser, key, WRONG, "bio-ratify", []), { ok: false, code: "passphrase_wrong" });

  const swapped = await readKeyFile(remade(key, { key: other.key }));
  assert.ok(swapped.ok);
  assert.equal(swapped.value.key, other.key);
  assert.equal((await signWith(browser, swapped.value, OPENING, "bio-ratify", ["a"])).ok, false);
});

test("a device keeps one key for each member, tells one nothing of another's, and never writes over a key", async () => {
  const { browser, held } = device();
  const [first, second] = [await made(browser), await made(browser)];
  keepKey(browser, ANA, first);
  assert.deepEqual(keptKey(browser, BEN), { ok: true, value: null });
  assert.deepEqual(keepKey(browser, ANA, second), { ok: false, code: "other_key_kept" });
  const otherwise = await readKeyFile(remade(first, { salt: JSON.parse(second.text).salt }));
  assert.ok(otherwise.ok);
  assert.deepEqual(keepKey(browser, ANA, otherwise.value), { ok: false, code: "other_key_kept" });
  assert.deepEqual(keepKey(browser, ANA, first), { ok: true, value: true });
  assert.equal(keepKey(browser, BEN, second).ok, true);
  assert.equal(removeKey(browser, ANA).ok, true);
  assert.deepEqual(keptKey(browser, ANA), { ok: true, value: null });
  const bens = keptKey(browser, BEN);
  assert.equal(bens.ok && bens.value?.key, second.key);

  for (const name of held.keys()) held.set(name, "{}");
  assert.deepEqual(keptKey(browser, BEN), { ok: false, code: "kept_key_unreadable" });
  assert.deepEqual(keepKey(browser, BEN, first), { ok: false, code: "kept_key_unreadable" });
});

test("a key's file signs on another device, however its letters are typed there; a damaged file is never told as a wrong passphrase", async () => {
  const here = device();
  const there = device();
  const key = await made(here.browser, { kind: "personal", passphrase: "caf\u00e9 on Telegraph" });
  const file = keyFileOf(here.browser, key);
  const read = await readKeyFile(file);
  assert.ok(read.ok);
  assert.equal(there.held.size, 0);
  const typed: Opening = { kind: "personal", passphrase: "cafe\u0301 on Telegraph" };
  const signed = await signWith(there.browser, read.value, typed, "bio-docket", ["entry\n"]);
  assert.ok(signed.ok);
  assert.equal((await verified(signed.value.signatures[0], "entry\n", "bio-docket", key)).ok, true);

  const text = await file.text();
  // One character of each part changed, to another of its alphabet.
  const changed = ["key", "salt", "iv", "sealed"].map((part) =>
    text.replace(new RegExp(`("${part}": ".{6})(.)`), (_, before, one) => before + (one === "A" ? "B" : "A")),
  );
  const unknown = text.replace('"version": 1', '"version": 2');
  for (const damaged of ["", text.slice(0, -20), unknown, "x".repeat(20_000), ...changed])
    assert.deepEqual(await readKeyFile(new File([damaged], "key.json")), { ok: false, code: "key_file_unreadable" });
});

test("what can't be done is told as what it is", async () => {
  const { browser } = device();
  const short = await makeKey(browser, { kind: "personal", passphrase: "elevenchars" });
  assert.deepEqual(short, { ok: false, code: "passphrase_short" });
  const six = await makeKey(browser, { kind: "personal", passphrase: "\u{1f33b}".repeat(6) });
  assert.deepEqual(six, { ok: false, code: "passphrase_short" });

  const key = await made(browser);
  const half = await signWith(browser, key, OPENING, "bio-ratify", ["whole", "half \ud83d"]);
  assert.deepEqual(half, { ok: false, code: "text_unsignable" });

  const insecure = { ...browser, crypto: {} } as KeyBrowser;
  assert.deepEqual(await makeKey(insecure, OPENING), { ok: false, code: "browser_cannot_sign" });
  assert.deepEqual(await signWith(insecure, key, OPENING, "bio-ratify", []), {
    ok: false,
    code: "browser_cannot_sign",
  });

  const refusing = Object.defineProperty({ ...browser }, "localStorage", {
    get: () => {
      throw new DOMException("refused", "SecurityError");
    },
  });
  for (const answer of [keptKey(refusing, ANA), keepKey(refusing, ANA, key), removeKey(refusing, ANA)])
    assert.deepEqual(answer, { ok: false, code: "device_keeps_nothing" });
});

const HERE = "lakeshore-tenants.example";
const DEVICE: Opening = { kind: "device" };

/** A device that holds keys, as `navigator.credentials` reaches one: what it was asked, and the keys it holds, of which
 *  it uses the first that is allowed. `failing` names what the browser throws in its place. */
function holder() {
  const asked: PublicKeyCredentialRequestOptions[] = [];
  const making: PublicKeyCredentialCreationOptions[] = [];
  const keys: { readonly id: Uint8Array<ArrayBuffer>; readonly pair: CryptoKeyPair }[] = [];
  const state = { failing: null as string | null };
  const failed = () => {
    if (state.failing !== null) throw new DOMException("told to nobody", state.failing);
  };
  const credentials = {
    create: async ({ publicKey }: { publicKey: PublicKeyCredentialCreationOptions }) => {
      making.push(publicKey);
      failed();
      const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      const id = crypto.getRandomValues(new Uint8Array(16));
      keys.push({ id, pair });
      const spki = await crypto.subtle.exportKey("spki", pair.publicKey);
      return { rawId: id.buffer, response: { getPublicKey: () => spki } };
    },
    get: async ({ publicKey }: { publicKey: PublicKeyCredentialRequestOptions }) => {
      asked.push(publicKey);
      failed();
      const allowed = (publicKey.allowCredentials ?? []).map((one) =>
        Buffer.from(one.id as Uint8Array).toString("hex"),
      );
      const key = keys.find(({ id }) => allowed.length === 0 || allowed.includes(Buffer.from(id).toString("hex")));
      if (key === undefined) throw new DOMException("told to nobody", "NotAllowedError");
      const clientDataJSON = Buffer.from(
        JSON.stringify({
          type: "webauthn.get",
          challenge: Buffer.from(publicKey.challenge as Uint8Array).toString("base64url"),
          origin: `https://${HERE}`,
          crossOrigin: false,
        }),
      );
      const address = await crypto.subtle.digest("SHA-256", Buffer.from(publicKey.rpId as string));
      // Somebody was there (1) and the device knew its owner (4); then its count of signatures.
      const authenticatorData = Buffer.concat([Buffer.from(address), Buffer.from([5, 0, 0, 0, asked.length])]);
      const digest = Buffer.from(await crypto.subtle.digest("SHA-256", clientDataJSON));
      const raw = await crypto.subtle.sign(
        { name: "ECDSA", hash: "SHA-256" },
        key.pair.privateKey,
        Buffer.concat([authenticatorData, digest]),
      );
      const [r, s] = [der(raw.slice(0, 32)), der(raw.slice(32))];
      const signature = Buffer.concat([Buffer.from([0x30, r.length + s.length]), r, s]);
      return { response: { clientDataJSON, authenticatorData, signature } };
    },
  };
  return { credentials, asked, making, keys, state };
}

/** A whole number as DER writes it: no zero before it but the one that keeps it positive. */
function der(bytes: ArrayBuffer): Buffer {
  let number = Buffer.from(bytes);
  while (number[0] === 0 && (number[1] ?? 0x80) < 0x80) number = number.subarray(1);
  if ((number[0] as number) >= 0x80) number = Buffer.concat([Buffer.from([0]), number]);
  return Buffer.concat([Buffer.from([2, number.length]), number]);
}

const at = (browser: KeyBrowser, credentials: unknown, address = `https://${HERE}/`): KeyBrowser =>
  ({ ...browser, navigator: { credentials }, location: new URL(address) }) as unknown as KeyBrowser;

async function madeByDevice(browser: KeyBrowser): Promise<DeviceKey> {
  const key = await makeKey(browser, { kind: "device", named: "Signing key" });
  assert.ok(key.ok && key.value.kind === "device");
  return key.value;
}

// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
test("the kinds offered are those credentials registers, in their order, with what it says of each", () => {
  assert.deepEqual(KEY_KINDS, SIGNING_KEY_KINDS);
});

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:1446gt — Sign in the browser with a key the browser holds
test("a device's key signs several texts by one confirmation, each checked alone, where it is kept and where it isn't", async () => {
  const held = holder();
  const browser = at(device().browser, held.credentials);
  const key = await madeByDevice(browser);
  assert.deepEqual(held.making[0]?.rp.id, HERE);
  // What would tell a reader of the device, or have its signatures refused, isn't asked for.
  assert.equal(held.making[0]?.attestation, "none");
  assert.equal(held.making[0]?.extensions, undefined);
  assert.equal(keepKey(browser, ANA, key).ok, true);
  const kept = keptKey(browser, ANA);
  assert.ok(kept.ok && kept.value !== null);
  assert.deepEqual(kept.value, key);

  const shown = ["bio-ratify-case CASE-1 1 aa\n", "bio-ratify Q-2 bb\n", "A\u00f1o, exactly as shown"];
  const elsewhere = deviceKeyFrom(key.key);
  assert.ok(elsewhere !== null);
  for (const [used, texts] of [[kept.value, shown] as const, [elsewhere, shown.slice(0, 1)] as const]) {
    const before = held.asked.length;
    const signed = await signWith(browser, used, DEVICE, "bio-ratify", texts);
    assert.ok(signed.ok);
    assert.equal(held.asked.length, before + 1);
    assert.equal(signed.value.key, key.key);
    assert.equal(signed.value.signatures.length, texts.length);
    for (const [index, text] of texts.entries())
      assert.equal((await verified(signed.value.signatures[index], text, "bio-ratify", key)).ok, true);
  }
  assert.deepEqual(await signWith(browser, key, DEVICE, "bio-ratify", []), {
    ok: true,
    value: { key: key.key, signatures: [] },
  });
  assert.equal(held.asked.length, 2);
  assert.equal(deviceKeyFrom((await made(browser)).key), null);

  const damaged = key.text.replace(/("credential": ".{6})(.)/, (_, start, one) => start + (one === "A" ? "B" : "A"));
  browser.localStorage.setItem(`civicsmith:signing-key:${ANA}`, damaged);
  assert.deepEqual(keptKey(browser, ANA), { ok: false, code: "kept_key_unreadable" });
  assert.deepEqual(await readKeyFile(new File([key.text], "key.json")), { ok: false, code: "key_file_unreadable" });
});

test("what a device can't do, or didn't, is told as what it is, and nothing it signed is given", async () => {
  const held = holder();
  const { browser: bare } = device();
  const browser = at(bare, held.credentials);
  const [key, other] = [await madeByDevice(browser), await madeByDevice(browser)];
  const sign = (where: KeyBrowser, used: MemberKey) => signWith(where, used, DEVICE, "bio-ratify", ["a\n", "b\n"]);
  const make = (where: KeyBrowser) => makeKey(where, { kind: "device", named: "Signing key" });
  const unconfirmed = { ok: false, code: "device_unconfirmed" };
  const cannot = { ok: false, code: "device_cannot_sign" };

  // The device uses the first key it holds, which isn't the one meant.
  const picked = deviceKeyFrom(other.key as SigningKey);
  assert.deepEqual(await sign(browser, picked as DeviceKey), { ok: false, code: "device_key_other" });

  held.state.failing = "NotAllowedError";
  assert.deepEqual([await make(browser), await sign(browser, key)], [unconfirmed, unconfirmed]);
  held.state.failing = "NotSupportedError";
  assert.deepEqual([await make(browser), await sign(browser, key)], [cannot, cannot]);
  held.state.failing = null;
  assert.deepEqual([await make(at(bare, undefined)), await sign(at(bare, undefined), key)], [cannot, cannot]);

  const before = held.asked.length;
  const insecure = at(bare, held.credentials, `http://${HERE}/`);
  assert.deepEqual([await make(insecure), await sign(insecure, key)], [cannot, cannot]);
  const moved = at(bare, held.credentials, "https://tenants.example/");
  assert.deepEqual(await sign(moved, key), { ok: false, code: "device_key_elsewhere" });
  assert.equal(held.asked.length, before);
});
