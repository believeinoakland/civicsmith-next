import assert from "node:assert/strict";
import { test } from "node:test";
import { FOIA_QUOTES, FOIA_SOURCE } from "./fixtures/foia-text.ts";
import { get, validate } from "./support.ts";

const FIRST: any = "oakland-alameda";
// The official text was read once; the shipped profile shows it not yet read again.
const M: any = "NOT_YET_REREAD";
const foia: any = () =>
  get(FIRST).records_laws.find((l: any) => l.level === "federal" && l.citation === "5 U.S.C. § 552");
const hasError: any = (r: any, code: any, path: any) =>
  r.errors.some((e: any) => e.code === code && (path == null || e.path === path));

const subsections: any = (c: any) => {
  const [head, ...tails] = c.slice("5 U.S.C. § 552".length).split(", ");
  return [head, ...tails.map((t: any) => head.replace(/\([^()]*\)$/, "") + t)];
};

test("The federal Freedom of Information Act is in the first profile, with its stages and requesters read on the official text", () => {
  const f: any = foia();
  assert.ok(f, "5 U.S.C. § 552 is a records_laws entry at level federal");
  assert.equal(f.name, "Freedom of Information Act");
  assert.equal(f.basis, M, "the shipped law shows its official text not yet re-read");
  assert.deepEqual(
    f.stages.map((s: any) => s.stage),
    [
      "request",
      "fee_waiver_request",
      "extension_notice",
      "production",
      "denial",
      "appeal",
      "appeal_decision",
      "court_filing",
    ],
  );
  assert.deepEqual([f.requesters.status, f.requesters.basis], ["researched", M]);
  assert.ok(
    FOIA_SOURCE.url.startsWith("https://www.govinfo.gov/") || FOIA_SOURCE.url.startsWith("https://uscode.house.gov/"),
    "the official text",
  );
  assert.match(FOIA_SOURCE.sha256, /^[0-9a-f]{64}$/);

  for (const c of [...f.stages.map((s: any) => s.citation), f.requesters.citation] as any[]) {
    assert.ok(c.startsWith("5 U.S.C. § 552("), c);
    for (const sub of subsections(c)) assert.ok(FOIA_QUOTES[sub], `${c}: ${sub} is read in the source`);
  }
  assert.equal(
    f.stages.find((s: any) => s.stage === "appeal").citation,
    "5 U.S.C. § 552(a)(6)(A)(i)",
    "the right to appeal is stated in clause (i)'s notice of an adverse determination",
  );
});

test("The first profile with the federal law validates, and a law it does not list is still refused", () => {
  assert.equal(validate(get(FIRST)).ok, true);
  const named = (law: any) => {
    const p = get(FIRST);
    p.action_kinds[0].laws = [law];
    return validate(p);
  };
  assert.equal(named("Freedom of Information Act").ok, true, "a kind may name the federal law");
  const bad: any = named("Freedom of Information Act (unlisted)");
  assert.ok(hasError(bad, "law_unknown", "action_kinds[0].laws[0]"), "control: an unlisted law is refused");
  assert.ok([foia().basis, foia().requesters.basis].every((b: any) => b !== "UNMEASURED"));
});
