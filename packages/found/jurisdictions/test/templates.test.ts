import assert from "node:assert/strict";
import { test } from "node:test";
import * as contract from "../contract.ts";
import { combine, get, validate } from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const label = (template: unknown): boolean => contract.needsLawyerReview(template as contract.JsonValue);
const templatesOf = (p: any): { kind: any; t: any }[] =>
  p.action_kinds.flatMap((kind: any) =>
    (kind.templates ?? (kind.template ? [kind.template] : [])).map((t: any) => ({ kind, t })),
  );

const review = (over: object = {}) => ({
  reviewer: "Dee Example",
  kind: "lawyer",
  version: 2,
  scope: "the whole text",
  outcome: "no_concerns",
  at: "2026-08-20",
  ...over,
});
const template = (reviews: unknown, over: object = {}) => ({ id: "TPL-x", version: 2, reviews, ...over });

// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
test("The label comes off a template only by a lawyer's review of the version it now has that found no concerns", () => {
  assert.equal(label(template([])), true);
  assert.equal(label(template([review()])), false);
  assert.equal(label(template([review({ kind: "member" }), review()])), false);
  for (const over of [
    { kind: "member" },
    { kind: "professional" },
    { version: 1 },
    { version: undefined },
    { outcome: "concerns" },
    { outcome: "changes_requested" },
  ])
    assert.equal(label(template([review(over)])), true, JSON.stringify(over));
  assert.equal(label(template([review()], { version: 3 })), true, "a new version carries it again");
  assert.equal(label(template([], { approved_by: "Cy Example", approved_at: "2026-09-01" })), true, "an approval");
});

test("What is no template carries the label, and asking never throws", () => {
  for (const bad of [null, undefined, "bare text", 3, [], {}, { version: 2 }, template("ok"), template([null, "ok"])])
    assert.equal(label(bad), true, JSON.stringify(bad));
});

// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
test("The label reads the same of a view as of the profile, for a reviewed template and one nobody reviewed", () => {
  const labels = (p: any) => Object.fromEntries(templatesOf(p).map(({ t }) => [t.id, label(t)]));
  const held = labels(get(TEST));
  assert.equal(held["TPL-test-records-request"], false);
  assert.equal(held["TPL-test-bylaw-complaint"], true);
  assert.deepEqual(labels(combine([TEST]).view), held);
});

// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
test("A template's source names where and when it was read, and a ruling is no reading", () => {
  const of = (source: unknown) => {
    const p: any = get(FIRST);
    p.action_kinds[0].templates[0].sources = [source];
    return validate(p).errors ?? [];
  };
  const at = "action_kinds[0].templates[0].sources[0]";
  assert.deepEqual(of({ citation: "C", basis: "2026-12-01 https://a.example/" }), []);
  assert.deepEqual(of({ citation: "C", basis: "NOT_YET_REREAD" }), []);
  assert.deepEqual(of({ citation: "C" }), [{ path: `${at}.basis`, code: "basis_missing" }]);
  for (const basis of ["entry mnvwe4", "UNMEASURED", "TEST", "C"])
    assert.deepEqual(of({ citation: "C", basis }), [{ path: `${at}.basis`, code: "basis_invalid" }], basis);
  assert.deepEqual(of({ citation: "C", basis: "2026-12-01 a", url: "b" }), [
    { path: `${at}.url`, code: "unknown_section" },
  ]);
});

// The blanks `slice/filings` fills or asks a member for. A template with any other could never be sent.
const BLANKS = [
  "addressee_role",
  "addressee_body",
  "addressee_described",
  "act",
  "act_day",
  "norms",
  "findings",
  "laws",
  "dates",
  "venue",
  "venue_how",
  "team",
  "today",
  "records",
  "period",
  "form",
  "cost_limit",
  "reference",
  "account",
  "remedy",
  "interest",
  "contact",
];

// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
test("Every starter template of the first profile is Civicsmith's, claims no review or approval, and dates its sources", () => {
  const all = templatesOf(get(FIRST));
  assert.ok(all.length > 0);
  for (const { t } of all) {
    assert.equal(t.authored_by, "Civicsmith", t.id);
    assert.deepEqual([t.contributors, t.reviews, "approved_by" in t, "approved_at" in t], [[], [], false, false], t.id);
    assert.equal(label(t), true, t.id);
    for (const s of t.sources) assert.match(s.basis, /^\d{4}-\d{2}-\d{2} https:\/\//, `${t.id}: ${s.citation}`);
  }
});

// canon:s8rx2c — Filing template
test("Every template's blanks are ones a text can fill, and nothing else is left standing in its words", () => {
  for (const id of [FIRST, TEST])
    for (const { t } of templatesOf(get(id))) {
      for (const [, name] of t.text.matchAll(/\{\{(.*?)\}\}/g)) assert.ok(BLANKS.includes(name), `${t.id}: ${name}`);
      assert.doesNotMatch(t.text.replace(/\{\{[a-z_]+\}\}/g, ""), /[{}[\]]|undefined/, t.id);
    }
});

// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
test("The first profile holds a starter template for each kind but support for litigation, by purpose", () => {
  assert.deepEqual(
    Object.fromEntries(
      (get(FIRST) as any).action_kinds.map((k: any) => [k.kind, (k.templates ?? []).map((t: any) => t.purpose)]),
    ),
    {
      records_request: ["initial", "immediate_disclosure", "follow_up", "reconsideration"],
      grand_jury: ["initial"],
      controller_referral: ["initial"],
      public_comment: ["initial"],
      media: ["initial"],
      litigation_support: [],
      request_for_comment: ["initial"],
      other: ["account", "chance_to_fix"],
      thanks: ["initial"],
      records_petition: ["initial"],
      brown_act_demand: ["initial"],
      party_participation: ["initial"],
      assessment_challenge: ["initial"],
      taxpayer_action: ["initial"],
      consent_decree_motion: ["initial"],
      constitutional_claim: ["initial"],
    },
  );
});

// canon:20c81h — Certification of an output by a licensed professional, and court-petition templates, are not yet offered
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
test("Where the venue is a court or only counsel files, the first profile holds a briefing and nothing to file", () => {
  const counsel = templatesOf(get(FIRST)).filter(({ kind }) => kind.tier === 3 || kind.venue?.how === "court");
  assert.ok(counsel.length > 0);
  for (const { t } of counsel) assert.equal(t.use, "brief", t.id);
});

// The ordinance answers a request in three business days only with these words at its head and a way to reach whoever
// asks, and only for records already distributed to the public.
test("The Immediate Disclosure Request opens with the ordinance's words and says how to reach the team", () => {
  const { t }: any = templatesOf(get(FIRST)).find((x) => x.t.purpose === "immediate_disclosure");
  assert.equal(t.text.split("\n")[0], "Immediate Disclosure Request");
  assert.match(t.text, /\{\{contact\}\}/);
  assert.match(t.text, /already been distributed to the public/);
});

// canon:bgzrrs — When the violating party fixes the act, recognition is offered
test("The first profile holds a kind that thanks", () => {
  const thanks = (combine([FIRST]).view as any).action_kinds.filter((k: any) => k.shape === "recognition");
  assert.deepEqual(
    thanks.map((k: any) => [k.kind, k.tier, k.guide]),
    [["thanks", 1, "none"]],
  );
});

// canon:q23br9 — The venue sets the standard of evidence, and no action is refused for its evidence grade
test("The first profile states what each venue asks of evidence", () => {
  const stated = (get(FIRST) as any).action_kinds.filter((k: any) => k.evidence);
  assert.deepEqual(
    stated.map((k: any) => [k.kind, (k.evidence.contestable ?? []).map((g: any) => g.grade).join("")]),
    [
      ["records_request", ""],
      ["grand_jury", ""],
      ["controller_referral", ""],
      ["records_petition", "CD"],
      ["assessment_challenge", "CD"],
      ["taxpayer_action", "CD"],
      ["consent_decree_motion", "CD"],
      ["constitutional_claim", "CD"],
    ],
  );
  for (const k of stated) assert.match(k.evidence.basis, /^2026-12-23 https:\/\//, k.kind);
});
