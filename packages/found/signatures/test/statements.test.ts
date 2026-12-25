import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type CopyPermission,
  captureAccountStatement,
  caseRatifyStatement,
  copyStatement,
  docketStatement,
  type FleetMember,
  type FleetRelease,
  fleetStatement,
  NS_DOCKET,
  NS_FLEET,
  NS_NOTICE,
  NS_RATIFY,
  NS_RELEASE,
  noticeStatement,
  ratifyStatement,
  sha256Hex,
  verifySshsig,
} from "../contract.ts";
import { dec, enc, hex, keygenSign, loose, NO_SSH_KEYGEN, newKey, scratchDir, sign } from "./helpers.ts";

const DIR = scratchDir("found-signatures-statements-");
const KEY = await newKey();

const codeOf = (r: { ok: boolean; code?: string }): string => (r.ok ? "ok" : (r.code ?? ""));
const lead = (s: string): string => s.split(/[ \n]/)[0] ?? "";

/** The bytes of a statement that must be accepted. */
function bytesOf(r: ReturnType<typeof noticeStatement>): Uint8Array {
  assert.ok(r.ok, JSON.stringify(r));
  return r.bytes;
}
function textOf(r: ReturnType<typeof fleetStatement>): string {
  assert.ok(r.ok, JSON.stringify(r));
  return r.text;
}

const PLANE = { sha256: "p".repeat(64), bytes: 1000, asset: "bio-plane.bundled.mjs" };
const member = (name: string, o: Partial<FleetMember> = {}): FleetMember => ({
  member: name,
  sha256: (name[0] ?? "x").repeat(64),
  bytes: 10,
  asset: `${name}.bundled.mjs`,
  compat: { date: "2026-01-01", flags: ["nodejs_compat"] },
  services: [],
  parts: [],
  ...o,
});
const fleet = (members: FleetMember[], version = "v"): FleetRelease => ({ version, plane: PLANE, members });

// ---- ratifications ----

// canon:z4kz1j — Product packages are written in strict TypeScript
test("a digest is 64 lowercase hex characters, and a statement takes no plain text where it wants one", () => {
  const good = "0123456789abcdef".repeat(4);
  assert.equal(sha256Hex(good), good);
  for (const bad of [
    "",
    "ab",
    good.toUpperCase(),
    `${good}0`,
    good.slice(1),
    `${good.slice(1)}g`,
    ` ${good.slice(1)}`,
  ]) {
    assert.equal(sha256Hex(bad), null, bad);
  }
  const digest = sha256Hex(good);
  assert.ok(digest !== null);
  assert.equal(dec(ratifyStatement("B-1", digest)), `bio-ratify B-1 ${good}\n`);
  // Never run: the compiler refuses an id where a digest belongs.
  const swapped = (): void => {
    // @ts-expect-error an id is not a digest
    ratifyStatement(digest, "B-1");
    // @ts-expect-error unchecked text is not a digest
    captureAccountStatement(good, "an account");
  };
  assert.equal(typeof swapped, "function");
});

test("a bundle ratification is exactly its ASCII line, the same bytes every time", () => {
  const id = "BUNDLE-2026-0001-x";
  const sha = hex("ab".repeat(32));
  const out = ratifyStatement(id, sha);
  assert.ok(out instanceof Uint8Array);
  assert.deepEqual([...out], [...Buffer.from(`bio-ratify ${id} ${sha}\n`, "ascii")]);
  assert.deepEqual(ratifyStatement(id, sha), out);
  assert.equal(dec(ratifyStatement("a", hex("b"))), "bio-ratify a b\n");
  assert.notDeepEqual(ratifyStatement(id, hex("cd".repeat(32))), out);
});

test("a case ratification is exactly its ASCII line, the edition among its fields", () => {
  const out = caseRatifyStatement("CASE-9", 3, hex("ef".repeat(32)));
  assert.deepEqual([...out], [...Buffer.from(`bio-ratify-case CASE-9 3 ${"ef".repeat(32)}\n`, "ascii")]);
  assert.deepEqual(caseRatifyStatement("CASE-9", 3, hex("ef".repeat(32))), out);
  assert.notDeepEqual(caseRatifyStatement("CASE-9", 4, hex("ef".repeat(32))), out);
});

test("a bundle ratification and a case ratification are never the same bytes, and never verify for each other", async () => {
  const ids = ["x", "CASE-1", "CASE-1 1", "bio-ratify-case", "-case", ""];
  const eds = [1, 0, 12];
  const shas = ["0".repeat(64), "ab", ""].map(hex);
  for (const a of ids)
    for (const b of ids)
      for (const e of eds)
        for (const s of shas)
          for (const s2 of shas) {
            const bundle = dec(ratifyStatement(a, s));
            const kase = dec(caseRatifyStatement(b, e, s2));
            assert.notEqual(bundle, kase);
            assert.ok(bundle.startsWith("bio-ratify ") && kase.startsWith("bio-ratify-case "));
          }
  const sig = await sign(KEY, NS_RATIFY, ratifyStatement("CASE-1", hex("0".repeat(64))));
  const r = await verifySshsig(sig, caseRatifyStatement("CASE-1", 1, hex("0".repeat(64))), NS_RATIFY, [KEY.line]);
  assert.equal(codeOf(r), "bad-signature");
});

// ---- the notice and the docket ----

const SHA = hex("0123456789abcdef".repeat(4));
const GOOD_IDS = [
  "NOTE-2026-4817",
  "NOTE-2026-0000",
  "WON-2027-9999",
  "N-2026-0001-a-slug-tail",
  "NOTE-2026-10000",
  "NOTE-2026-123456789-a-tail",
];
const BAD_IDS: unknown[] = [
  undefined,
  null,
  0,
  20264817,
  {},
  [],
  "",
  "NOTE-2026-4817 ",
  " NOTE-2026-4817",
  "NOTE-2026-4817\n",
  "NOTE 2026-4817",
  "NOTE-2026-4817-",
  "NOTE-2026-4817--x",
  "NOTE-2026-4817-a b",
  "NOTE-2026-4817-a_b",
  "-2026-4817",
  "NOTE-2026-4817\u0000",
  "ＮＯＴＥ-2026-4817",
  "NOTE-٢٠٢٦-4817",
  "INFO-2026-5460-sewer fund",
  "CASE-2026-3091 1",
];
const BAD_NUMBERS: unknown[] = [
  undefined,
  null,
  0,
  -1,
  1.5,
  0.999,
  Number.NaN,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
  "1",
  "01",
  [1],
  {},
  true,
  Number.MAX_SAFE_INTEGER + 1,
  1n,
];
const BAD_SHAS: unknown[] = [
  undefined,
  null,
  0,
  "",
  "0".repeat(63),
  "0".repeat(65),
  SHA.toUpperCase(),
  `A${SHA.slice(1)}`,
  `g${SHA.slice(1)}`,
  ` ${SHA}`,
  `${SHA}\n`,
  ["0".repeat(64)],
  Buffer.from(SHA, "hex"),
];

for (const [name, statement, token] of [
  ["notice", noticeStatement, "bio-working-on"],
  ["docket entry", docketStatement, "bio-docket"],
] as const) {
  test(`a ${name} statement is exactly its ASCII line, each field in the bytes, the same every time`, () => {
    for (const [id, n] of [
      ...GOOD_IDS.map((id) => [id, 1] as const),
      ["NOTE-2026-4817-x", Number.MAX_SAFE_INTEGER] as const,
      ["C-2027-9999", 12345] as const,
    ]) {
      const out = bytesOf(statement(id, n, SHA));
      assert.deepEqual([...out], [...Buffer.from(`${token} ${id} ${n} ${SHA}\n`, "ascii")]);
      assert.deepEqual(bytesOf(statement(id, n, SHA)), out);
    }
    const base = dec(bytesOf(statement("NOTE-2026-4817", 1, SHA)));
    assert.notEqual(dec(bytesOf(statement("NOTE-2026-4818", 1, SHA))), base);
    assert.notEqual(dec(bytesOf(statement("NOTE-2026-4817", 2, SHA))), base);
    assert.notEqual(dec(bytesOf(statement("NOTE-2026-4817", 1, hex("f".repeat(64))))), base);
  });

  test(`a ${name} statement refuses an id that is not one token, a number below 1 or not whole, and a sha not 64 lowercase hex`, () => {
    for (const id of BAD_IDS) {
      assert.deepEqual(statement(loose(id), 1, SHA), { ok: false, code: "malformed-field", field: "id" }, String(id));
    }
    for (const n of BAD_NUMBERS) {
      assert.deepEqual(
        statement("NOTE-2026-4817", loose(n), SHA),
        { ok: false, code: "malformed-field", field: "number" },
        String(n),
      );
    }
    for (const sha of BAD_SHAS) {
      assert.deepEqual(
        statement("NOTE-2026-4817", 1, loose(sha)),
        { ok: false, code: "malformed-field", field: "digest" },
        String(sha),
      );
    }
  });
}

// canon:2cekjp — "Working on" notice
test("a notice signature verifies only in its namespace, and a ratification over the same fields is no notice", async () => {
  const stmt = bytesOf(noticeStatement("NOTE-2026-4817", 3, SHA));
  const sig = await sign(KEY, NS_NOTICE, stmt);
  assert.deepEqual(await verifySshsig(sig, stmt, NS_NOTICE, [KEY.line]), {
    ok: true,
    key: KEY.keyB64,
    namespace: NS_NOTICE,
  });
  for (const ns of [NS_RELEASE, NS_RATIFY, NS_FLEET, NS_DOCKET]) {
    assert.deepEqual(await verifySshsig(sig, stmt, ns, [KEY.line]), {
      ok: false,
      code: "wrong-namespace",
      expected: ns,
      got: NS_NOTICE,
    });
  }
  assert.equal(
    codeOf(await verifySshsig(await sign(KEY, NS_RATIFY, stmt), stmt, NS_NOTICE, [KEY.line])),
    "wrong-namespace",
  );
  const rsig = await sign(KEY, NS_RATIFY, ratifyStatement("NOTE-2026-4817", SHA));
  assert.equal(codeOf(await verifySshsig(rsig, stmt, NS_NOTICE, [KEY.line])), "wrong-namespace");
  assert.equal(codeOf(await verifySshsig(rsig, stmt, NS_RATIFY, [KEY.line])), "bad-signature");
});

// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
test("a docket entry's signature verifies only in its namespace, and no other statement's signature is a docket entry's", async () => {
  const id = "CASE-2026-3091";
  const stmt = bytesOf(docketStatement(id, 4, SHA));
  const sig = await sign(KEY, NS_DOCKET, stmt);
  assert.deepEqual(await verifySshsig(sig, stmt, NS_DOCKET, [KEY.line]), {
    ok: true,
    key: KEY.keyB64,
    namespace: NS_DOCKET,
  });
  for (const ns of [NS_RELEASE, NS_RATIFY, NS_FLEET, NS_NOTICE]) {
    assert.equal(codeOf(await verifySshsig(sig, stmt, ns, [KEY.line])), "wrong-namespace");
  }
  const others: [typeof NS_RATIFY | typeof NS_NOTICE, Uint8Array][] = [
    [NS_RATIFY, ratifyStatement(id, SHA)],
    [NS_RATIFY, caseRatifyStatement(id, 4, SHA)],
    [NS_NOTICE, bytesOf(noticeStatement(id, 4, SHA))],
  ];
  for (const [ns, m] of others) {
    const osig = await sign(KEY, ns, m);
    assert.equal(codeOf(await verifySshsig(osig, stmt, NS_DOCKET, [KEY.line])), "wrong-namespace");
    assert.equal(codeOf(await verifySshsig(osig, stmt, ns, [KEY.line])), "bad-signature");
    assert.equal(codeOf(await verifySshsig(sig, m, NS_DOCKET, [KEY.line])), "bad-signature");
  }
});

// ---- the capture account ----

const CAPTURE_SHA = hex(`${"c0ffee".repeat(10)}0123`);
const ACCOUNTS = [
  "I saved this page from the agenda site at 9:14.",
  "Line one.\nLine two.\n\nAfter a blank line.\n",
  "  indented, with a trailing space \n",
  "windows\r\nline ends\r\n",
  "Café — 東京 — emoji 🌉, and a NUL \u0000 inside",
  `bio-ratify REC-2026-0001 ${"0".repeat(64)}\n`,
  `\nbio-docket CASE-2026-0001 1 ${"0".repeat(64)}\n`,
  "",
];

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
test("a capture account is the token, the digest, a newline and the text unchanged, the same bytes every time", () => {
  for (const text of ACCOUNTS) {
    const out = captureAccountStatement(CAPTURE_SHA, text);
    assert.deepEqual([...out], [...Buffer.from(`bio-capture-account ${CAPTURE_SHA}\n${text}`, "utf8")]);
    assert.deepEqual(captureAccountStatement(CAPTURE_SHA, text), out);
    const s = dec(out);
    assert.equal(s.slice(s.indexOf("\n") + 1), text);
    assert.equal(s.slice(0, s.indexOf("\n")), `bio-capture-account ${CAPTURE_SHA}`);
  }
  const base = dec(captureAccountStatement(CAPTURE_SHA, ACCOUNTS[0] ?? ""));
  assert.notEqual(dec(captureAccountStatement(hex("f".repeat(64)), ACCOUNTS[0] ?? "")), base);
  assert.notEqual(dec(captureAccountStatement(CAPTURE_SHA, `${ACCOUNTS[0]} `)), base);
  assert.notEqual(dec(captureAccountStatement(CAPTURE_SHA, `${ACCOUNTS[0]}\n`)), base);
});

test("a lone surrogate in an account is written as U+FFFD, as UTF-8 encoders write it", () => {
  for (const text of ["a\uD800b", "\uDC00", "x\uD83D"]) {
    assert.deepEqual([...captureAccountStatement(hex("s"), text)], [...enc(`bio-capture-account s\n${text}`)]);
  }
});

test("every statement's leading token is its own, so no two kinds are ever the same signed bytes", () => {
  const id = "REC-2026-0001";
  const sha = hex(CAPTURE_SHA.slice(0, 64));
  const kinds = [
    dec(ratifyStatement(id, sha)),
    dec(caseRatifyStatement(id, 1, sha)),
    dec(bytesOf(noticeStatement(id, 1, sha))),
    dec(bytesOf(docketStatement(id, 1, sha))),
    textOf(fleetStatement(fleet([]))),
  ];
  for (const text of ACCOUNTS) kinds.push(dec(captureAccountStatement(sha, text)));
  const leads = kinds.map(lead);
  assert.equal(new Set(leads.slice(0, 5)).size, 5);
  for (const l of leads.slice(5)) assert.equal(l, "bio-capture-account");
  for (const a of ["x", "", "bio-capture-account", " ", "\n"]) {
    for (const other of [ratifyStatement(a, hex(a)), caseRatifyStatement(a, 1, hex(a))]) {
      assert.ok(!dec(other).startsWith("bio-capture-account "));
    }
    assert.ok(!dec(captureAccountStatement(hex(a), a)).startsWith("bio-ratify"));
  }
});

test("a capture account signed in the ratify namespace verifies over its own bytes only", async () => {
  const stmt = captureAccountStatement(CAPTURE_SHA, ACCOUNTS[1] ?? "");
  const sig = await sign(KEY, NS_RATIFY, stmt);
  assert.deepEqual(await verifySshsig(sig, stmt, NS_RATIFY, [KEY.line]), {
    ok: true,
    key: KEY.keyB64,
    namespace: NS_RATIFY,
  });
  for (const ns of [NS_RELEASE, NS_FLEET, NS_NOTICE, NS_DOCKET]) {
    assert.equal(codeOf(await verifySshsig(sig, stmt, ns, [KEY.line])), "wrong-namespace");
  }
  for (const m of [
    ratifyStatement("REC-2026-0001", CAPTURE_SHA),
    caseRatifyStatement("REC-2026-0001", 1, CAPTURE_SHA),
  ]) {
    const rsig = await sign(KEY, NS_RATIFY, m);
    assert.equal(codeOf(await verifySshsig(rsig, stmt, NS_RATIFY, [KEY.line])), "bad-signature");
    assert.equal(codeOf(await verifySshsig(sig, m, NS_RATIFY, [KEY.line])), "bad-signature");
  }
});

test("a capture account signed by stock ssh-keygen verifies, and only over its own bytes", {
  skip: NO_SSH_KEYGEN,
}, async () => {
  const stmt = captureAccountStatement(CAPTURE_SHA, ACCOUNTS[4] ?? "");
  const f = keygenSign(DIR, NS_RATIFY, stmt);
  assert.deepEqual(await verifySshsig(f.sig, stmt, NS_RATIFY, [f.pub]), {
    ok: true,
    key: f.pub.split(/\s+/)[1],
    namespace: NS_RATIFY,
  });
  const other = captureAccountStatement(CAPTURE_SHA, `${ACCOUNTS[4]}\n`);
  assert.equal(codeOf(await verifySshsig(f.sig, other, NS_RATIFY, [f.pub])), "bad-signature");
});

// ---- the permission for a complete copy ----

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
test("a permission for a complete copy is exactly its lines and the reason, and no two permissions make one text", () => {
  const given: CopyPermission = {
    team: "oak-watch",
    asking: 3,
    signer: "ann",
    day: "2028-02-29",
    reason: "We move.\n\nasking 4 — 🌉\n",
  };
  const text = (o: Partial<CopyPermission>): string => {
    const r = copyStatement({ ...given, ...o });
    assert.ok(r.ok, JSON.stringify(r));
    return r.text;
  };
  const head = "civicsmith-copy/1\nkind complete\nteam oak-watch\nasking 3\nsigner ann\npassphrases by 2028-02-29\n\n";
  assert.equal(text({}), `${head}We move.\n\nasking 4 — 🌉\n`);
  const others: Partial<CopyPermission>[] = [
    { team: "oak-watch2" },
    { asking: 33 },
    { signer: "ann2" },
    { day: "2028-03-01" },
    { reason: "We move.\n\nasking 4 — 🌉" },
    { reason: `\n${given.reason}` },
  ];
  assert.equal(new Set([{}, ...others].map(text)).size, others.length + 1);

  // Each value would make a text that another permission makes, or one that states no fact.
  const refused: Record<keyof CopyPermission, readonly unknown[]> = {
    team: ["", "oak watch", "oak\nasking 3", "oak-watch\n", "oäk", "oak\u007f", undefined],
    asking: [0, -1, 1.5, Number.NaN, 2 ** 53, "3", undefined],
    signer: ["", "ann b", "ann\n", "\tann", "аnn", undefined],
    day: ["", "2027-02-29", "2028-2-29", "2028-02-29\n", "2028-02-29T00:00:00Z", undefined],
    reason: ["", " \n\u00a0", "\u200b\u2800\ufe0f", "a\ud800b", "\udc00", undefined],
  };
  for (const [field, values] of Object.entries(refused)) {
    for (const value of values) {
      const r = copyStatement(loose({ ...given, [field]: value }));
      assert.deepEqual(r, { ok: false, code: "malformed-field", field }, String(value));
    }
  }
});

// ---- the fleet statement ----

// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
test("the fleet statement is a header, the version, the main program's line, one line per member, and a newline", () => {
  assert.equal(
    textOf(fleetStatement(fleet([member("alpha")], "1.2.3"))),
    `bio-release-fleet/2\nversion 1.2.3\nplane ${"p".repeat(64)} 1000 bio-plane.bundled.mjs\n` +
      `member alpha ${"a".repeat(64)} 10 alpha.bundled.mjs compat=2026-01-01+nodejs_compat services= parts=\n`,
  );
  const lines = textOf(fleetStatement(fleet([member("a1"), member("b1"), member("c1")]))).split("\n");
  assert.equal(lines.length, 7);
  assert.equal(lines.at(-1), "");
  assert.ok(lines.slice(3, 6).every((l) => l.startsWith("member ")));
  assert.equal(
    textOf(fleetStatement(fleet([]))),
    `bio-release-fleet/2\nversion v\nplane ${"p".repeat(64)} 1000 bio-plane.bundled.mjs\n\n`,
  );
  assert.ok(textOf(fleetStatement(fleet([]))).startsWith(`${NS_FLEET}/2\n`));
});

test("member lines are sorted by name whatever the input order", () => {
  const ms = ["pdf-worker", "agent-worker", "ocr-worker", "Zed", "b"].map((n) => member(n));
  const want = textOf(fleetStatement(fleet(ms)));
  const names = want
    .split("\n")
    .filter((l) => l.startsWith("member "))
    .map((l) => l.split(" ")[1]);
  assert.deepEqual(names, ["Zed", "agent-worker", "b", "ocr-worker", "pdf-worker"]);
  for (let i = 0; i < ms.length; i++) {
    const rotated = [...ms.slice(i), ...ms.slice(0, i)].reverse();
    assert.equal(textOf(fleetStatement(fleet(rotated))), want);
  }
});

// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
test("a member line states compat, flags, services and parts, each sorted, with empty lists stated", () => {
  const m = member("worker", {
    sha256: "s".repeat(64),
    bytes: 77,
    asset: "worker.mjs",
    compat: { date: "2025-09-01", flags: ["z_flag", "nodejs_compat", "a_flag"] },
    services: [
      { binding: "PLANE", service: "bio-plane" },
      { binding: "AUX", service: "aux" },
    ],
    parts: [
      { path: "b.wasm", type: "CompiledWasm", sha256: "2".repeat(64), bytes: 5 },
      { path: "a.bin", type: "Data", sha256: "1".repeat(64), bytes: 4 },
    ],
  });
  const line = textOf(fleetStatement(fleet([m]))).split("\n")[3];
  assert.equal(
    line,
    `member worker ${"s".repeat(64)} 77 worker.mjs compat=2025-09-01+a_flag,nodejs_compat,z_flag` +
      ` services=AUX:aux,PLANE:bio-plane parts=a.bin:Data:${"1".repeat(64)}:4,b.wasm:CompiledWasm:${"2".repeat(64)}:5`,
  );
  const bare = member("bare", { compat: { date: "2025-01-01", flags: [] }, services: null, parts: null });
  assert.match(textOf(fleetStatement(fleet([bare]))).split("\n")[3] ?? "", / compat=2025-01-01\+- services= parts=$/);
  assert.deepEqual(m.compat?.flags, ["z_flag", "nodejs_compat", "a_flag"], "the caller's arrays are not reordered");
});

// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
test("an unstated compatibility date, flags list or part type refuses the statement, naming the member", () => {
  for (const compat of [undefined, null, {}, { date: "", flags: [] }, { date: 20260101, flags: [] }, { flags: [] }]) {
    assert.deepEqual(fleetStatement(fleet([member("m", { compat: loose(compat) })])), {
      ok: false,
      code: "member-compat-unstated",
      member: "m",
    });
  }
  for (const flags of [undefined, null, "nodejs_compat", {}, 0]) {
    assert.deepEqual(fleetStatement(fleet([member("m", { compat: loose({ date: "2026-01-01", flags }) })])), {
      ok: false,
      code: "member-flags-unstated",
      member: "m",
    });
  }
  for (const type of [undefined, null, "", 3]) {
    const parts = [{ path: "x.bin", type: loose<string>(type), sha256: "0".repeat(64), bytes: 1 }];
    assert.deepEqual(fleetStatement(fleet([member("m", { parts })])), {
      ok: false,
      code: "part-type-unstated",
      member: "m",
      path: "x.bin",
    });
  }
});

test("the fleet statement is deterministic, and a bad member anywhere refuses the whole set", () => {
  const ms = [member("b", { services: [{ binding: "X", service: "y" }] }), member("a")];
  const one = textOf(fleetStatement(fleet(ms)));
  assert.equal(textOf(fleetStatement(fleet([...ms].reverse()))), one);
  assert.equal(textOf(fleetStatement(fleet(structuredClone(ms)))), one);
  for (const bad of [
    member("0first", { compat: {} }),
    member("zlast", { compat: loose({ date: "d" }) }),
    member("mid", { parts: [loose({ path: "p" })] }),
  ]) {
    assert.equal(fleetStatement(fleet([...ms, bad])).ok, false);
  }
});
