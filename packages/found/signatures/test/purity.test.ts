import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import * as contract from "../contract.ts";
import { PINNED, TOKEN } from "./fixtures.ts";

const CONTRACT = fileURLToPath(new URL("../contract.ts", import.meta.url));

// canon:6dcx6m — Foundations: pure packages with no storage, no clock and no words
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("every service runs without fetching, a timer, a clock or drawing randomness", () => {
  // In a child process whose network, timers, clocks and randomness throw and record, so nothing of the runner's own
  // trips them. The signature is one OpenSSH made, pinned; the package itself draws nothing.
  const child = `
    const calls = [];
    const trap = (name) => function () { calls.push(name); throw new Error(name + " called"); };
    globalThis.fetch = trap("fetch");
    globalThis.XMLHttpRequest = trap("XMLHttpRequest");
    globalThis.WebSocket = trap("WebSocket");
    globalThis.setTimeout = trap("setTimeout");
    globalThis.setInterval = trap("setInterval");
    performance.now = trap("performance.now");
    const pinned = ${JSON.stringify(PINNED)};
    const m = new TextEncoder().encode(pinned.msg);
    crypto.getRandomValues = trap("crypto.getRandomValues");
    crypto.randomUUID = trap("crypto.randomUUID");
    Math.random = trap("Math.random");
    const RealDate = Date;
    globalThis.Date = new Proxy(RealDate, {
      construct() { calls.push("new Date"); throw new Error("new Date"); },
      apply() { calls.push("Date()"); throw new Error("Date()"); },
      get(t, k) { if (k === "now") return trap("Date.now"); return Reflect.get(t, k); },
    });
    const s = await import(${JSON.stringify(CONTRACT)});
    const out = {};
    out.verify = (await s.verifySshsig(pinned.sig, m, "bio-release", [pinned.pub])).ok;
    out.bad = (await s.verifySshsig("x", new Uint8Array(1), "bio-release", [])).code;
    s.keyOfSignature(pinned.sig); s.keyLine(s.normalizeKey(pinned.pub));
    s.deviceKeyOf(new Uint8Array(91), "team.example.org"); await s.stateTogether([m, m, m]);
    s.armorDeviceAnswer(s.normalizeKey(pinned.pub), "bio-ratify",
      { clientDataJSON: await s.deviceChallenge(m, "bio-ratify"), authenticatorData: m, signature: m });
    s.sha256Hex("0".repeat(64)); s.ratifyStatement("a", "b"); s.caseRatifyStatement("a", 1, "b"); s.captureAccountStatement("0", "an account");
    s.noticeStatement("NOTE-2026-0001", 1, "0".repeat(64)); s.noticeStatement("bad id", 0, "x");
    s.docketStatement("CASE-2026-0001", 1, "0".repeat(64)); s.docketStatement("bad id", 0, "x");
    const notice = { version: "1.2.3", date: "2028-02-29", manifest: "0".repeat(64), security: true,
      notes: { members: "m", administrators: "a", must_do: "" } };
    s.releaseNoticeStatement(notice); s.releaseNoticeStatement({ ...notice, date: "2027-02-29" });
    out.notice = (await s.verifyReleaseNotice(notice, pinned.sig, "1.2.2")).code;
    s.fleetStatement({ version: "v", plane: { sha256: "p", bytes: 1, asset: "a" },
      members: [{ member: "m", sha256: "s", bytes: 1, asset: "a", compat: { date: "d", flags: [] } }] });
    const req = s.timestampRequest("0".repeat(64), new Uint8Array(8).fill(3));
    out.parse = s.parseTimestampResponse(req.der, "0".repeat(64)).ok;
    const token = Uint8Array.from(Buffer.from(${JSON.stringify(TOKEN.der.toString("base64"))}, "base64"));
    out.instant = s.timestampInstant(token).ok;
    out.imprint = s.checkTimestampImprint(token, "0".repeat(64)).code;
    out.nonce = s.checkTimestampNonce(token, req.nonce).code;
    out.loc = s.archiveLocatorFrom({ headers: new Headers({ location: "/web/1/x" }), url: "" });
    process.stdout.write(JSON.stringify({ calls, out }));
  `;
  const r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", child], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const { calls, out } = JSON.parse(r.stdout);
  assert.deepEqual(calls, []);
  assert.deepEqual(out, {
    verify: true,
    bad: "malformed",
    notice: "wrong-namespace",
    parse: false,
    instant: true,
    imprint: "wrong-imprint",
    nonce: "wrong-nonce",
    loc: "https://web.archive.org/web/1/x",
  });
});

test("no string the package exports, and no statement it builds, names a place", () => {
  const PLACE = /\b(oakland|alameda|berkeley|california|county|city of|state of)\b/i;
  const strings: string[] = [];
  for (const v of Object.values(contract)) {
    if (typeof v === "string") strings.push(v);
    if (Array.isArray(v)) strings.push(...v.filter((x): x is string => typeof x === "string"));
  }
  const sha = contract.sha256Hex("0".repeat(64));
  assert.ok(sha !== null);
  const dec = (b: Uint8Array): string => new TextDecoder().decode(b);
  const notice = {
    version: "1.2.3",
    date: "2028-02-29",
    manifest: sha,
    security: false,
    notes: { members: "m", administrators: "a", must_do: "" },
  };
  for (const r of [
    contract.noticeStatement("N-1", 1, sha),
    contract.docketStatement("C-1", 1, sha),
    contract.releaseNoticeStatement(notice),
  ]) {
    assert.ok(r.ok);
    strings.push(dec(r.bytes));
  }
  strings.push(
    dec(contract.ratifyStatement("B-1", sha)),
    dec(contract.caseRatifyStatement("C-1", 1, sha)),
    dec(contract.captureAccountStatement(sha, "")),
  );
  const fleet = contract.fleetStatement({
    version: "v",
    plane: { sha256: sha, bytes: 1, asset: "a" },
    members: [{ member: "w", sha256: sha, bytes: 1, asset: "a", compat: { date: "d", flags: [] }, parts: [] }],
  });
  assert.ok(fleet.ok);
  strings.push(fleet.text);
  assert.ok(strings.length > 10);
  for (const s of strings) assert.doesNotMatch(s, PLACE);
});

// canon:h0xddj — An installed copy only verifies a release's signature and carries no way to sign one
test("the package carries no way to sign: no signing export, and no source that signs or imports a private key", async () => {
  const exported = Object.keys(contract).filter((k) => /sign/i.test(k) && !/^verify/.test(k) && k !== "keyOfSignature");
  assert.deepEqual(exported, []);
  const dir = fileURLToPath(new URL("../src/", import.meta.url));
  const names = readdirSync(dir).filter((n) => n.endsWith(".ts"));
  assert.ok(names.includes("sshsig.ts"));
  for (const name of [...names, "../contract.ts"]) {
    const src = readFileSync(join(dir, name), "utf8");
    assert.doesNotMatch(src, /\.sign\(|"sign"|pkcs8|BIOKEY/, name);
  }
});
