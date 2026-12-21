// The one hash, driven against Node's own SHA-256 rather than trusted: a hand-written digest agrees with itself.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { parseSha256, parseSha256Snapshot, type Sha256Snapshot, sha256, startSha256 } from "../contract.ts";
import { refusedWith, value } from "./support.ts";

const reference = (bytes: Uint8Array | string): string => createHash("sha256").update(bytes).digest("hex");
const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);
const bytesOf = (n: number, seed = 1): Uint8Array => {
  const b = new Uint8Array(n);
  for (let i = 0; i < n; i++) b[i] = (i * 31 + seed * 17 + (i >> 3)) & 0xff;
  return b;
};
// The padding boundaries by name, and every length to three blocks and a bit.
const LENGTHS = [
  0,
  1,
  3,
  55,
  56,
  57,
  63,
  64,
  65,
  119,
  120,
  127,
  128,
  129,
  ...Array.from({ length: 200 }, (_, i) => i),
  1000,
  4096,
  65537,
];
const EMPTY = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
const ABC = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";

test("the FIPS 180-4 examples and the padding boundaries give the known digests", () => {
  assert.equal(startSha256().digest(), EMPTY);
  assert.equal(sha256(""), EMPTY);
  assert.equal(sha256(new Uint8Array()), EMPTY);
  assert.equal(sha256("abc"), ABC);
  assert.equal(
    sha256("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq"),
    "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1",
  );
  for (const n of [0, 55, 56, 63, 64, 65]) {
    const s = "a".repeat(n);
    assert.equal(sha256(s), reference(s), `string ${n}`);
    assert.equal(startSha256().update(utf8(s)).digest(), reference(s), `stream ${n}`);
  }
});

test("every byte fed, however chunked, gives the digest of the whole in 64 lower-case hexadecimal characters", () => {
  let seed = 3;
  const rnd = (k: number): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed % k;
  };
  for (const n of LENGTHS) {
    const b = bytesOf(n, n);
    const want = reference(b);
    assert.match(want, /^[0-9a-f]{64}$/);
    assert.equal(sha256(b), want, `whole ${n}`);
    for (let t = 0; t < 3; t++) {
      const h = startSha256();
      for (let i = 0; i < n; ) {
        const k = rnd(n < 70 ? 5 : 130);
        h.update(b.subarray(i, i + k));
        i += k;
      }
      assert.equal(h.digest(), want, `chunked ${n}`);
    }
    if (n <= 130) {
      const h = startSha256();
      for (const x of b) h.update(Uint8Array.of(x)).update(new Uint8Array());
      assert.equal(h.digest(), want, `bytewise ${n}`);
    }
  }
});

test("update returns the same stream", () => {
  const s = startSha256();
  assert.equal(s.update(utf8("a")), s);
});

test("a string is hashed over its UTF-8 encoding, a lone surrogate as U+FFFD", () => {
  const inputs = [
    "",
    "abc",
    "é",
    "日本語",
    "\u{1F600}",
    "\ud800",
    "a\udc00b",
    "\ud800\ud800\udc00",
    "a\u0000b",
    "\r\n",
  ];
  for (const s of [
    ...inputs,
    ...LENGTHS.map((n) => "x".repeat(n)),
    ...LENGTHS.slice(0, 80).map((n) => "é".repeat(n)),
  ]) {
    assert.equal(sha256(s), reference(utf8(s)), JSON.stringify(s));
  }
});

test("feeding, snapshotting or finishing a stream after its digest throws", () => {
  const s = startSha256().update(utf8("x"));
  s.digest();
  assert.throws(() => s.digest());
  assert.throws(() => s.update(new Uint8Array(1)));
  assert.throws(() => s.snapshot());
});

test("a snapshot taken between any two pieces and taken up again changes nothing", () => {
  const vectors = ["", "abc", "abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq", "a".repeat(1000000)];
  for (const v of vectors) {
    const bytes = utf8(v);
    const want = reference(bytes);
    for (const cut of [0, 1, 55, 56, 63, 64, 65, Math.floor(bytes.length / 2), bytes.length]) {
      if (cut > bytes.length) continue;
      const first = startSha256().update(bytes.subarray(0, cut));
      const snap = first.snapshot();
      assert.equal(value(parseSha256Snapshot(snap)), snap);
      assert.equal(first.update(bytes.subarray(cut)).digest(), want, `kept going at ${cut}`);
      assert.equal(startSha256(snap).update(bytes.subarray(cut)).digest(), want, `taken up at ${cut}`);
    }
  }
});

test("a 105 MiB whole hashed in parts, paused and taken up between each, gives the digest of the whole", () => {
  const total = 105 * 1024 * 1024;
  const data = new Uint8Array(total);
  let x = 12345;
  for (let i = 0; i < total; i++) {
    x = (Math.imul(x, 1103515245) + 12345) | 0;
    data[i] = x >>> 24;
  }
  const cuts = new Set<number>();
  while (cuts.size < 40) {
    x = (Math.imul(x, 1103515245) + 12345) | 0;
    cuts.add((x >>> 0) % total);
  }
  const points = [0, ...[...cuts].sort((a, b) => a - b), total];
  let stream = startSha256();
  for (let i = 0; i + 1 < points.length; i++) {
    stream.update(data.subarray(points[i], points[i + 1]));
    stream = startSha256(stream.snapshot());
  }
  assert.equal(stream.digest(), reference(data));
});

test("a value that is not a snapshot a stream wrote is refused as snapshot_malformed, and cannot be taken up", () => {
  const good = JSON.parse(startSha256().update(bytesOf(70, 9)).snapshot()) as {
    h: number[];
    t: number;
    b: string;
  };
  const bad: unknown[] = [
    "",
    "nope",
    "null",
    "[]",
    42,
    {},
    [],
    null,
    undefined,
    JSON.stringify({ ...good, h: good.h.slice(1) }),
    JSON.stringify({ ...good, h: good.h.map((v, i) => (i ? v : -1)) }),
    JSON.stringify({ ...good, h: good.h.map((v, i) => (i ? v : 2 ** 32)) }),
    JSON.stringify({ ...good, t: -1 }),
    JSON.stringify({ ...good, t: good.t + 1 }),
    JSON.stringify({ ...good, t: 1.5 }),
    JSON.stringify({ ...good, b: `zz${good.b.slice(2)}` }),
    JSON.stringify({ ...good, b: `${good.b}00` }),
    JSON.stringify({ ...good, b: good.b.toUpperCase() }),
    JSON.stringify({ ...good, b: undefined }),
    JSON.stringify({ t: good.t, h: good.h, b: good.b }),
    JSON.stringify({ ...good, extra: 1 }),
    ` ${JSON.stringify(good)}`,
  ];
  for (const s of bad) {
    refusedWith(parseSha256Snapshot(s), "snapshot_malformed", String(s));
    // An absent snapshot starts an empty stream.
    if (s !== undefined) assert.throws(() => startSha256(s as Sha256Snapshot), String(s));
  }
  const text = JSON.stringify(good);
  assert.equal(value(parseSha256Snapshot(text)), text);
  assert.doesNotThrow(() => startSha256(text as Sha256Snapshot));
});

test("a digest is read only as 64 lower-case hexadecimal characters; anything else is digest_malformed", () => {
  assert.equal(value(parseSha256(ABC)), ABC);
  assert.equal(value(parseSha256(sha256("x"))), sha256("x"));
  for (const bad of [
    ABC.toUpperCase(),
    ABC.slice(1),
    `${ABC}0`,
    `${ABC.slice(1)}g`,
    ` ${ABC.slice(1)}`,
    "",
    null,
    1,
    [ABC],
  ]) {
    refusedWith(parseSha256(bad), "digest_malformed", String(bad));
  }
});
