import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { dataSources } from "../contract.ts";
import { generate, isFresh } from "../generate/reporters.ts";
import { isDeepFrozen, licenceFile, raw, releaseDir, reportersFile, vendor } from "./support.ts";

const sha = (path: string): string => createHash("sha256").update(readFileSync(path)).digest("hex");

test("the data's source names reporters-db 3.2.66, its licence, where it came from and the counts found", () => {
  const sources = dataSources();
  assert.equal(sources.length, 1);
  const [s] = sources;
  assert.ok(s);
  assert.deepEqual([s.package, s.version, s.licence], ["reporters-db", "3.2.66", "BSD-2-Clause"]);
  assert.equal(s.url, "https://pypi.org/project/reporters-db/3.2.66/");
  assert.equal(s.project, "https://github.com/freelawproject/reporters-db");
  const entries = Object.values(raw).flat();
  assert.deepEqual(s.counts, {
    reporters: Object.keys(raw).length,
    entries: entries.length,
    editions: entries.reduce((n, d) => n + Object.keys(d.editions).length, 0),
    variations: entries.reduce((n, d) => n + Object.keys(d.variations).length, 0),
  });
  assert.equal(s.counts.reporters, 1236);
  assert.equal(s.counts.variations, 2369);
  assert.ok(isDeepFrozen(sources));
});

test("each file the data was built from is named with the SHA-256 of the vendored file", () => {
  const [s] = dataSources();
  assert.ok(s);
  assert.deepEqual(s.files.map((f) => f.name).sort(), [licenceFile, reportersFile].sort());
  for (const f of s.files) assert.equal(f.sha256, sha(join(releaseDir, f.name)), f.name);
});

test("the licence's copyright notice, conditions and disclaimer are carried whole", () => {
  const [s] = dataSources();
  assert.ok(s);
  assert.equal(s.licenceText, readFileSync(join(releaseDir, licenceFile), "utf8"));
  assert.equal(s.copyright, "Copyright (c) 2014, Free Law Project");
  assert.match(s.licenceText, /Redistributions of source code must retain/);
  assert.match(s.licenceText, /THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"/);
});

test("the committed data is byte-identical to a fresh generation from the pinned files", () => {
  assert.equal(isFresh(), true);
  const dir = mkdtempSync(join(tmpdir(), "court-citations-"));
  try {
    const file = join(dir, "data.ts");
    const g = generate();
    assert.ok(g.ok);
    writeFileSync(file, `${g.text} `);
    assert.equal(isFresh(vendor, file), false, "a changed file is not fresh");
    assert.equal(isFresh(vendor, join(dir, "none.ts")), false, "an absent file is not fresh");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a vendored file that is not the pinned release's, or is missing, is refused", () => {
  const dir = mkdtempSync(join(tmpdir(), "court-citations-"));
  try {
    cpSync(vendor, dir, { recursive: true });
    writeFileSync(join(dir, "reporters-db-3.2.66", reportersFile), "{}");
    assert.deepEqual(generate(dir), {
      ok: false,
      refusal: "file_not_pinned",
      file: `reporters-db-3.2.66/${reportersFile}`,
    });
    rmSync(join(dir, "reporters-db-3.2.66", licenceFile));
    assert.deepEqual(generate(dir), { ok: false, refusal: "file_absent", file: `reporters-db-3.2.66/${licenceFile}` });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the pins name the vendored files' own digests and the wheel they came from", () => {
  const pins = JSON.parse(readFileSync(join(vendor, "pins.json"), "utf8")) as {
    packages: { dir: string; files: Record<string, string>; wheel: { url: string; sha256: string } }[];
  };
  for (const p of pins.packages) {
    for (const [name, digest] of Object.entries(p.files)) assert.equal(sha(join(vendor, p.dir, name)), digest, name);
    assert.match(p.wheel.url, /^https:\/\/files\.pythonhosted\.org\/.+\.whl$/);
    assert.match(p.wheel.sha256, /^[0-9a-f]{64}$/);
  }
});
