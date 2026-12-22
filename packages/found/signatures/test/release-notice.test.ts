import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import * as contract from "../contract.ts";
import {
  AI_LIST_KEYS,
  caseRatifyStatement,
  docketStatement,
  fleetStatement,
  type Namespace,
  NS_AI_LIST,
  NS_DOCKET,
  NS_FLEET,
  NS_NOTICE,
  NS_RATIFY,
  NS_RELEASE,
  NS_RELEASE_NOTICE,
  normalizeKey,
  noticeStatement,
  RELEASE_KEYS,
  RELEASE_NOTES_MAX,
  type ReleaseNotice,
  ratifyStatement,
  releaseNoticeStatement,
  verifyReleaseNotice,
  verifySshsig,
} from "../contract.ts";
import { KEYGEN } from "./fixtures.ts";
import { dec, enc, hex, loose, NO_SSH_KEYGEN, newKey, scratchDir, sign } from "./helpers.ts";

const DIR = scratchDir("found-signatures-notice-");
const KEY = await newKey();
const OTHER = await newKey();

// The key of the pinned ssh-keygen signatures, a throwaway key on no list of release keys.
const KEYGEN_KEY = KEYGEN.pub.split(" ")[1];

const codeOf = (r: { ok: boolean; code?: string }): string => (r.ok ? "ok" : (r.code ?? ""));

const MANIFEST = "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08";
const NOTICE: ReleaseNotice = Object.freeze({
  version: "0.85.0",
  date: "2026-10-14",
  manifest: MANIFEST,
  security: true,
  notes: Object.freeze({
    members: "Searching your records is faster.\nA citation now shows its page.",
    administrators: "Updates are checked once a day; you decide when to apply one.",
    must_do: "",
  }),
});
const withField = (k: string, v: unknown): unknown => ({ ...NOTICE, [k]: v });
const withNote = (k: string, v: unknown): unknown => ({ ...NOTICE, notes: { ...NOTICE.notes, [k]: v } });
const canonicalNotes = (n: ReleaseNotice): string =>
  JSON.stringify({ administrators: n.notes.administrators, members: n.notes.members, must_do: n.notes.must_do });
const want = (n: ReleaseNotice): string =>
  `bio-release-notice/1\nversion ${n.version}\ndate ${n.date}\nmanifest ${n.manifest}\n` +
  `security ${n.security ? "yes" : "no"}\nnotes ${canonicalNotes(n)}\n`;
function stmtOf(n: unknown): Uint8Array {
  const r = releaseNoticeStatement(n);
  assert.ok(r.ok, JSON.stringify(r));
  return r.bytes;
}
const refusesField = (notice: unknown, field: string, why?: string): void =>
  assert.deepEqual(releaseNoticeStatement(notice), { ok: false, code: "malformed-field", field }, why ?? field);

// ---- the release keys ----

const EXPECTED_KEYS = [
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICiA6JRm52rE3agZAKqb/4ATA34c8jEp3Yef0KZyCe18 bio-release",
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMdvnsYToN22fqksnV1gLYWEJJmQA6vMyXnThPJMm7yJ bio-release-recovery",
];

// canon:t1np75 — There are four kinds of key: the release key, the recovery key, the ratify key and the list key
test("the release keys are exactly the release key and the recovery key, two different ed25519 keys, and frozen", () => {
  assert.deepEqual([...RELEASE_KEYS], EXPECTED_KEYS);
  for (const line of RELEASE_KEYS) {
    assert.match(line, /^ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43} \S+$/);
    assert.equal(normalizeKey(line), line.split(" ")[1]);
  }
  assert.equal(new Set(RELEASE_KEYS.map(normalizeKey)).size, 2);
  assert.ok(Object.isFrozen(RELEASE_KEYS));
  const list = RELEASE_KEYS as string[];
  assert.throws(() => list.push(KEY.line));
  assert.throws(() => {
    list[0] = KEY.line;
  });
  assert.throws(() => {
    list.length = 0;
  });
  assert.equal(Reflect.set(contract, "RELEASE_KEYS", [KEY.line]), false);
  assert.deepEqual([...RELEASE_KEYS], EXPECTED_KEYS);
});

// canon:ga2tfk — The installer refuses a release that no key on its list signed
test("a signature by a key not on the release keys is unknown-key, for a release, a fleet statement and a notice", async () => {
  const f = fleetStatement({ version: "0.85.0", plane: { sha256: MANIFEST, bytes: 1, asset: "p.mjs" }, members: [] });
  assert.ok(f.ok);
  const cases: [Namespace, Uint8Array, string][] = [
    [NS_RELEASE, enc("asset bytes"), KEYGEN.release],
    [NS_FLEET, enc(f.text), KEYGEN.fleet],
    [NS_RELEASE_NOTICE, stmtOf(NOTICE), KEYGEN.notice],
  ];
  for (const [ns, m, sig] of cases) {
    assert.equal((await verifySshsig(sig, m, ns, [KEYGEN.pub])).ok, true, ns);
    assert.deepEqual(await verifySshsig(sig, m, ns, RELEASE_KEYS), { ok: false, code: "unknown-key", key: KEYGEN_KEY });
  }
});

// ---- the list of AIs ----

// canon:t1np75 — There are four kinds of key: the release key, the recovery key, the ratify key and the list key
test("no key that signs the list of AIs is a release key, and none is held yet, so no key's list is taken", async () => {
  const releaseKeys = RELEASE_KEYS.map(normalizeKey);
  const alsoRelease = (lines: readonly string[]): readonly string[] =>
    lines.filter((line) => releaseKeys.includes(normalizeKey(line)));
  assert.deepEqual(alsoRelease(AI_LIST_KEYS), []);
  assert.equal(alsoRelease(RELEASE_KEYS.map((line) => line.split(" ")[1] ?? "")).length, 2, "control: a bare key too");
  for (const line of AI_LIST_KEYS) assert.notEqual(normalizeKey(line), null, line);

  assert.deepEqual([...AI_LIST_KEYS], []);
  assert.ok(Object.isFrozen(AI_LIST_KEYS));
  assert.throws(() => (AI_LIST_KEYS as string[]).push(KEY.line));
  const list = enc("the list");
  const sig = await sign(KEY, NS_AI_LIST, list);
  assert.deepEqual(await verifySshsig(sig, list, NS_AI_LIST, AI_LIST_KEYS), {
    ok: false,
    code: "unknown-key",
    key: KEY.keyB64,
  });
  assert.equal((await verifySshsig(sig, list, NS_AI_LIST, [KEY.line])).ok, true, "control: the key given is held");
});

// ---- the statement ----

test("a release notice's statement is exactly six lines, the notes as one line of sorted JSON, the same bytes every time", () => {
  const notices = [
    NOTICE,
    withField("security", false),
    withNote("must_do", "Re-enter the mail key under Settings."),
    { ...NOTICE, version: "0.0.0", date: "2000-02-29" },
    { ...NOTICE, version: "10.200.3000", date: "2024-02-29" },
    withNote("members", 'Café — 東京 — 🌉, "quoted", a\\backslash, <b>not markup</b>, a NUL \u0000 and a tab\t.'),
    withNote("administrators", "x".repeat(RELEASE_NOTES_MAX)),
    withNote("members", "🌉".repeat(RELEASE_NOTES_MAX)),
  ] as ReleaseNotice[];
  for (const n of notices) {
    const out = stmtOf(n);
    assert.deepEqual([...out], [...Buffer.from(want(n), "utf8")]);
    assert.deepEqual(stmtOf(structuredClone(n)), out);
    assert.equal(dec(out).split("\n").length, 7);
  }
  assert.equal(
    dec(stmtOf(NOTICE)),
    "bio-release-notice/1\nversion 0.85.0\ndate 2026-10-14\n" +
      `manifest ${MANIFEST}\nsecurity yes\nnotes {"administrators":"Updates are checked once a day; you decide when to apply one.",` +
      `"members":"Searching your records is faster.\\nA citation now shows its page.","must_do":""}\n`,
  );
  const reordered = {
    notes: { must_do: "", members: NOTICE.notes.members, administrators: NOTICE.notes.administrators },
    security: true,
    manifest: MANIFEST,
    date: NOTICE.date,
    version: NOTICE.version,
    signature: "ignored",
    extra: 1,
  };
  assert.deepEqual(stmtOf(reordered), stmtOf(NOTICE));
});

test("changing any field of a release notice, one character of a note included, changes its bytes", () => {
  const base = dec(stmtOf(NOTICE));
  const changed = [
    withField("version", "0.85.1"),
    withField("date", "2026-10-15"),
    withField("manifest", "0".repeat(64)),
    withField("security", false),
    withNote("members", NOTICE.notes.members.replace("faster", "fast")),
    withNote("members", `${NOTICE.notes.members} `),
    withNote("administrators", NOTICE.notes.administrators.slice(1)),
    withNote("must_do", " "),
    withNote("must_do", "\n"),
  ];
  const seen = new Set([base]);
  for (const n of changed) seen.add(dec(stmtOf(n)));
  assert.equal(seen.size, changed.length + 1);
  const text = NOTICE.notes.members;
  for (let i = 0; i < text.length; i++) {
    const t = text.slice(0, i) + String.fromCharCode(text.charCodeAt(i) ^ 1) + text.slice(i + 1);
    assert.notEqual(dec(stmtOf(withNote("members", t))), base);
  }
});

test("a version that is not n.n.n is refused by name", () => {
  for (const v of [
    undefined,
    null,
    1,
    1.2,
    "",
    "1",
    "1.2",
    "1.2.3.4",
    "v1.2.3",
    "1.2.3-rc1",
    "1.2.3+b",
    " 1.2.3",
    "1.2.3 ",
    "1.2.3\n",
    "01.2.3",
    "1.02.3",
    "1.2.03",
    "00.0.0",
    "1..3",
    "1.2.",
    ".1.2",
    "-1.2.3",
    "1.2.x",
    "１.2.3",
    "١.2.3",
    ["1", "2", "3"],
    { toString: () => "1.2.3" },
  ]) {
    refusesField(withField("version", v), "version", String(v));
  }
  for (const v of ["0.0.0", "0.84.0", "1.0.0", "10.0.12345678901234567890"]) {
    assert.equal(releaseNoticeStatement(withField("version", v)).ok, true);
  }
});

test("a date that is not a YYYY-MM-DD that exists is refused by name", () => {
  for (const d of [
    undefined,
    null,
    20261014,
    "",
    "2026-10-14T00:00:00Z",
    "2026-10-1",
    "2026-1-14",
    "26-10-14",
    "2026/10/14",
    " 2026-10-14",
    "2026-10-14\n",
    "2026-00-10",
    "2026-13-01",
    "2026-10-00",
    "2026-10-32",
    "2026-04-31",
    "2026-06-31",
    "2026-09-31",
    "2026-11-31",
    "2026-02-29",
    "2027-02-29",
    "1900-02-29",
    "2100-02-29",
    "2026-02-30",
    "２０２６-10-14",
    "+2026-10-14",
    "12026-10-14",
    new Date(0),
  ]) {
    refusesField(withField("date", d), "date", String(d));
  }
  for (const d of [
    "2026-10-14",
    "2024-02-29",
    "2000-02-29",
    "2026-12-31",
    "2026-01-01",
    "2026-02-28",
    "0000-01-01",
    "9999-12-31",
  ]) {
    assert.equal(releaseNoticeStatement(withField("date", d)).ok, true, d);
  }
});

test("a manifest that is not 64 lowercase hex, and a security mark that is not a boolean, are refused by name", () => {
  for (const m of [
    undefined,
    null,
    0,
    "",
    "0".repeat(63),
    "0".repeat(65),
    MANIFEST.toUpperCase(),
    `g${MANIFEST.slice(1)}`,
    ` ${MANIFEST}`,
    `${MANIFEST}\n`,
    [MANIFEST],
    Buffer.from(MANIFEST, "hex"),
  ]) {
    refusesField(withField("manifest", m), "manifest", String(m));
  }
  for (const s of [undefined, null, 0, 1, "yes", "no", "true", "", [], {}, Object(true)]) {
    refusesField(withField("security", s), "security", String(s));
  }
});

test("the notes are exactly members, administrators and must_do, strings of at most the maximum, the first two non-empty", () => {
  assert.equal(RELEASE_NOTES_MAX, 8000);
  for (const notes of [
    undefined,
    null,
    "notes",
    [],
    ["a", "b", "c"],
    new Map(),
    {},
    { members: "m", administrators: "a" },
    { members: "m", must_do: "" },
    { administrators: "a", must_do: "" },
    { ...NOTICE.notes, extra: "" },
    { ...NOTICE.notes, Members: "m" },
    Object.create(NOTICE.notes),
  ]) {
    refusesField(withField("notes", notes), "notes", JSON.stringify(notes) ?? String(notes));
  }
  for (const k of ["members", "administrators", "must_do"]) {
    for (const v of [
      undefined,
      null,
      0,
      ["text"],
      { text: "x" },
      "x".repeat(RELEASE_NOTES_MAX + 1),
      "🌉".repeat(RELEASE_NOTES_MAX + 1),
      `${"x".repeat(RELEASE_NOTES_MAX)}y`,
    ]) {
      refusesField(withNote(k, v), `notes.${k}`, `${k} ${String(v).slice(0, 20)}`);
    }
    assert.equal(releaseNoticeStatement(withNote(k, "x".repeat(RELEASE_NOTES_MAX))).ok, true);
    assert.equal(
      releaseNoticeStatement(withNote(k, "🌉".repeat(RELEASE_NOTES_MAX))).ok,
      true,
      "characters, not UTF-16 units",
    );
  }
  refusesField(withNote("members", ""), "notes.members");
  refusesField(withNote("administrators", ""), "notes.administrators");
  assert.equal(releaseNoticeStatement(withNote("must_do", "")).ok, true, "must_do may be empty");
});

test("a notice that is not an object or whose fields cannot be read is refused, the first bad field named, each field read once", () => {
  for (const n of [undefined, null, "notice", 7, [], [NOTICE], () => NOTICE]) refusesField(n, "notice", String(n));
  const hostile = { ...NOTICE };
  Object.defineProperty(hostile, "version", {
    get() {
      throw new Error("hostile");
    },
    enumerable: true,
  });
  refusesField(hostile, "notice");
  refusesField({ ...NOTICE, version: "x", date: "x", notes: null }, "version");
  refusesField({ ...NOTICE, date: "x", security: "x" }, "date");
  refusesField({ ...NOTICE, manifest: "x", notes: null }, "manifest");
  let reads = 0;
  const shifty = { ...NOTICE };
  Object.defineProperty(shifty, "version", {
    get() {
      reads++;
      return reads === 1 ? "1.0.0" : "not a version";
    },
    enumerable: true,
  });
  assert.match(dec(stmtOf(shifty)), /^bio-release-notice\/1\nversion 1\.0\.0\n/);
  assert.equal(reads, 1);
});

test("a release notice's leading token is no other statement's", () => {
  const notice = dec(stmtOf(NOTICE));
  const lead = (s: string): string => s.split(/[ \n]/)[0] ?? "";
  const id = "CASE-2026-3091";
  const n = noticeStatement(id, 1, hex(MANIFEST));
  const d = docketStatement(id, 1, hex(MANIFEST));
  const f = fleetStatement({ version: NOTICE.version, plane: { sha256: MANIFEST, bytes: 1, asset: "a" }, members: [] });
  assert.ok(n.ok && d.ok && f.ok);
  const others = [
    dec(ratifyStatement(id, hex(MANIFEST))),
    dec(caseRatifyStatement(id, 1, hex(MANIFEST))),
    dec(n.bytes),
    dec(d.bytes),
    dec(contract.captureAccountStatement(hex(MANIFEST), notice)),
    f.text,
  ];
  for (const other of others) assert.notEqual(lead(other), lead(notice));
});

// canon:jfdt3y — Namespace, of a signature
test("a release notice's signature verifies only in its namespace, and no other namespace's signature is one", async () => {
  const stmt = stmtOf(NOTICE);
  const sig = await sign(KEY, NS_RELEASE_NOTICE, stmt);
  assert.deepEqual(await verifySshsig(sig, stmt, NS_RELEASE_NOTICE, [KEY.line]), {
    ok: true,
    key: KEY.keyB64,
    namespace: NS_RELEASE_NOTICE,
  });
  for (const ns of [NS_RELEASE, NS_RATIFY, NS_FLEET, NS_NOTICE, NS_DOCKET]) {
    assert.deepEqual(await verifySshsig(sig, stmt, ns, [KEY.line]), {
      ok: false,
      code: "wrong-namespace",
      expected: ns,
      got: NS_RELEASE_NOTICE,
    });
    assert.deepEqual(await verifySshsig(await sign(KEY, ns, stmt), stmt, NS_RELEASE_NOTICE, [KEY.line]), {
      ok: false,
      code: "wrong-namespace",
      expected: NS_RELEASE_NOTICE,
      got: ns,
    });
    assert.equal(codeOf(await verifySshsig(KEYGEN.notice, stmt, ns, [KEYGEN.pub])), "wrong-namespace");
  }
});

// ---- judging a fetched notice ----

// canon:feywyd — An instance checks once a day for a newer signed release, and installs nothing itself
test("a notice signed by an allowed key and newer than what runs is accepted as a frozen copy of exactly its fields", async () => {
  const sig = await sign(KEY, NS_RELEASE_NOTICE, stmtOf(NOTICE));
  const r = await verifyReleaseNotice({ ...NOTICE, signature: sig, extra: "dropped" }, sig, "0.84.0", [KEY.line]);
  assert.deepEqual(r, {
    ok: true,
    notice: {
      version: NOTICE.version,
      date: NOTICE.date,
      manifest: MANIFEST,
      security: true,
      notes: { ...NOTICE.notes },
    },
  });
  assert.ok(r.ok);
  assert.deepEqual(Object.keys(r.notice), ["version", "date", "manifest", "security", "notes"]);
  assert.deepEqual(Object.keys(r.notice.notes), ["members", "administrators", "must_do"]);
  assert.ok(Object.isFrozen(r.notice));
  assert.ok(Object.isFrozen(r.notice.notes));
  const mine = structuredClone(NOTICE) as { version: string; notes: { members: string } };
  const r2 = await verifyReleaseNotice(mine, sig, "0.84.0", [KEY.line]);
  mine.notes.members = "rewritten";
  mine.version = "9.9.9";
  assert.ok(r2.ok);
  assert.equal(r2.notice.notes.members, NOTICE.notes.members);
  assert.equal(r2.notice.version, NOTICE.version);
  assert.equal((await verifyReleaseNotice(NOTICE, sig, "0.84.0", [OTHER.line, KEY.keyB64])).ok, true);
});

test("a notice with any field changed after signing is bad-signature", async () => {
  const sig = await sign(KEY, NS_RELEASE_NOTICE, stmtOf(NOTICE));
  for (const n of [
    withNote("members", NOTICE.notes.members.replace("faster", "fastex")),
    withNote("administrators", `${NOTICE.notes.administrators}!`),
    withNote("must_do", "x"),
    withField("security", false),
    withField("manifest", "0".repeat(64)),
    withField("date", "2026-10-13"),
    withField("version", "0.86.0"),
  ]) {
    assert.deepEqual(await verifyReleaseNotice(n, sig, "0.84.0", [KEY.line]), {
      ok: false,
      code: "bad-signature",
      key: KEY.keyB64,
    });
  }
});

// canon:feywyd — An instance checks once a day for a newer signed release, and installs nothing itself
test("a correctly signed notice of an older version, or of the running one, is not-newer; versions compare as numbers", async () => {
  for (const [version, running] of [
    ["0.84.0", "0.84.0"],
    ["0.83.9", "0.84.0"],
    ["0.9.0", "0.10.0"],
    ["1.99.99", "2.0.0"],
    ["0.84.0", "0.84.1"],
    ["0.0.0", "0.0.0"],
    ["10.0.12345678901234567889", "10.0.12345678901234567890"],
  ] as const) {
    const n = withField("version", version);
    const sig = await sign(KEY, NS_RELEASE_NOTICE, stmtOf(n));
    assert.deepEqual(await verifyReleaseNotice(n, sig, running, [KEY.line]), {
      ok: false,
      code: "not-newer",
      version,
      running,
    });
  }
  for (const [version, running] of [
    ["0.10.0", "0.9.0"],
    ["2.0.0", "1.99.99"],
    ["0.84.1", "0.84.0"],
    ["1.0.0", "0.999.999"],
    ["0.85.0", "0.84.10"],
    ["10.0.12345678901234567890", "10.0.12345678901234567889"],
    ["10.0.0", "9.0.0"],
  ] as const) {
    const n = withField("version", version);
    const sig = await sign(KEY, NS_RELEASE_NOTICE, stmtOf(n));
    assert.equal((await verifyReleaseNotice(n, sig, running, [KEY.line])).ok, true, `${version} over ${running}`);
  }
});

test("a notice signed in another namespace is wrong-namespace, and by a key not allowed unknown-key", async () => {
  const stmt = stmtOf(NOTICE);
  for (const ns of [NS_RELEASE, NS_FLEET, NS_RATIFY, NS_NOTICE, NS_DOCKET]) {
    assert.deepEqual(await verifyReleaseNotice(NOTICE, await sign(KEY, ns, stmt), "0.84.0", [KEY.line]), {
      ok: false,
      code: "wrong-namespace",
      expected: NS_RELEASE_NOTICE,
      got: ns,
    });
  }
  const sig = await sign(KEY, NS_RELEASE_NOTICE, stmt);
  for (const keys of [[OTHER.line], [], [OTHER.keyB64, "junk"], null, "not a list"]) {
    assert.deepEqual(await verifyReleaseNotice(NOTICE, sig, "0.84.0", loose(keys)), {
      ok: false,
      code: "unknown-key",
      key: KEY.keyB64,
    });
  }
});

// canon:ga2tfk — The installer refuses a release that no key on its list signed
test("with no keys given the release keys decide, so a throwaway key's notice is unknown-key", async () => {
  const stmt = stmtOf(NOTICE);
  for (const [sig, key] of [
    [await sign(KEY, NS_RELEASE_NOTICE, stmt), KEY.keyB64],
    [KEYGEN.notice, KEYGEN_KEY],
  ] as const) {
    const refused = { ok: false, code: "unknown-key", key };
    assert.deepEqual(await verifyReleaseNotice(NOTICE, sig, "0.84.0"), refused);
    assert.deepEqual(await verifyReleaseNotice(NOTICE, sig, "0.84.0", undefined), refused);
    assert.deepEqual(await verifyReleaseNotice(NOTICE, sig, "0.84.0", RELEASE_KEYS), refused);
  }
  assert.equal(verifyReleaseNotice.length, 3, "the keys are optional");
});

test("a malformed notice, running version or signature is malformed-field naming which", async () => {
  const sig = await sign(KEY, NS_RELEASE_NOTICE, stmtOf(NOTICE));
  for (const [n, field] of [
    [null, "notice"],
    ["x", "notice"],
    [withField("version", "1.2"), "version"],
    [withField("date", "2026-02-29"), "date"],
    [withField("manifest", MANIFEST.toUpperCase()), "manifest"],
    [withField("security", "yes"), "security"],
    [withField("notes", {}), "notes"],
    [withNote("members", ""), "notes.members"],
    [withNote("administrators", "x".repeat(RELEASE_NOTES_MAX + 1)), "notes.administrators"],
    [withNote("must_do", null), "notes.must_do"],
  ] as const) {
    assert.deepEqual(await verifyReleaseNotice(n, sig, "0.84.0", [KEY.line]), {
      ok: false,
      code: "malformed-field",
      field,
    });
  }
  for (const running of [undefined, null, "", "0.84", "v0.84.0", "0.84.0 ", "00.84.0", 84, ["0", "84", "0"]]) {
    assert.deepEqual(await verifyReleaseNotice(NOTICE, sig, loose(running), [KEY.line]), {
      ok: false,
      code: "malformed-field",
      field: "running",
    });
  }
  for (const bad of [
    undefined,
    null,
    "",
    "not armor",
    "-----BEGIN SSH SIGNATURE-----\nAAAA\n-----END SSH SIGNATURE-----",
    42,
  ]) {
    assert.deepEqual(await verifyReleaseNotice(NOTICE, loose(bad), "0.84.0", [KEY.line]), {
      ok: false,
      code: "malformed-field",
      field: "signature",
    });
  }
});

test("judging a notice is crypto-unavailable when the runtime refuses to import the key", async (t) => {
  const sig = await sign(KEY, NS_RELEASE_NOTICE, stmtOf(NOTICE));
  t.mock.method(globalThis.crypto.subtle, "importKey", async () => {
    throw new Error("Ed25519 not supported");
  });
  assert.deepEqual(await verifyReleaseNotice(NOTICE, sig, "0.84.0", [KEY.line]), {
    ok: false,
    code: "crypto-unavailable",
  });
});

test("the signature is judged before the version, so an old notice not correctly signed is never not-newer", async () => {
  const old = withField("version", "0.1.0");
  const stmt = stmtOf(old);
  const tampered = withNote("members", "tampered");
  assert.equal(
    codeOf(await verifyReleaseNotice(tampered, await sign(KEY, NS_RELEASE_NOTICE, stmt), "0.84.0", [KEY.line])),
    "bad-signature",
  );
  assert.equal(
    codeOf(await verifyReleaseNotice(old, await sign(KEY, NS_RELEASE, stmt), "0.84.0", [KEY.line])),
    "wrong-namespace",
  );
  assert.equal(
    codeOf(await verifyReleaseNotice(old, await sign(OTHER, NS_RELEASE_NOTICE, stmt), "0.84.0", [KEY.line])),
    "unknown-key",
  );
  assert.equal(
    codeOf(await verifyReleaseNotice(old, await sign(KEY, NS_RELEASE_NOTICE, stmt), "0.84.0", [KEY.line])),
    "not-newer",
  );
});

test("judging a notice never throws, whatever it is given", async () => {
  const sig = await sign(KEY, NS_RELEASE_NOTICE, stmtOf(NOTICE));
  const hostile = { ...NOTICE };
  Object.defineProperty(hostile, "notes", {
    get() {
      throw new Error("hostile");
    },
    enumerable: true,
  });
  const thrower = {
    toString() {
      throw new Error("hostile");
    },
  };
  const notices: unknown[] = [
    undefined,
    null,
    0,
    "x",
    [],
    {},
    NOTICE,
    hostile,
    withNote("members", thrower),
    new Proxy(
      {},
      {
        get() {
          throw new Error("trap");
        },
        ownKeys() {
          throw new Error("trap");
        },
      },
    ),
  ];
  const sigs: unknown[] = [undefined, null, 0, {}, sig, sig.replace(/[A-Z]/g, "a"), thrower];
  const runnings: unknown[] = [undefined, null, "0.84.0", 7, {}, thrower];
  const keyLists: unknown[] = [undefined, null, "x", [KEY.line], [null, 3, {}, KEY.line], { length: 1 }];
  for (const n of notices)
    for (const s of sigs)
      for (const run of runnings)
        for (const k of keyLists) {
          const r = await verifyReleaseNotice(n, loose(s), loose(run), loose(k));
          if (r.ok) assert.ok(n === NOTICE && s === sig && run === "0.84.0");
        }
});

// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("a notice signed by stock ssh-keygen -Y sign is accepted under its key, and refused once any field changes", async () => {
  assert.equal((await verifyReleaseNotice(NOTICE, KEYGEN.notice, "0.84.0", [KEYGEN.pub])).ok, true);
  assert.equal(codeOf(await verifyReleaseNotice(NOTICE, KEYGEN.notice, "0.85.0", [KEYGEN.pub])), "not-newer");
  for (const changed of [withNote("members", "x"), withField("security", false), withField("version", "0.85.1")]) {
    assert.equal(codeOf(await verifyReleaseNotice(changed, KEYGEN.notice, "0.84.0", [KEYGEN.pub])), "bad-signature");
  }
});

test("a notice signed now by stock ssh-keygen -Y sign is accepted under its key, and in its namespace only", {
  skip: NO_SSH_KEYGEN,
}, async () => {
  const stmt = stmtOf(NOTICE);
  const d = mkdtempSync(join(DIR, "kg-"));
  execFileSync("ssh-keygen", ["-t", "ed25519", "-N", "", "-C", "fresh", "-f", join(d, "k"), "-q"]);
  writeFileSync(join(d, "m"), stmt);
  for (const ns of [NS_RELEASE_NOTICE, NS_RELEASE]) {
    execFileSync("ssh-keygen", ["-Y", "sign", "-f", join(d, "k"), "-n", ns, join(d, "m")], { stdio: "ignore" });
    const pub = readFileSync(join(d, "k.pub"), "utf8").trim();
    const theirs = readFileSync(join(d, "m.sig"), "utf8");
    rmSync(join(d, "m.sig"));
    const r = await verifyReleaseNotice(NOTICE, theirs, "0.84.0", [pub]);
    assert.equal(codeOf(r), ns === NS_RELEASE_NOTICE ? "ok" : "wrong-namespace", ns);
    if (ns === NS_RELEASE_NOTICE) {
      assert.equal(
        codeOf(await verifyReleaseNotice(withNote("members", "x"), theirs, "0.84.0", [pub])),
        "bad-signature",
      );
    }
  }
});
