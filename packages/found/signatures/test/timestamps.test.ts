import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash, webcrypto } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import * as contract from "../contract.ts";
import {
  ARCHIVE_SAVE_BASE,
  ARCHIVE_SERVICE,
  type ArchiveAnswer,
  archiveLocatorFrom,
  checkTimestampImprint,
  checkTimestampNonce,
  parseTimestampResponse,
  TSA_ACCEPT,
  TSA_CONTENT_TYPE,
  TSA_ENDPOINTS,
  timestampInstant,
  timestampRequest,
} from "../contract.ts";
import { TOKEN } from "./fixtures.ts";
import { enc, loose, NO_OPENSSL, scratchDir, u8 } from "./helpers.ts";

const DIR = scratchDir("found-signatures-tsa-");

function derOf(r: ReturnType<typeof timestampRequest>): Uint8Array {
  assert.ok(r.ok, JSON.stringify(r));
  return r.der;
}

/** The nonce openssl put in a query: the INTEGER after the MessageImprint. */
function nonceOf(der: Uint8Array): Uint8Array {
  const at = (i: number): number => der[i] ?? 0;
  let i = 2 + (at(1) & 0x80 ? at(1) & 0x7f : 0);
  i += 3;
  i += 2 + at(i + 1);
  assert.equal(at(i), 0x02);
  let v = der.slice(i + 2, i + 2 + at(i + 1));
  if (v.length > 1 && v[0] === 0) v = v.slice(1);
  return v;
}

// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
test("a timestamp request is byte for byte what openssl ts -query -sha256 -cert writes for the same digest and nonce", {
  skip: NO_OPENSSL,
}, () => {
  for (let i = 0; i < 40; i++) {
    const data = join(DIR, `ts${i}`);
    const q = join(DIR, `ts${i}.tsq`);
    writeFileSync(data, `timestamp me ${i}`);
    execFileSync("openssl", ["ts", "-query", "-data", data, "-sha256", "-cert", "-out", q], { stdio: "ignore" });
    const want = new Uint8Array(readFileSync(q));
    const digest = createHash("sha256").update(`timestamp me ${i}`).digest("hex");
    assert.deepEqual([...derOf(timestampRequest(digest, nonceOf(want)))], [...want], `query ${i}`);
  }
});

test("a timestamp request is version 1, a SHA-256 imprint, the nonce as a minimal INTEGER, and certReq true", () => {
  const digest = createHash("sha256").update("x").digest("hex");
  const imprint = [
    0x30,
    0x31,
    0x30,
    0x0d,
    0x06,
    0x09,
    0x60,
    0x86,
    0x48,
    0x01,
    0x65,
    0x03,
    0x04,
    0x02,
    0x01,
    0x05,
    0x00,
    0x04,
    0x20,
    ...Buffer.from(digest, "hex"),
  ];
  const expect = (nonceDer: number[]): number[] => {
    const body = [0x02, 0x01, 0x01, ...imprint, ...nonceDer, 0x01, 0x01, 0xff];
    return [0x30, body.length, ...body];
  };
  const cases: [number[], number[]][] = [
    [
      [1, 2, 3, 4, 5, 6, 7, 8],
      [0x02, 0x08, 1, 2, 3, 4, 5, 6, 7, 8],
    ],
    [
      [0x80, 0, 0, 0, 0, 0, 0, 1],
      [0x02, 0x09, 0x00, 0x80, 0, 0, 0, 0, 0, 0, 1],
    ],
    [
      [0, 0, 0x12, 3, 4, 5, 6, 7],
      [0x02, 0x06, 0x12, 3, 4, 5, 6, 7],
    ],
    [
      [0, 0x80, 1, 2, 3, 4, 5, 6],
      [0x02, 0x08, 0x00, 0x80, 1, 2, 3, 4, 5, 6],
    ],
    [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0x02, 0x01, 0x00],
    ],
  ];
  for (const [nonce, nonceDer] of cases) {
    assert.deepEqual([...derOf(timestampRequest(digest, new Uint8Array(nonce)))], expect(nonceDer), String(nonce));
  }
});

test("the nonce given is used verbatim and returned with the request", () => {
  const nonce = new Uint8Array([9, 8, 7, 6, 5, 4, 3, 2]);
  const r = timestampRequest("00".repeat(32), nonce);
  assert.ok(r.ok);
  assert.equal(r.nonce, nonce);
  assert.equal(timestampRequest.length, 2, "a request is built from a digest and a nonce only, never an endpoint");
});

test("a digest that is not 64 hex characters, or an empty nonce, is refused", () => {
  const nonce = new Uint8Array(8).fill(1);
  for (const d of [
    "",
    "ab",
    "0".repeat(63),
    "0".repeat(65),
    `g${"0".repeat(63)}`,
    loose<string>(null),
    loose<string>(7),
  ]) {
    assert.deepEqual(timestampRequest(d, nonce), { ok: false, code: "malformed-digest" }, String(d));
  }
  assert.equal(timestampRequest("AB".repeat(32), nonce).ok, true, "upper-case hex is a digest");
  for (const n of [new Uint8Array(0), loose<Uint8Array>(undefined), loose<Uint8Array>([1, 2])]) {
    assert.deepEqual(timestampRequest("00".repeat(32), n), { ok: false, code: "empty-nonce" });
  }
});

// Hand-built TimeStampResp shapes, for the statuses a real authority rarely gives.
const tlv = (tag: number, body: Uint8Array): Uint8Array => {
  const len =
    body.length < 0x80
      ? [body.length]
      : body.length < 0x100
        ? [0x81, body.length]
        : [0x82, body.length >> 8, body.length & 255];
  return new Uint8Array([tag, ...len, ...body]);
};
const statusInfo = (s: number): Uint8Array => tlv(0x30, tlv(0x02, new Uint8Array([s])));
const resp = (s: number, token?: Uint8Array): Uint8Array => tlv(0x30, token ? u8(statusInfo(s), token) : statusInfo(s));
const DIGEST = createHash("sha256").update("the capture").digest("hex");
/** Not a token: a SEQUENCE that only holds the digest somewhere. */
const holding = (digestHex: string): Uint8Array =>
  tlv(0x30, u8(tlv(0x06, new Uint8Array([0x2a, 0x86])), tlv(0x04, Buffer.from(digestHex, "hex"))));

/** A token built field by field, as RFC 3161 lays a TSTInfo in signed data. */
const oid = (...b: number[]): Uint8Array => tlv(0x06, new Uint8Array(b));
const SIGNED_DATA = oid(0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x07, 0x02);
const TST_INFO = oid(0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x09, 0x10, 0x01, 0x04);
const int = (...b: number[]): Uint8Array => tlv(0x02, new Uint8Array(b));
const SHA256 = oid(0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01);
const imprint = (digestHex: string, algorithm = SHA256): Uint8Array =>
  tlv(0x30, u8(tlv(0x30, u8(algorithm, tlv(0x05, new Uint8Array(0)))), tlv(0x04, Buffer.from(digestHex, "hex"))));
const tstInfoOf = (of: Uint8Array, version: Uint8Array, serial: Uint8Array, ...rest: Uint8Array[]): Uint8Array =>
  tlv(0x30, u8(version, oid(0x2a), of, serial, ...rest));
const tstInfo = (genTime: Uint8Array, ...optional: Uint8Array[]): Uint8Array =>
  tstInfoOf(imprint(DIGEST), int(1), int(5), genTime, ...optional);
const signedOver = (info: Uint8Array, outer = SIGNED_DATA, inner = TST_INFO, after: Uint8Array[] = []): Uint8Array =>
  tlv(
    0x30,
    u8(
      outer,
      tlv(
        0xa0,
        tlv(0x30, u8(int(3), tlv(0x31, new Uint8Array(0)), tlv(0x30, u8(inner, tlv(0xa0, tlv(0x04, info)))), ...after)),
      ),
    ),
  );
const time = (s: string, tag = 0x18): Uint8Array => tlv(tag, enc(s));
const NOON = time("20261222120000Z");
/** A token over that digest. */
const tokenOver = (digestHex: string): Uint8Array => signedOver(tstInfoOf(imprint(digestHex), int(1), int(5), NOON));

/** A real reply from a throwaway authority made with openssl, with the request it answers and the time openssl reads in it. */
function opensslReply(dataText: string): { reply: Uint8Array; query: Uint8Array; stated: string } {
  const d = mkdtempSync(join(DIR, "tsa-"));
  writeFileSync(
    join(d, "tsa.cnf"),
    [
      "[req]",
      "distinguished_name=dn",
      "prompt=no",
      "x509_extensions=ext",
      "[dn]",
      "CN=throwaway test TSA",
      "[ext]",
      "basicConstraints=critical,CA:false",
      "extendedKeyUsage=critical,timeStamping",
      "keyUsage=critical,digitalSignature",
      "[t]",
      `serial=${join(d, "serial")}`,
      `signer_cert=${join(d, "tsa.crt")}`,
      `signer_key=${join(d, "tsa.key")}`,
      "signer_digest=sha256",
      "default_policy=1.2.3.4",
      "digests=sha256",
      "ess_cert_id_alg=sha256",
      "",
    ].join("\n"),
  );
  writeFileSync(join(d, "serial"), "01\n");
  writeFileSync(join(d, "data"), dataText);
  const run = (args: string[]): void => {
    execFileSync("openssl", args, { cwd: d, stdio: "ignore" });
  };
  run([
    "req",
    "-x509",
    "-newkey",
    "ec",
    "-pkeyopt",
    "ec_paramgen_curve:P-256",
    "-nodes",
    "-keyout",
    "tsa.key",
    "-out",
    "tsa.crt",
    "-days",
    "2",
    "-config",
    "tsa.cnf",
  ]);
  run(["ts", "-query", "-data", "data", "-sha256", "-cert", "-out", "q.tsq"]);
  run(["ts", "-reply", "-config", "tsa.cnf", "-section", "t", "-queryfile", "q.tsq", "-out", "r.tsr"]);
  const text = execFileSync("openssl", ["ts", "-reply", "-in", "r.tsr", "-text"], {
    cwd: d,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  return {
    reply: new Uint8Array(readFileSync(join(d, "r.tsr"))),
    query: new Uint8Array(readFileSync(join(d, "q.tsq"))),
    stated: /^Time stamp: (.+)$/m.exec(text)?.[1] ?? "",
  };
}

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("a real granted reply is bound to its digest, and the token returned is the token's own DER", {
  skip: NO_OPENSSL,
}, () => {
  const { reply, query, stated } = opensslReply("the capture");
  const r = parseTimestampResponse(reply, DIGEST);
  assert.ok(r.ok);
  assert.equal(r.status, 0);
  assert.deepEqual([...r.token], [...reply.slice(reply.length - r.token.length)]);
  assert.equal(r.token[0], 0x30);
  assert.ok(r.token.length > 32);
  const tok = join(DIR, "token.der");
  writeFileSync(tok, r.token);
  assert.doesNotThrow(() =>
    execFileSync("openssl", ["ts", "-reply", "-in", tok, "-token_in", "-text", "-token_out"], { stdio: "ignore" }),
  );
  const other = parseTimestampResponse(reply, createHash("sha256").update("another capture").digest("hex"));
  assert.deepEqual(other, { ok: false, code: "not-bound", status: 0 });
  // This token carries its authority's certificate, whose own dates and numbers are not read for the token's.
  assert.deepEqual(timestampInstant(r.token), { ok: true, states: new Date(stated).toISOString() });
  assert.deepEqual(checkTimestampNonce(r.token, nonceOf(query)), { ok: true });
  assert.deepEqual(checkTimestampImprint(r.token, DIGEST), { ok: true });
});

const MALFORMED = { ok: false, code: "malformed" };

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("a token's instant is read in UTC to the millisecond, a finer fraction cut off and never rounded up", () => {
  assert.deepEqual(timestampInstant(TOKEN.der), { ok: true, states: "2026-12-22T06:25:48.414Z" });
  for (const [stated, states] of [
    ["20261222120000Z", "2026-12-22T12:00:00.000Z"],
    ["20261222120000.5Z", "2026-12-22T12:00:00.500Z"],
    ["20261222120000.500Z", "2026-12-22T12:00:00.500Z"],
    ["20261222235959.9999999Z", "2026-12-22T23:59:59.999Z"],
    ["20280229000000Z", "2028-02-29T00:00:00.000Z"],
  ] as const) {
    assert.deepEqual(timestampInstant(signedOver(tstInfo(time(stated)))), { ok: true, states }, stated);
  }
});

test("a time that is not a UTC instant that exists is refused, never mended", () => {
  for (const stated of [
    "",
    "202612221200Z",
    "20261222120000",
    "20261222120000+0100",
    "20261222120000,5Z",
    "20261222120000.Z",
    "20270229120000Z",
    "20261322120000Z",
    "20261222240000Z",
    "20261222126000Z",
    "20261222120060Z",
    "20261222120000Z ",
  ]) {
    assert.deepEqual(timestampInstant(signedOver(tstInfo(time(stated)))), MALFORMED, stated);
  }
  assert.deepEqual(timestampInstant(signedOver(tstInfo(time("261222120000Z", 0x17)))), MALFORMED, "a UTCTime");
});

test("a nonce is checked against the one the token echoes, as a number; another, a negative one or none is refused", () => {
  const nonce = Buffer.from(TOKEN.nonce, "hex");
  const wrong = { ok: false, code: "wrong-nonce" };
  assert.deepEqual(checkTimestampNonce(TOKEN.der, nonce), { ok: true });
  assert.deepEqual(checkTimestampNonce(TOKEN.der, new Uint8Array([0, 0, ...nonce])), { ok: true });
  assert.deepEqual(checkTimestampNonce(TOKEN.der, nonce.subarray(1)), wrong);
  assert.deepEqual(checkTimestampNonce(TOKEN.der, new Uint8Array(8).fill(3)), wrong);

  // What this package's own request carries is what an authority echoes.
  for (const mine of [
    [0x80, 1],
    [0, 0, 0x12, 3],
    [0, 0],
  ]) {
    const asked = derOf(timestampRequest(DIGEST, new Uint8Array(mine)));
    const echoed = asked.slice(2 + 3 + 51, asked.length - 3);
    const token = signedOver(tstInfo(NOON, echoed));
    assert.deepEqual(checkTimestampNonce(token, new Uint8Array(mine)), { ok: true }, String(mine));
    assert.deepEqual(checkTimestampNonce(token, new Uint8Array([7])), wrong, String(mine));
  }
  assert.deepEqual(checkTimestampNonce(signedOver(tstInfo(NOON, int(0x80, 1))), new Uint8Array([0x80, 1])), wrong);

  // None echoed: the accuracy and the serial number are not taken for it.
  const none = signedOver(tstInfo(NOON, tlv(0x30, int(9))));
  for (const n of [5, 9]) assert.deepEqual(checkTimestampNonce(none, new Uint8Array([n])), wrong);

  for (const n of [new Uint8Array(0), loose<Uint8Array>(undefined), loose<Uint8Array>([1, 2])]) {
    assert.deepEqual(checkTimestampNonce(TOKEN.der, n), { ok: false, code: "empty-nonce" });
  }
});

test("bytes that are not one token over a TSTInfo state no instant, no digest and no nonce, and nothing throws", () => {
  const info = tstInfo(NOON, int(7));
  const whole = signedOver(info);
  const control = [
    timestampInstant(whole).ok,
    checkTimestampNonce(whole, new Uint8Array([7])).ok,
    checkTimestampImprint(whole, DIGEST).ok,
  ];
  assert.deepEqual(control, [true, true, true]);
  const bad: unknown[] = [
    undefined,
    null,
    "token",
    {},
    [],
    new Uint8Array(0),
    holding(DIGEST),
    resp(0, whole),
    info,
    u8(whole, new Uint8Array([0])),
    whole.slice(0, -1),
    signedOver(info, TST_INFO),
    signedOver(info, SIGNED_DATA, SIGNED_DATA),
    signedOver(tlv(0x30, u8(int(1), NOON))),
    signedOver(u8(info, info)),
    // A TSTInfo has version 1, an imprint, and its optional fields once each in their order, each INTEGER minimal.
    signedOver(tstInfoOf(imprint(DIGEST), int(9), int(5), NOON, int(7))),
    signedOver(tstInfoOf(imprint(DIGEST), int(0, 1), int(5), NOON, int(7))),
    signedOver(tstInfoOf(imprint(DIGEST), int(1), int(), NOON, int(7))),
    signedOver(tstInfoOf(tlv(0x30, new Uint8Array(0)), int(1), int(5), NOON, int(7))),
    signedOver(tstInfo(NOON, int(7), int(8))),
    signedOver(tstInfo(NOON, tlv(0xa0, new Uint8Array(0)), int(7))),
    signedOver(tstInfo(NOON, int(7), tlv(0x04, new Uint8Array(0)))),
    signedOver(tstInfo(NOON, int(0, 7))),
    signedOver(tstInfo(NOON, int(0xff, 0x80))),
    signedOver(tstInfo(NOON, int())),
  ];
  for (let n = 0; n < TOKEN.der.length; n += 7) bad.push(TOKEN.der.subarray(0, n));
  for (const b of bad) {
    assert.deepEqual(timestampInstant(loose(b)), MALFORMED);
    assert.deepEqual(checkTimestampNonce(loose(b), new Uint8Array([7])), MALFORMED);
    assert.deepEqual(checkTimestampImprint(loose(b), DIGEST), MALFORMED);
  }
  for (let at = 0; at < TOKEN.der.length; at++) {
    const flipped = Uint8Array.from(TOKEN.der);
    flipped[at] = (flipped[at] ?? 0) ^ 0xff;
    assert.doesNotThrow(() => [
      timestampInstant(flipped),
      checkTimestampNonce(flipped, new Uint8Array([7])),
      checkTimestampImprint(flipped, DIGEST),
    ]);
  }
});

test("status 0 and 1 carrying a token that holds the digest are granted, the token returned", () => {
  for (const s of [0, 1]) {
    const token = tokenOver(DIGEST);
    const r = parseTimestampResponse(resp(s, token), DIGEST);
    assert.ok(r.ok);
    assert.equal(r.status, s);
    assert.deepEqual([...r.token], [...token]);
    assert.equal(parseTimestampResponse(resp(s, token), DIGEST.toUpperCase()).ok, true);
  }
});

test("each kind of refusal: malformed, rejected with its status, no-token, and not-bound", () => {
  for (const bad of [
    new Uint8Array(0),
    new Uint8Array([0x30]),
    new Uint8Array([0x04, 0x00]),
    tlv(0x30, new Uint8Array(0)),
    tlv(0x30, tlv(0x04, new Uint8Array([0]))),
    tlv(0x30, tlv(0x30, tlv(0x04, new Uint8Array([0])))),
    new Uint8Array([0x30, 0x85, 1, 1, 1, 1, 1]),
    new Uint8Array([0x30, 0x80]),
  ]) {
    assert.deepEqual(parseTimestampResponse(bad, DIGEST), { ok: false, code: "malformed" });
  }
  for (const s of [2, 3, 4, 5, 200]) {
    assert.deepEqual(parseTimestampResponse(resp(s, tokenOver(DIGEST)), DIGEST), {
      ok: false,
      code: "rejected",
      status: s,
    });
  }
  for (const s of [0, 1]) {
    assert.deepEqual(parseTimestampResponse(resp(s), DIGEST), { ok: false, code: "no-token", status: s });
    assert.deepEqual(parseTimestampResponse(resp(s, tlv(0x04, new Uint8Array([1]))), DIGEST), {
      ok: false,
      code: "no-token",
      status: s,
    });
    assert.deepEqual(parseTimestampResponse(resp(s, tokenOver("11".repeat(32))), DIGEST), {
      ok: false,
      code: "not-bound",
      status: s,
    });
    for (const d of [undefined, null, "", "abc", "zz".repeat(32), 42]) {
      assert.deepEqual(parseTimestampResponse(resp(s, tokenOver(DIGEST)), loose(d)), {
        ok: false,
        code: "not-bound",
        status: s,
      });
    }
  }
});

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("a token is bound by its imprint alone: the digest elsewhere in it, a part of it or another algorithm's is not", () => {
  const notBound = { ok: false, code: "not-bound", status: 0 };
  const other = "bb".repeat(32);
  const outside = signedOver(tstInfoOf(imprint(other), int(1), int(5), NOON), SIGNED_DATA, TST_INFO, [
    tlv(0x04, Buffer.from(DIGEST, "hex")),
  ]);
  const inside = signedOver(
    tstInfoOf(imprint(other), int(1), int(5), NOON, tlv(0xa1, tlv(0x04, Buffer.from(DIGEST, "hex")))),
  );
  const wrong = { ok: false, code: "wrong-imprint" };
  for (const token of [outside, inside]) {
    assert.deepEqual(parseTimestampResponse(resp(0, token), DIGEST), notBound);
    assert.deepEqual(checkTimestampImprint(token, DIGEST), wrong);
    assert.equal(parseTimestampResponse(resp(0, token), other).ok, true, "control: its own digest");
    for (const own of [other, other.toUpperCase()]) assert.deepEqual(checkTimestampImprint(token, own), { ok: true });
  }
  for (const d of [undefined, null, "", "bb", "zz".repeat(32), 42]) {
    assert.deepEqual(checkTimestampImprint(inside, loose(d)), { ok: false, code: "malformed-digest" });
  }
  assert.deepEqual(parseTimestampResponse(resp(0, inside), "bb"), notBound);
  assert.deepEqual(parseTimestampResponse(resp(0, tokenOver("bb")), "bb"), notBound);
  const sha512 = oid(0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x03);
  const another = signedOver(tstInfoOf(imprint(DIGEST, sha512), int(1), int(5), NOON));
  assert.deepEqual(parseTimestampResponse(resp(0, another), DIGEST), notBound);
  assert.deepEqual(checkTimestampImprint(another, DIGEST), wrong);
  assert.equal(timestampInstant(another).ok, true, "it is a token all the same");
  assert.deepEqual(parseTimestampResponse(resp(0, holding(DIGEST)), DIGEST), MALFORMED);
});

test("reading a timestamp response never throws", () => {
  const inputs: unknown[] = [
    undefined,
    null,
    "string",
    42,
    {},
    [],
    [0x30, 0x00],
    new ArrayBuffer(4),
    new Uint8Array(0),
    resp(0, tokenOver(DIGEST)),
  ];
  for (const b of inputs)
    for (const d of [undefined, null, DIGEST, 7, {}, "a"]) {
      assert.equal(typeof parseTimestampResponse(loose(b), loose(d)).ok, "boolean");
    }
  for (let n = 0; n < 2000; n++) {
    const bytes = webcrypto.getRandomValues(new Uint8Array(n % 97));
    if (n % 2) bytes[0] = 0x30;
    assert.doesNotThrow(() => parseTimestampResponse(bytes, DIGEST));
  }
});

// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
test("the timestamp authorities are a fixed list, in order, that no caller can change", () => {
  assert.deepEqual(
    [...TSA_ENDPOINTS],
    ["http://timestamp.digicert.com", "http://timestamp.sectigo.com", "http://rfc3161.ai.moda"],
  );
  assert.ok(Object.isFrozen(TSA_ENDPOINTS));
  assert.throws(() => (TSA_ENDPOINTS as string[]).push("http://attacker.example"));
  assert.throws(() => {
    (TSA_ENDPOINTS as string[])[0] = "http://attacker.example";
  });
  assert.equal(Reflect.set(contract, "TSA_ENDPOINTS", []), false);
  assert.equal(TSA_ENDPOINTS.length, 3);
});

test("the RFC 3161 media types", () => {
  assert.equal(TSA_CONTENT_TYPE, "application/timestamp-query");
  assert.equal(TSA_ACCEPT, "application/timestamp-reply");
});

// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
test("the archive's save address and service name are fixed and cannot be reassigned", () => {
  assert.equal(ARCHIVE_SAVE_BASE, "https://web.archive.org/save/");
  assert.ok(ARCHIVE_SERVICE.length > 0);
  assert.equal(Reflect.set(contract, "ARCHIVE_SAVE_BASE", "https://attacker.example/"), false);
  assert.equal(Reflect.set(contract, "ARCHIVE_SERVICE", "x"), false);
  assert.equal(contract.ARCHIVE_SAVE_BASE, "https://web.archive.org/save/");
});

const answer = (headers: Record<string, string>, url: unknown): ArchiveAnswer => ({
  headers: new Headers(headers),
  url: loose(url),
});
const LOC = "https://web.archive.org/web/20260926120000/https://example.org/page";

test("the archived locator is read from content-location, then location, then the response url", () => {
  const cases: [ArchiveAnswer, string | null][] = [
    [answer({ "content-location": "/web/20260926120000/https://example.org/page" }, ""), LOC],
    [answer({ "content-location": LOC }, ""), LOC],
    [answer({ location: "/web/20260926120000/https://example.org/page" }, ""), LOC],
    [answer({ location: LOC.replace("https:", "http:") }, ""), LOC.replace("https:", "http:")],
    [answer({}, LOC), LOC],
    [
      answer({ "content-location": "/web/1/a", location: "/web/2/b" }, "https://web.archive.org/web/3/c"),
      "https://web.archive.org/web/1/a",
    ],
    [answer({ location: "/web/2/b" }, "https://web.archive.org/web/3/c"), "https://web.archive.org/web/2/b"],
    [answer({ "content-location": "/save/whatever", location: "/web/2/b" }, ""), "https://web.archive.org/web/2/b"],
    [answer({ "content-location": "text/html", location: "https://elsewhere.example/web/1" }, LOC), LOC],
    [answer({}, ""), null],
    [answer({ location: "https://web.archive.org/save/https://example.org" }, "https://web.archive.org/save/x"), null],
    [answer({ location: "https://evil.example/web/2026/x" }, "https://web.archive.org.evil.example/web/1/x"), null],
    [answer({ location: "/web/notdigits" }, undefined), null],
  ];
  for (const [res, want] of cases) assert.equal(archiveLocatorFrom(res), want);
});

test("reading the archive's answer never throws", () => {
  const hostile = {
    get headers() {
      throw new Error("boom");
    },
    get url() {
      throw new Error("boom");
    },
  };
  const throwingHeaders = {
    headers: {
      get() {
        throw new Error("no");
      },
    },
    url: LOC,
  };
  const inputs: unknown[] = [
    undefined,
    null,
    0,
    "x",
    {},
    { headers: {} },
    { headers: null, url: LOC },
    { headers: { get: () => 5 } },
    throwingHeaders,
    hostile,
    answer({}, 12),
  ];
  for (const res of inputs) {
    const r = archiveLocatorFrom(loose(res));
    assert.ok(r === null || typeof r === "string");
  }
  assert.equal(archiveLocatorFrom(loose(throwingHeaders)), LOC);
  assert.equal(archiveLocatorFrom(loose({ headers: null, url: LOC })), LOC);
});
