// The policy type: recognized by a header naming a view's series with its number; its header block, outline sections,
// definitions, applicability, responsibilities and timeframes; what moved between two readings; and the measurement on
// captured policies against a member's reading of each. Ported from the old module's tests; each was shown passing on
// the old code.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { View } from "@civicsmith/found-jurisdictions";
import {
  type ContentType,
  contentRegistry,
  contentTypes,
  flattenText,
  type Locate,
  makeLocator,
  type PolicyHeader,
  type Reading,
  registerContentTypes,
  type Section,
} from "../contract.ts";
import { ANSWERS, EMPTY, FRESH, FRESH_ANSWERS, HELD, PE, PE_POLICY, POLICIES, SECTION_ANSWERS } from "./fixtures.ts";
import { NOW } from "./support.ts";

const policy = contentTypes.find((t) => t.key === "policy") as ContentType;
const reg = contentRegistry();
registerContentTypes(reg);
const parse = (text: string, v: View = PE, locate: Locate = () => null): Reading =>
  policy.parse?.({ text, view: v, pages: [], at: null, locate, alsoSatisfies: () => [], supplied: null }) ?? {
    entities: [],
  };
const header = (r: Reading): PolicyHeader => r.header as PolicyHeader;
type Span = { start: number; end: number };
const at = (text: string, s: Span): string => text.slice(s.start, s.end).replace(/\s+/g, " ").trim();
const without = (text: string, line: string): string =>
  text
    .split("\n")
    .filter((l) => !l.startsWith(line))
    .join("\n");
const list = <T>(r: Reading, k: string): T[] => r[k] as T[];
const same = (a: unknown, b: unknown): boolean =>
  String(a ?? "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[:.]+$/, "") ===
  String(b ?? "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[:.]+$/, "");

/** A header reading against a member's: each field the member reads, right or wrong, and each the reader read that
 *  the member does not. */
function score(h: PolicyHeader | null, answer: Record<string, string>) {
  const fields: Record<string, { ok: boolean }> = {};
  const hh = (h ?? {}) as Record<string, { text: string; date?: string | null; series?: string } | undefined>;
  for (const [f, want] of Object.entries(answer)) {
    const got = hh[f];
    const ok = !got
      ? false
      : f === "type"
        ? got.series === want
        : f === "effective" || f === "review_due"
          ? (got.date || got.text) === want
          : same(got.text, want);
    fields[f] = { ok };
  }
  for (const f of [
    "number",
    "title",
    "effective",
    "supersedes",
    "reference",
    "coordinator",
    "review_due",
    "revision_cycle",
  ])
    if (hh[f] && !(f in answer)) fields[f] = { ok: false };
  return { ok: Object.values(fields).every((x) => x.ok), fields };
}
const head = (s: unknown): string =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
function scoreSections(sections: Section[], answer: { number: string; heading?: string }[]): boolean {
  const top = sections.filter((s) => s.path.length === 1);
  return (
    top.length === answer.length &&
    answer.every(
      (a, i) => top[i]?.number === a.number && (!a.heading || head(top[i]?.heading).startsWith(head(a.heading))),
    )
  );
}

test("policy follows regulation, is certain only on a header naming a series with its number, and is watched by substance", () => {
  const order = contentTypes.map((t) => t.key);
  assert.equal(order.indexOf("policy"), order.indexOf("regulation") + 1);
  assert.equal(policy.watching, "substance");
  assert.deepEqual(
    [policy.detect({ text: PE_POLICY, view: PE }).match, policy.detect({ text: PE_POLICY, view: PE }).confidence],
    [true, "certain"],
  );
  const noNumber = without(PE_POLICY, "Order No.");
  assert.deepEqual(
    [policy.detect({ text: noNumber, view: PE }).confidence, policy.detect({ text: noNumber, view: PE }).why],
    ["none", "no_series_number"],
  );
  assert.notEqual(
    policy.detect({ text: PE_POLICY.replace("Order No. 07/24", "Order No. 7-24"), view: PE }).confidence,
    "certain",
  );
  assert.equal(
    policy.detect({
      text: "The Harbour Office explained that Harbour Standing Order 07/24 governs mooring, and the committee noted it.",
      view: PE,
    }).match,
    false,
  );
  const pe = PE as unknown as { vocabulary: object; standard_sources: { kind: string }[] };
  for (const v of [
    EMPTY,
    { ...pe, vocabulary: { ...pe.vocabulary, policy_headers: [] } },
    { ...pe, standard_sources: [] },
  ]) {
    const r = policy.detect({ text: PE_POLICY, view: v as unknown as View });
    assert.deepEqual([r.confidence, r.why], ["none", "no_policy_vocabulary"]);
  }
  // a standard's designation opening a line is never the series a header names
  const standard = PE_POLICY.replace("HARBOUR STANDING ORDER\nOrder No. 07/24", "MHSI Standard 101\nOrder No. 07/24");
  assert.equal(policy.detect({ text: standard, view: PE }).confidence, "none");
  const asPolicy = {
    ...pe,
    standard_sources: pe.standard_sources.map((x) => (x.kind === "standard" ? { ...x, kind: "policy" } : x)),
  } as unknown as View;
  assert.equal(policy.detect({ text: standard, view: asPolicy }).confidence, "certain");
  assert.equal(reg.classify({ text: PE_POLICY, view: PE }).type.key, "policy");
});

test("the header block reads each field by the view's labels, as written, with its extent; the type with its series, the number with its normal", () => {
  const h = header(parse(PE_POLICY));
  assert.deepEqual(
    [h.type?.key, h.type?.series, h.number?.text, h.number?.normal],
    ["harbour-master.hso", "hso", "07/24", "HSO-7/24"],
  );
  const want: Record<string, string> = {
    title: "Mooring in the Inner Basin",
    supersedes: "HSO 4/19",
    reference: "Harbour Act s. 12",
    coordinator: "Deputy Harbour Master",
    revision_cycle: "1 year",
  };
  for (const [f, t] of Object.entries(want)) {
    const v = (h as unknown as Record<string, Span & { text: string }>)[f] as Span & { text: string };
    assert.equal(v.text, t, f);
    assert.equal(at(PE_POLICY, v), t, f);
  }
  assert.deepEqual([h.effective?.text, h.effective?.date], ["3 March 2025", "2025-03-03"]);
  assert.deepEqual(
    [h.review_due?.text, h.review_due?.date, h.review_due?.why],
    ["XX March 26", null, "placeholder_date"],
  );
  assert.deepEqual(h.missing, []);
  const p2 = header(parse(without(PE_POLICY, "Authority:")));
  assert.equal(p2.reference, undefined);
  assert.ok(p2.missing.includes("reference"));
  assert.equal(p2.missingWhy.reference, "no_label");
  const held = parse(PE_POLICY, HELD);
  assert.ok(!held.header || header(held).title === undefined);
  const dated = (d: string) => header(parse(PE_POLICY.replace("3 March 2025", d))).effective;
  assert.equal(dated("14 AUG 24")?.date, "2024-08-14");
  assert.equal(dated("18 Sep 81")?.date, "1981-09-18");
  assert.equal(dated("March 9, 2020")?.date, "2020-03-09");
  assert.equal(dated("10/13/2017")?.date, "2017-10-13");
  assert.equal(dated("31 Feb 2020"), undefined);
  const flat = flattenText(PE_POLICY);
  const locate = makeLocator(flat.segments);
  const located = header(parse(flat.text, PE, locate));
  assert.deepEqual(located.title?.source, locate(located.title?.start ?? -1));
  assert.equal(header(parse(PE_POLICY)).title?.source, null);
});

test("sections are the outline's headings in document order with paths and extents, or none and why", () => {
  const p = parse(PE_POLICY);
  const s = list<Section>(p, "sections");
  assert.deepEqual(
    s.map((x) => x.number),
    ["I", "II", "III", "III.A", "III.B", "IV", "V", "V.A"],
  );
  assert.deepEqual(s.find((x) => x.number === "III.B")?.path, ["III", "B"]);
  for (const x of s) {
    assert.ok(x.end > x.start);
    assert.ok(
      PE_POLICY.slice(x.start)
        .split("\n")[0]
        ?.startsWith(`${x.number.split(".").pop()}.`),
    );
  }
  assert.equal(s.find((x) => x.number === "III")?.end, s.find((x) => x.number === "IV")?.start);
  assert.equal(p.sectionsWhy, null);
  assert.equal((p.counts as Record<string, number>).sections, s.length);
  assert.ok(
    !list<Section>(
      parse(PE_POLICY.replace("I. PURPOSE\n", "I. PURPOSE\n3. vessels were counted in 2024.\n")),
      "sections",
    ).some((x) => x.number === "I.3"),
  );
  const flat = parse(`${PE_POLICY.split("Page 1 of 2")[0]}Page 1 of 2\nThis order has no parts.`);
  assert.deepEqual([flat.sections, flat.sectionsWhy], [[], "no_outline"]);
});

test("definitions are the entries of a section headed as definitions and the definitional voice, a term given twice twice", () => {
  type D = { term: string; section: string[] | null; start: number; end: number; why?: string };
  const p = parse(PE_POLICY);
  assert.deepEqual(
    list<D>(p, "definitions").map((d) => [d.term, d.section?.join(".")]),
    [
      ["Inner Basin", "III.A"],
      ["Master", "III.B"],
    ],
  );
  const v = parse(
    PE_POLICY.replace("V. RECORDS", '"Berth" means a place to moor.\n"Berth" means also a dock.\nV. RECORDS'),
  );
  assert.equal(list<D>(v, "definitions").filter((d) => d.term === "Berth").length, 2);
  const early = parse(PE_POLICY.replace("Page 1 of 2\n", 'Page 1 of 2\n"Basin" means the harbour\'s water.\n'));
  const u = list<D>(early, "definitions").find((d) => d.term === "Basin");
  assert.deepEqual([u?.section, u?.why], [null, "before_first_heading"]);
  assert.equal((early.counts as Record<string, number>).definitionsUnplaced, 1);
});

test("applicability is a section headed so and the applying voice, each an extent, never resolved to an office or a person", () => {
  type A = Span & { section: string[]; source: unknown };
  const a = list<A>(parse(PE_POLICY), "applicability");
  assert.equal(a.length, 1);
  assert.deepEqual(a[0]?.section, ["II"]);
  assert.match(at(PE_POLICY, a[0] as A), /^II\. APPLICABILITY This order applies to all vessels over 12 metres/);
  assert.deepEqual(Object.keys(a[0] as A).sort(), ["end", "section", "source", "start"]);
  const t = PE_POLICY.replace("This order sets out", "This order applies to pilots and tug crews. It sets out");
  const s = list<A>(parse(t), "applicability").find((x) => x.section.join() === "I");
  assert.equal(at(t, s as A), "This order applies to pilots and tug crews.");
});

test("responsibilities are each row of a party-and-action table in order; a table whose columns cannot be told apart is unread", () => {
  type Row = { party: string; step: string; action: string; section: string[] };
  const p = parse(PE_POLICY);
  assert.deepEqual(
    list<Row>(p, "responsibilities").map((r) => [r.party, r.step, r.action]),
    [
      ["Master", "1", "Request a berth no later than 24 hours before arrival."],
      ["Master", "2", "Report any damage within three (3) business days."],
      ["Harbour Office", "1", "Confirm the berth."],
      ["Harbour Office", "2", "Inspect moorings annually."],
    ],
  );
  for (const r of list<Row>(p, "responsibilities")) assert.deepEqual(r.section, ["IV"]);
  assert.deepEqual(p.responsibilitiesUnread, []);
  const above = parse(
    PE_POLICY.replace(
      "Harbour Office 1. Confirm the berth.",
      "Harbour Office and\nDeputy Master\n1. Confirm the berth.",
    ),
  );
  assert.equal(list<Row>(above, "responsibilities")[2]?.party, "Harbour Office and Deputy Master");
  const blurred = parse(
    PE_POLICY.replace("within three (3) business days.", "within three (3) business days and").replace(
      "Harbour Office 1. Confirm the berth.",
      "Harbour Office\n1. Confirm the berth.",
    ),
  );
  assert.equal(list<Row>(blurred, "responsibilities").length, 0);
  assert.deepEqual(
    list<{ why: string }>(blurred, "responsibilitiesUnread").map((x) => x.why),
    ["no_party_numbering"],
  );
  assert.equal((blurred.counts as Record<string, number>).responsibilitiesUnread, 1);
});

test("timeframes are each period or limit, amount and units only where stated plainly, never a deadline", () => {
  type T = Span & { text: string; amount?: number; units?: string; section: string[] };
  const p = parse(PE_POLICY);
  assert.deepEqual(
    list<T>(p, "timeframes").map((t) => [t.text, t.amount, t.units, t.section.join(".")]),
    [
      ["no later than 24 hours", 24, "hours", "IV"],
      ["within three (3) business days", 3, "business_days", "IV"],
      ["annually", undefined, undefined, "IV"],
      ["two years", 2, "years", "V.A"],
    ],
  );
  for (const t of list<T>(p, "timeframes")) {
    assert.ok(!("deadline" in t) && !("due" in t));
    assert.equal(at(PE_POLICY, t), t.text);
  }
});

test("the readings are never force: no provision is labeled required, recommended, allowed or discretionary", () => {
  const p = parse(
    PE_POLICY.replace("Confirm the berth.", "Confirm the berth, which it shall do and may refuse at its discretion."),
  );
  const keys = new Set<string>();
  const walk = (x: unknown): void => {
    if (x && typeof x === "object")
      for (const [k, v] of Object.entries(x)) {
        keys.add(k);
        walk(v);
      }
  };
  walk(p);
  for (const k of [
    "force",
    "required",
    "recommended",
    "allowed",
    "discretionary",
    "discretion",
    "holder",
    "duty",
    "defines",
    "relation",
  ])
    assert.ok(!keys.has(k), k);
});

test("a header field or a section that moved, or one read on one side only, is named as changed; nothing read is nothing claimed", () => {
  const assess = (a: Reading, b: Reading) => policy.assess?.(a, b, { view: PE, now: NOW });
  const a = parse(PE_POLICY);
  const same0 = assess(a, parse(PE_POLICY));
  assert.deepEqual([same0?.events, same0?.meaningful], [[], false]);
  const b = parse(
    PE_POLICY.replace("In force from: 3 March 2025", "In force from: 4 March 2025")
      .replace("Request a berth no later than 24 hours", "Request a berth no later than 48 hours")
      .replace("V. RECORDS\nA. The Harbour Office keeps each request for two years.", ""),
  );
  const r = assess(a, b);
  assert.ok(r?.events.length && r.events.every((e) => e.type === "instrument_changed"));
  const by = (k: string) => (r?.events ?? []).filter((e) => e.key === k);
  assert.deepEqual([by("header.effective")[0]?.was, by("header.effective")[0]?.now], ["2025-03-03", "2025-03-04"]);
  const iv = by("section").find((e) => (e.section as string[]).join() === "IV");
  for (const m of ["text", "responsibilities", "timeframes"]) assert.ok((iv?.moved as string[]).includes(m));
  assert.ok(by("section").some((e) => (e.section as string[]).join() === "V" && e.now === null));
  assert.equal(r?.meaningful, true);
  const none = parse("a letter about nothing", PE);
  const r2 = assess(none, none);
  assert.deepEqual(
    [r2?.meaningful, r2?.events, r2?.headerWhy, r2?.sectionsWhy, r2?.why],
    [null, [], "header_neither", "sections_neither", "policy_unread"],
  );
});

// The measurements: the 50 captured policies and the 24 fresh ones out of sample, against a member's reading of each.
test("on the 50 captured policies under the held first profile, the header block is read wholly right for 46, each field as recorded", () => {
  assert.equal(POLICIES.documents.length, 50);
  const families: Record<string, number> = {};
  for (const d of POLICIES.documents) families[d.family] = (families[d.family] ?? 0) + 1;
  assert.deepEqual(families, { so: 10, ai: 6, dgo: 34 });
  let whole = 0;
  const per: Record<string, [number, number]> = {};
  for (const d of POLICIES.documents) {
    const s = score(header(parse(d.text.document, HELD)), ANSWERS[d.id]);
    if (s.ok) whole++;
    for (const [f, x] of Object.entries(s.fields)) {
      per[f] ??= [0, 0];
      (per[f] as [number, number])[1]++;
      if (x.ok) (per[f] as [number, number])[0]++;
    }
  }
  assert.equal(whole, 46);
  assert.deepEqual(per, {
    type: [48, 50],
    number: [49, 50],
    title: [49, 50],
    effective: [47, 49],
    supersedes: [6, 6],
    reference: [18, 18],
    coordinator: [16, 17],
    review_due: [8, 9],
    revision_cycle: [8, 9],
  });
  let right = 0;
  for (const d of POLICIES.documents)
    if (scoreSections(list<Section>(parse(d.text.document, HELD), "sections"), SECTION_ANSWERS[d.id])) right++;
  assert.equal(right, 45);
});

test("out of sample, 24 fresh policies of the same series are each recognized and their headers read wholly right", () => {
  const shas = new Set(POLICIES.documents.map((d: { sha256: string }) => d.sha256));
  let whole = 0;
  for (const d of FRESH.documents) {
    assert.ok(!shas.has(d.sha256));
    assert.equal(policy.detect({ text: d.text.document, view: HELD }).confidence, "certain", d.id);
    assert.equal(reg.classify({ text: flattenText(d.text).text, view: HELD }).type.key, "policy", d.id);
    if (score(header(parse(d.text.document, HELD)), FRESH_ANSWERS[d.id]).ok) whole++;
  }
  assert.equal(FRESH.documents.length, 24);
  assert.equal(whole, 24);
});

test("the fields read right too rarely to rely on are marked below target, under any profile, and the others are not", () => {
  const d37 = FRESH.documents.find((d: { id: string }) => d.id === "37");
  for (const [text, v] of [
    [PE_POLICY, PE],
    [d37.text.document, HELD],
  ] as const) {
    const h = header(parse(text, v)) as unknown as Record<string, { measured?: string } | undefined>;
    for (const f of ["coordinator", "review_due", "revision_cycle"]) assert.equal(h[f]?.measured, "below_target", f);
    for (const f of ["type", "number", "title", "effective"]) assert.equal(h[f]?.measured, undefined, f);
  }
});

const fresh = (id: string) => {
  const d = FRESH.documents.find((x: { id: string }) => x.id === id);
  return { d, h: header(parse(d.text.document, HELD)) };
};

test("a revision memorandum's running header does not anchor the header; a placeholder date is kept; a field stops before the order's name", () => {
  const { d, h } = fresh("96");
  for (const [f, x] of Object.entries(score(h, FRESH_ANSWERS["96"]).fields)) assert.ok(x.ok, f);
  const running = d.text.document.indexOf("DEPARTMENTAL GENERAL ORDER D-4 Effective Date:");
  assert.ok(running > 0 && (h.type?.start ?? 0) > running);
  const b = fresh("23").h;
  assert.deepEqual(
    [b.review_due?.text, b.review_due?.date, b.review_due?.why, b.missing.includes("review_due")],
    ["DD MMM YY", null, "placeholder_date", false],
  );
  const k = fresh("419");
  assert.equal(k.h.coordinator?.text, "Patrol Rifle Program Instructor Staff");
  assert.equal(
    k.d.text.document.slice(k.h.coordinator?.start, k.h.coordinator?.end),
    "Patrol Rifle Program Instructor Staff",
  );
  const t = fresh("200");
  assert.ok(same(t.h.title?.text, "Property Clearance and Disposal"));
  assert.ok(t.h.start < t.d.text.document.indexOf("TABLE OF CONTENT"));
});

test("policy takes its series and labels from the view, and with none from every held profile but a test one", () => {
  const k03 = POLICIES.documents.find((d: { id: string }) => d.id === "415");
  assert.equal(reg.classify({ text: k03.text.document }).type.key, "policy");
  assert.equal(policy.detect({ text: k03.text.document, view: HELD }).confidence, "certain");
  assert.equal(policy.detect({ text: k03.text.document, view: PE }).confidence, "none");
});
