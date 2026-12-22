// The scanning image's server behind the Worker's code: what its files are found to be, what ClamAV is told, how a
// signature set is taken, and how the updater is run.

import assert from "node:assert/strict";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { before, test } from "node:test";
import { gzipSync } from "node:zlib";
import { start } from "../container/scanner.mts";
import type { RunLimits } from "../container/wire.mts";
import { scannerLimits, type Verdict } from "../contract.ts";
import type { ContainerFetch } from "../src/deps.ts";
import { mirrorTick } from "../src/mirror.ts";
import { depsOver, folder, memoryStore, noted, scannerOver, serving, standIn, stored, zipOf } from "./images.ts";

const OFFICIAL = join(folder, "official");
const publish = (files: Record<string, string>): void => {
  rmSync(OFFICIAL, { recursive: true, force: true });
  mkdirSync(OFFICIAL);
  for (const [name, text] of Object.entries(files)) writeFileSync(join(OFFICIAL, name), text);
};
const DATABASES = {
  "bytecode.cvd": "signed|336|15 Jun 2025 09:00 -0400",
  "daily.cvd": "signed|27788|06 Oct 2026 04:21 -0400",
  "main.cvd": "signed|62|16 Sep 2021 08:32 -0400",
};

const runs = standIn("clamscan");
standIn("sigtool");
const updates = standIn("freshclam", { PROGRAM_OFFICIAL: OFFICIAL });
const store = memoryStore();
let image: ContainerFetch;
const jsonOf = async (path: string, method = "GET"): Promise<unknown> => (await image(path, { method })).json();
const put = (path: string, text: string) =>
  image(path, { method: "PUT", body: new Blob([Buffer.from(text, "latin1")]).stream() });

before(async () => {
  image = await serving({ start });
  publish(DATABASES);
  await mirrorTick(depsOver(store, { scanner: image, updater: image }));
});

async function scanned(...files: (Uint8Array | string)[]): Promise<readonly Verdict[]> {
  const targets = [];
  for (const f of files) targets.push(await stored(store, f));
  const answer = await scannerOver(depsOver(store, { scanner: image })).scan(targets);
  assert.ok(answer.ok);
  return answer.verdicts;
}
const saidOf = (v: Verdict | undefined): unknown =>
  v?.result === "unknown" ? v.cause : v?.result === "encrypted" ? ["encrypted", v.type] : v?.result;
const limit = (name: string) => ({ code: "limit-reached", limit: name });

const OLE2 = Buffer.from("d0cf11e0a1b11ae1", "hex");
const ole2 = (stream: string): Buffer =>
  Buffer.concat([OLE2, Buffer.alloc(2 ** 20 - 20), Buffer.from(stream, "utf16le"), Buffer.alloc(64)]);

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("a file that is encrypted, of a type that cannot be opened, or past a limit is said to be so, never clean", async () => {
  const plain = { name: "a.txt", data: "hello" };
  const sealed = { name: "secret.txt", data: "sealed", encrypted: true };
  const verdicts = await scanned(
    "an ordinary note",
    "",
    zipOf([plain]),
    zipOf([plain, sealed]),
    zipOf([plain, sealed], true),
    ole2("WordDocument"),
    ole2("EncryptedPackage"),
    "%PDF-1.4 /Encrypt",
    "Rar!\x1a\x07\x01\x00 and so on",
    "ENC:OLE2; LIMIT:MaxRecursion;",
    "LIMIT:MaxFileSize;",
    "LIMIT:MaxScanSize;",
  );
  assert.deepEqual(verdicts.map(saidOf), [
    "clean",
    "clean",
    "clean",
    ["encrypted", "zip"],
    ["encrypted", "zip"],
    "clean",
    ["encrypted", "office"],
    ["encrypted", "pdf"],
    { code: "unopenable", type: "rar" },
    ["encrypted", "ole2"],
    limit("MaxFileSize"),
    limit("MaxScanSize"),
  ]);
  assert.equal(verdicts[0]?.engineVersion, "1.4.3");
});

/** A ZIP whose record of its ZIP64 directory's place is `at`. */
function astray(at: bigint): Buffer {
  const zip = zipOf([{ name: "a.txt", data: "hello" }], true);
  zip.writeBigUInt64LE(at, zip.length - 42 + 8);
  return zip;
}

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("a RAR is never read as clean, wherever in the file it stands, though this ClamAV says OK of it", async () => {
  const rar = "Rar!\x1a\x07\x01\x00 payload";
  const old = "Rar!\x1a\x07\x00 payload";
  const verdicts = await scanned(
    zipOf([{ name: "inner.rar", data: rar }]),
    zipOf(
      [
        { name: "a.txt", data: "a" },
        { name: "holiday", data: old, deflated: true },
      ],
      true,
    ),
    zipOf([{ name: "b.zip", data: zipOf([{ name: "inner", data: rar }]).toString("latin1"), deflated: true }]),
    `MZ a stub ${rar}`,
    gzipSync(Buffer.from(`${"x".repeat(200_000)}${rar}`, "latin1")),
    zipOf([{ name: "a.txt", data: "Rar! is how such a file begins", deflated: true }]),
    zipOf([{ name: "x.rar", data: `${rar} FOUND:Win.One;` }]),
  );
  const unopenable = { code: "unopenable", type: "rar" };
  assert.deepEqual(verdicts.map(saidOf), [...Array(5).fill(unopenable), "clean", "found"]);
  const zip = zipOf([{ name: "a.txt", data: "x".repeat(10_000), deflated: true }]);
  const wide = (await run([zip], { ...scannerLimits.clamav, totalBytes: 5000 }, "expanded")) as { results: unknown };
  assert.deepEqual(wide.results, { 0: { result: "unknown", cause: limit("ExpandedBytes") } });
});

test("a file made to break the look at it costs no other file of its run its verdict", async () => {
  const zip = zipOf([{ name: "a.txt", data: "hello" }], true);
  // The member itself placed where no number reaches.
  zip.writeBigUInt64LE(2n ** 62n, zip.lastIndexOf(Buffer.from("PK\x06\x06", "latin1")) - 8);
  const verdicts = await scanned(astray(2n ** 63n - 1n), "an ordinary note", "FOUND:Win.One;", zip);
  assert.deepEqual(verdicts.slice(1, 3).map(saidOf), ["clean", "found"]);
  for (const v of [verdicts[0], verdicts[3]]) assert.notEqual(v?.result, "not-scanned");
});

test("what ClamAV finds stands whatever else is true of the file, each name once", async () => {
  const sealed = { name: "s", data: "sealed", encrypted: true };
  const [v, twice] = await scanned(
    zipOf([{ name: "x.com", data: "FOUND:Eicar-Test-Signature;" }, sealed]),
    "LIMIT:MaxFiles; FOUND:Win.One; FOUND:Win.Two; FOUND:Win.One;",
  );
  assert.deepEqual(v?.result === "found" && v.findings, ["Eicar-Test-Signature"]);
  assert.deepEqual(twice?.result === "found" && twice.findings, ["Win.One", "Win.Two"]);
});

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("ClamAV is told every limit the scanner states, and to say when one is reached or a file is encrypted", async () => {
  writeFileSync(runs, "");
  await scanned("a note");
  const flags = noted<string[]>(runs);
  const { clamav } = scannerLimits;
  for (const [flag, value] of [
    ["max-filesize", clamav.fileBytes],
    ["max-scansize", clamav.totalBytes],
    ["max-files", clamav.files],
    ["max-recursion", clamav.depth],
    ["max-scantime", clamav.scanMs],
    ["max-embeddedpe", clamav.embeddedPeBytes],
    ["max-htmlnormalize", clamav.htmlBytes],
    ["max-scriptnormalize", clamav.scriptBytes],
    ["max-ziptypercg", clamav.zipTypeBytes],
    ["max-partitions", clamav.partitions],
    ["max-iconspe", clamav.icons],
  ] as const) {
    assert.ok(flags.includes(`--${flag}=${value}`), flag);
  }
  assert.ok(flags.includes("--alert-exceeds-max=yes") && flags.includes("--alert-encrypted=yes"));
});

const heldSet = async (): Promise<string> => ((await jsonOf("/sigs")) as { set: string }).set;
async function run(files: readonly (string | Buffer)[], limits: Partial<RunLimits>, name: string): Promise<unknown> {
  for (const [i, f] of files.entries()) await put(`/job/${name}/${i}`, f.toString("latin1"));
  const query = new URLSearchParams({ set: await heldSet(), limits: JSON.stringify(limits) });
  return jsonOf(`/job/${name}/scan?${query}`, "POST");
}

test("a run that leaves a limit out is refused, one past its time or its directory limit says so", async () => {
  const { depth: _, ...partial } = scannerLimits.clamav;
  assert.deepEqual(await run(["a"], partial, "partial"), { ok: false, code: "limits-missing" });
  assert.deepEqual(await run(["a"], { ...scannerLimits.clamav, depth: 0 }, "zero"), {
    ok: false,
    code: "limits-missing",
  });
  process.env.KILL_GRACE_MS = "0";
  const late = (await run(["HANG"], { ...scannerLimits.clamav, scanMs: 1000 }, "late")) as { results: unknown };
  assert.deepEqual(late.results, { 0: { result: "unknown", cause: limit("ScanTime") } });
  // The files a run did not come to reached no limit of their own, and one it had ended with keeps its result.
  const files = ["a note", "FOUND:Win.One;", "HANG", "another note"];
  const cut = (await run(files, { ...scannerLimits.clamav, scanMs: 1000 }, "cut")) as { results: unknown };
  delete process.env.KILL_GRACE_MS;
  assert.deepEqual(cut.results, {
    0: { result: "clean" },
    1: { result: "found", findings: ["Win.One"] },
    2: { result: "not-run" },
    3: { result: "not-run" },
  });
  const zip = zipOf([{ name: "a", data: "b" }]);
  const wide = (await run([zip], { ...scannerLimits.clamav, directoryBytes: 10 }, "wide")) as { results: unknown };
  assert.deepEqual(wide.results, { 0: { result: "unknown", cause: limit("ZipDirectory") } });
});

test("nothing of a run is left once it has answered", async () => {
  await scanned("a note", zipOf([{ name: "a", data: "b" }]));
  await run(["a"], {}, "refused");
  assert.deepEqual(
    readdirSync(folder).filter((n) => n.startsWith("job-")),
    [],
  );
});

// canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
test("a signature set is used only whole, even when two calls hand it over at once", async () => {
  const old = await heldSet();
  await put("/sigs/next/one/main.cvd", "main");
  await put("/sigs/next/two/main.cvd", "main");
  await put("/sigs/next/two/daily.cvd", "daily");
  const load = (receipt: string) => jsonOf(`/sigs/next/${receipt}/load?files=main.cvd,daily.cvd`, "POST");
  assert.deepEqual(await load("one"), { ok: false, code: "set-incomplete" });
  assert.equal(await heldSet(), old);
  assert.deepEqual(await load("two"), { ok: true });
  assert.deepEqual(await load("one"), { ok: true }, "the set is there already, and this hand-over changes nothing");
  assert.equal(await heldSet(), "next");
  const held = join(process.env.SCANNER_ROOT as string, "sigs", "next");
  assert.deepEqual(readdirSync(held).sort(), ["daily.cvd", "main.cvd"]);
  const [v] = await scanned("a note");
  assert.equal(v?.result, "clean", "the mirrored set is handed over again");
  assert.notEqual(await heldSet(), "next");
});

test("a name that leaves the server's folders is none of its paths", async () => {
  for (const path of ["/sigs/..%2f..%2fx/r/main.cvd", "/job/..%2fx/0", "/verify/v/.hidden", "/update/u/passwd"]) {
    assert.equal((await put(path, "x")).status, 404, path);
  }
});

// canon:yb6yrq — The built-in scanner, the renderer and the catalog
test("the updater is ClamAV's own, asking ClamAV's own host under its own identity, over the set already mirrored", async () => {
  const later = depsOver(store, { scanner: image, updater: image });
  const at = (days: number) => ({ ...later, now: () => later.now() + days * 24 * 3_600_000 });
  publish({ ...DATABASES, "daily.cvd": "signed|27789|07 Oct 2026 04:21 -0400" });
  await mirrorTick(at(1));
  const { config, found } = noted<{ config: string; found: string[] }>(updates);
  assert.deepEqual(config.match(/^DatabaseMirror .*$/gm), ["DatabaseMirror database.clamav.net"]);
  assert.doesNotMatch(config, /agent/i);
  assert.deepEqual(found, ["bytecode.cvd", "daily.cvd", "freshclam.conf", "main.cvd"]);
  const state = async () => {
    const version = await scannerOver(later).version();
    assert.ok(version.ok);
    return version.signatures;
  };
  assert.deepEqual([(await state()).versions?.daily, (await state()).lastError], [27789, null]);

  publish({ ...DATABASES, "daily.cvd": "forged|27790|08 Oct 2026 04:21 -0400" });
  await mirrorTick(at(2));
  assert.deepEqual((await state()).lastError, { code: "signature-invalid", file: "daily.cvd" });

  rmSync(OFFICIAL, { recursive: true });
  await mirrorTick(at(3));
  const { lastError, versions } = await state();
  assert.equal(lastError?.code, "mirror-refused");
  assert.match(lastError?.said ?? "", /^exit 58 \| .*403 Forbidden/);
  assert.doesNotMatch(lastError?.said ?? "", new RegExp(folder));
  assert.equal(versions?.daily, 27789);
  assert.deepEqual(readdirSync(join(process.env.SCANNER_ROOT as string, "update")), [], "no run's folder is left");
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("the versions the scanner states are those its images are built with, over a base pinned by digest", () => {
  for (const name of ["scanner", "renderer"]) {
    const read = (file: string) => readFileSync(new URL(`../container/${file}`, import.meta.url), "utf8");
    const dockerfile = read(`Dockerfile.${name}`);
    const stated = JSON.parse(read(`packages-${name}.json`)) as {
      base: { digest: string };
      packages: { name: string; version: string }[];
    };
    assert.match(stated.base.digest, /^sha256:[0-9a-f]{64}$/);
    assert.deepEqual(dockerfile.match(/^FROM .*$/gm), [`FROM node:22-bookworm-slim@${stated.base.digest}`]);
    const installed = [...dockerfile.matchAll(/([a-z][a-z0-9-]+)=(\S+)/g)]
      .filter(([, , version]) => /\d.*-\d/.test(version ?? ""))
      .map(([, pkg, version]) => ({ name: pkg, version }));
    const byName = (a: { name?: string | undefined }, b: { name?: string | undefined }) =>
      (a.name ?? "").localeCompare(b.name ?? "");
    assert.deepEqual(installed.sort(byName), [...stated.packages].sort(byName), name);
    const copied = /^COPY (.*) \.\/$/m.exec(dockerfile)?.[1]?.split(" ") ?? [];
    const imported = [...read(`${name}.mts`).matchAll(/from "\.\/([a-z]+\.mts)"/g)].map(([, file]) => file);
    assert.deepEqual(new Set(copied), new Set([`${name}.mts`, ...imported]));
  }
});
