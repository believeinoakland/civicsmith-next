// What the detectors cost on the text of a large document. The detectors are run over a whole text before anything
// is known of it, so they must hold one line at a time: a 1,300-page budget volume (about 20 MB of text) in a Worker's
// memory. Cost is measured in collections, never time: a child runs with a 2 MB semi-space and `--trace-gc`, so the
// collections between BEGIN and END count the bytes a detector allocated in units of 2 MB, whatever the machine's load.
// Measured on the old detectors: about 21 B allocated a byte of text; the bound is 32.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { type CivicText, detectOrgChart, detectStaffRoster, type RosterDetection } from "../contract.ts";
import { allDocs, budgetDocumentText, budgetVolumeText, docOf, FIRST, prefaced } from "./roster-views.ts";
import { fixture } from "./support.ts";

const CHILD = fileURLToPath(new URL("./roster-cost-child.ts", import.meta.url));
const BYTES_PER_COLLECTION = 2 * 1024 * 1024;
const BOUND_BYTES_PER_BYTE = 32;

function child(args: string[], bytes: number) {
  const r = spawnSync(
    process.execPath,
    ["--no-warnings", ...args, CHILD, String(bytes), args.includes("--trace-gc") ? "marked" : ""],
    { encoding: "utf8", timeout: 240000, maxBuffer: 64 * 1024 * 1024 },
  );
  assert.equal(r.status, 0, String(r.stderr).split("\n").slice(0, 6).join(" | "));
  return r.stdout.split("\n");
}

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("both detectors read the text of a 20 MB, 160,000-line document with no roster in it under an 80 MB heap, five runs of five", () => {
  for (let run = 1; run <= 5; run++) {
    const lines = child(["--max-old-space-size=80"], 160000 * 127);
    const out = JSON.parse(lines.filter((l) => l.startsWith("{")).pop() ?? "{}");
    assert.ok(out.chars > 19e6, `run ${run}: the text is the size of a budget volume`);
    assert.deepEqual(out.answers, { staff_roster: false, org_chart: false }, `run ${run}: a budget volume is neither`);
  }
});

for (const [bytes, label] of [
  [1024 * 1024, "1 MiB"],
  [24 * 1024 * 1024, "24 MiB"],
] as const) {
  test(`both detectors read a budget volume's ${label} text within ${BOUND_BYTES_PER_BYTE} B allocated a byte, and answer no`, () => {
    const lines = child(["--max-semi-space-size=2", "--min-semi-space-size=2", "--trace-gc"], bytes);
    const collections: Record<string, number> = {};
    let key: string | null = null;
    for (const line of lines) {
      const begin = /^BEGIN (\w+)/.exec(line);
      if (begin?.[1]) {
        key = begin[1];
        collections[key] = 0;
      } else if (/^END /.test(line)) key = null;
      else if (key && /Scavenge|Mark-Compact|Mark-sweep/.test(line)) collections[key] = (collections[key] ?? 0) + 1;
    }
    const out = JSON.parse(lines.filter((l) => l.startsWith("{")).pop() ?? "{}");
    for (const k of ["staff_roster", "org_chart"]) {
      const allocated = (collections[k] ?? 0) * BYTES_PER_COLLECTION;
      assert.ok(allocated <= bytes * BOUND_BYTES_PER_BYTE, `${k}: ${collections[k]} collections over ${label}`);
      assert.equal(out.answers[k], false, k);
    }
  });
}

// The old detectors' verdicts, pinned before their cost work, as codes: a refusal's words name which rule refused.
const CODE_OF: readonly [RegExp, string][] = [
  [/no text was read/, "no_text"],
  [/below the floor/, "below_floor"],
  [/staff directory's shape/, "directory_shape"],
  [/contact point/, "contact_list"],
  [/dated events/, "dated_rows"],
  [/chart's boxes/, "chart_boxes"],
  [/median line/, "lines_long"],
  [/names itself, with the view's words/, "named_other_kind"],
  [/\d+%\), below \d+%/, "below_share"],
];
function pinned(d: { match: boolean; confidence: string; why?: string }): string {
  if (d.match) return d.confidence;
  const hit = CODE_OF.find(([re]) => re.test(d.why ?? ""));
  assert.ok(hit, d.why);
  return hit[1];
}
const verdict = (d: RosterDetection): string => (d.match ? d.confidence : d.code);

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("the detectors' verdicts are the old ones: every fixture document, a budget document, a budget volume, and a roster and chart behind prefaces", () => {
  const PINNED = fixture("roster/pinned-verdicts.json").cases;
  const cases: Record<string, CivicText> = {};
  for (const [k, d] of Object.entries(allDocs())) cases[`doc ${k}`] = docOf(d);
  cases["budget document"] = { text: budgetDocumentText() };
  cases["budget volume 1 MiB"] = { text: budgetVolumeText(1048576) };
  for (const n of [30, 400, 6000])
    cases[`roster_committee behind ${n} preface lines`] = { text: prefaced("roster_committee", n) };
  for (const n of [30, 400, 6000]) cases[`chart_opw behind ${n} preface lines`] = { text: prefaced("chart_opw", n) };
  assert.deepEqual(Object.keys(cases).sort(), Object.keys(PINNED).sort());
  for (const [name, c] of Object.entries(cases)) {
    assert.equal(verdict(detectStaffRoster(c, FIRST)), pinned(PINNED[name].staff_roster.detect), `${name}: roster`);
    assert.equal(verdict(detectOrgChart(c, FIRST)), pinned(PINNED[name].org_chart.detect), `${name}: chart`);
  }
});
