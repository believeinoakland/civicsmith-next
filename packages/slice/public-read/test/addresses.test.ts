// The public addresses: each one fixed for good, read back as what it asks for, and nothing else read as one.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type PageTarget, type PublicTarget, publicDataPath, publicPath, readPublicPath } from "../contract.ts";

const of = "CASE-2026-abcdefgh12345678" as Id<"CASE">;
const question = "INQ-2026-0001-harbor-lease" as Id<"INQ">;
const sha256 = "0a".repeat(32) as Sha256Hex;
const CASE = `/public/cases/${of}`;

// An address once served is held by cases, feeds and other teams' copies, so a change here breaks theirs.
const ADDRESSES: readonly (readonly [PublicTarget, string])[] = [
  [{ at: "team" }, "/"],
  [{ at: "keys" }, "/public/keys"],
  [{ at: "logo" }, "/public/logo"],
  [{ at: "cases", after: null }, "/public/cases"],
  [{ at: "cases", after: "a&b= c" }, "/public/cases?after=a%26b%3D%20c"],
  [{ at: "case", case: of, edition: null }, CASE],
  [{ at: "case", case: of, edition: 12 }, `${CASE}/editions/12`],
  [{ at: "complete_edition", case: of, edition: 1 }, `${CASE}/editions/1/complete`],
  [{ at: "seals", case: of, edition: 1, after: null }, `${CASE}/editions/1/seals`],
  [{ at: "seals", case: of, edition: 1, after: "x.2" }, `${CASE}/editions/1/seals?after=x.2`],
  [{ at: "finding", question, after: null }, `/public/findings/${question}`],
  [{ at: "docket", case: of, after: null }, `${CASE}/docket`],
  [{ at: "entry", case: of, entry: 3 }, `${CASE}/docket/3`],
  [{ at: "feed", case: of }, `${CASE}/feed`],
  [{ at: "file", sha256 }, `/public/files/${sha256}`],
  [{ at: "fingerprint", sha256 }, `/public/fingerprints/${sha256}`],
  [{ at: "checker" }, "/public/checker"],
  [{ at: "program" }, "/public/checker/program"],
  [{ at: "specification", format: "civicsmith-case/1" }, "/public/specifications/civicsmith-case/1"],
  [{ at: "specification", format: "civicsmith-weekly-seal/1" }, "/public/specifications/civicsmith-weekly-seal/1"],
];
const FILES = ["keys", "logo", "complete_edition", "file", "program", "specification"];

// canon:15k68j — Work products are reachable at a stable address; critical ones should be hosted on two independent platforms
test("every target has its one address, by which it is read back, as a page drawn and as data", () => {
  for (const [target, path] of ADDRESSES) {
    assert.equal(publicPath(target), path);
    assert.deepEqual(readPublicPath(path), { ok: true, value: { target, form: "drawn" } });
    const data = `${path}${path.includes("?") ? "&" : "?"}as=data`;
    if (FILES.includes(target.at)) assert.equal(readPublicPath(data).ok, false, data);
    else {
      assert.equal(publicDataPath(target as PageTarget), data);
      assert.deepEqual(readPublicPath(data), { ok: true, value: { target, form: "data" } });
    }
  }
});

test("a digest in capitals is the same digest, and what a link picked up on its way is passed over", () => {
  const file = { ok: true, value: { target: { at: "file", sha256 }, form: "drawn" } };
  assert.deepEqual(readPublicPath(`/public/files/${sha256.toUpperCase()}`), file);
  assert.deepEqual(readPublicPath(`/public/files/${sha256}?utm_source=mail&x`), file);
});

// canon:qsmmrd — A constrained endpoint takes only a selector, and is idempotent
test("whatever else is asked for is no address, and never a fault", () => {
  for (const path of [
    "",
    "public",
    "//",
    "/public",
    "/public/",
    "/public/cases/",
    "/public/elsewhere",
    "/public/keys/1",
    "/public/checker/other",
    "/public/checker/program/x",
    "/public/cases/INQ-2026-0001",
    `/public/cases/${of.toLowerCase()}`,
    `${CASE}/`,
    `${CASE}/editions`,
    `${CASE}/editions/0`,
    `${CASE}/editions/01`,
    `${CASE}/editions/1/other`,
    `${CASE}/editions/1/seals/x`,
    `${CASE}/docket/last`,
    `${CASE}/docket/1/x`,
    `${CASE}/feed/1`,
    `/public/findings/${of}`,
    `/public/files/${sha256}0`,
    "/public/files/../keys",
    "/public/specifications/civicsmith-case/2",
    "/public/specifications/__proto__",
    "/public/cases?after=%zz",
    "/public/cases?after=1&after=2",
    "/public/cases?as=json",
    "/public/checker?after=1",
    "/admin",
    null,
    { toString: () => "/" },
  ])
    assert.deepEqual(readPublicPath(path as string), { ok: false, code: "address_unknown" }, String(path));
});
