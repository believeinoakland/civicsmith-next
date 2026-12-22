// The complete edition, the fixed words and the method's words.
import assert from "node:assert/strict";
import { test } from "node:test";
import { GRADING_VERSIONS } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDocument,
  EDITION_SECTIONS,
  fixedWords,
  gradingMethodText,
  writeCompleteEdition,
} from "../contract.ts";
import { caseOf, digest, document, everyForm, instant, KEY, said } from "./support.ts";

const SHA = digest("the signed text");
const words = fixedWords(CASE_FORMAT);
const editionOf = (doc: CaseDocument) => writeCompleteEdition(doc, SHA, [KEY]);
const read = (html: string): string =>
  html
    .replace(/<style>.*?<\/style>/s, "")
    .replace(/<[^>]*>/g, "\n")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
/** What a page holds under one section's heading. */
const section = (html: string, name: string): string =>
  read(new RegExp(`<section id="${name}">.*?</section>`, "s").exec(html)?.[0] ?? "");
/** The words of a fixed sentence before its first place to fill. */
const opening = (key: keyof typeof words): string => words[key].split("{")[0] as string;

// canon:rmmcdb — Complete edition
test("the edition is one page with nothing to run, nothing to fetch and nowhere to go, and the same arguments give the same bytes", () => {
  const html = editionOf(everyForm());
  assert.equal(html, editionOf(everyForm()));
  assert.ok(html.startsWith("<!doctype html>\n<html"));
  assert.ok(!/<(?:script|link|img|iframe|object|embed|a|form|base|svg|video|audio)\b/i.test(html));
  assert.ok(!/\s(?:src|href|on[a-z]+|style)=/i.test(html));
  assert.ok(!/url\(|@import/.test(html));
  assert.ok(html.includes("default-src 'none'"));
});

// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
test("the sections stand in their order under their headings, what changed only from the second edition, and an empty one says so", () => {
  const found = (html: string) =>
    [...html.matchAll(/<section id="([a-z_]+)"><h2>(.*?)<\/h2>/g)].map(([, id, heading]) => [
      id,
      read(heading as string),
    ]);
  const all = EDITION_SECTIONS.map((one) => [one, words[`section.${one}`]]);
  assert.equal(EDITION_SECTIONS[0], "what_changed");
  assert.deepEqual(found(editionOf(everyForm())), all);
  assert.deepEqual(found(editionOf(caseOf())), all.slice(1));

  const bare = editionOf(caseOf({ account: [], chain: [], findings: [], materials: [], ties: [] }));
  for (const name of [
    "account",
    "accepted_work",
    "materials",
    "calculations",
    "timeline",
    "contradictions",
    "people",
    "ties",
    "thinking",
    "comments",
    "related_work",
    "claims",
    "findings",
  ])
    assert.ok(section(bare, name).includes(words["section.empty"]), name);
});

// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
test("nothing the document states is left out of the edition, however long", () => {
  const doc = everyForm();
  const text = read(editionOf(doc));
  // What a reader is told in other words, or by the place a thing has in the page.
  const codes = new Set([
    "is",
    "to",
    "as",
    "kind",
    "level",
    "lane",
    "state",
    "basis",
    "role",
    "then",
    "did",
    "by",
    "from",
    "outcome",
    "recomputed",
    "recreated",
    "scope",
    "part",
    "source",
    "through",
    "version",
    "parent",
    "carried",
    "language",
    "format",
    "slug",
    "key",
    "resultKey",
    "axis",
    "letter",
    "precision",
    "portion",
  ]);
  const missing: string[] = [];
  const walk = (value: unknown, name: string, path: string): void => {
    if (typeof value === "string") {
      if (!codes.has(name) && value !== "" && value !== "unrecorded" && !text.includes(value)) missing.push(path);
    } else if (Array.isArray(value)) for (const [i, one] of value.entries()) walk(one, name, `${path}[${i}]`);
    else if (typeof value === "object" && value !== null)
      for (const [field, one] of Object.entries(value)) walk(one, field, `${path}.${field}`);
  };
  // A result, a recipe and an extent are written as data or in the form a person reads.
  walk({ ...doc, calculations: [], chain: doc.chain.map((one) => ({ ...one, legs: [] })) }, "", "");
  for (const { legs } of doc.chain)
    for (const leg of legs) {
      const { target, facts: _, role: __, ground: ___, ...states } = leg;
      if (leg.target.kind !== "content") walk(target, "", target.kind);
      walk(
        "passages" in states
          ? { ...states, passages: states.passages.map(({ extent, ...rest }) => ({ ...rest, place: extent.ref })) }
          : states,
        "",
        target.kind,
      );
    }
  // The passage's content address and its capture's digest stand for what a leg's target names by them.
  assert.deepEqual(missing, []);
  const long = "word ".repeat(50_000).trim();
  assert.ok(read(editionOf(caseOf({ account: [said(long)] }))).includes(long));
});

// canon:58m2k2 — Every page of the complete edition carries the notice that identifies it
test("the notice names the team, the case, its edition and its signed text, and heads what a printer repeats on each page", () => {
  const html = editionOf(caseOf());
  const notice = read(/<div class="notice">(.*?)<\/div>/.exec(html)?.[1] ?? "");
  for (const part of ["Harbor Watch", caseOf().case, "1", SHA]) assert.ok(notice.includes(part), part);
  assert.match(html, /@media print\{.*\.notice\{display:table-header-group;break-inside:avoid/s);
});

// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
// canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
test("a finding opens with its role and the bar with its reason, and an axis with no bar and a project with none are said in words", () => {
  const findings = section(editionOf(everyForm()), "findings");
  const [role, reason, claim] = [words["role.relied_on"], "It is a small matter", opening("label.claim")].map((one) =>
    findings.indexOf(one),
  );
  assert.ok(
    role !== undefined && reason !== undefined && claim !== undefined && role >= 0 && role < reason && reason < claim,
  );
  assert.ok(findings.includes(words["bar.none_on_axis"].replace("{axis}", words["axis.capture"])));
  assert.ok(section(editionOf(caseOf({ bar: null })), "findings").includes(words["bar.none"]));
  assert.ok(section(editionOf(caseOf()), "strength").includes(words["strength.two_never_one"]));
});

// canon:bxd3z6 — Every ungraded leg is named
// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
test("each leg says how it was read on each axis, and why where it counts for nothing", () => {
  const findings = section(editionOf(everyForm()), "findings");
  for (const why of ["hunch", "set_aside", "beneath_unrated", "no_grade"] as const)
    assert.ok(findings.includes(words[`inert.${why}`]), why);
  assert.ok(findings.includes(words["source.lowered"]));
});

// canon:4vszy2 — The published page shows "The lens this case was produced under"
// canon:5mnk11 — The two sentences on why teams declare bias, verbatim
// canon:wha162 — A case published with nothing adopted says "no manifest was in force"
// canon:3fwfd1 — A case published while an adoption pins a proposed revision says so
test("the lens opens with the acknowledgment, then the statements with their reasons, then why teams declare bias", () => {
  const lens = section(editionOf(everyForm()), "lens");
  const order = [
    "We went in expecting carelessness.",
    "Read the Port's own summaries closely.",
    "Two were corrected last year.",
    "clerks",
    words["lens.why_teams_declare"],
    words["lens.this_team_declares"],
  ].map((one) => lens.indexOf(one));
  assert.ok(!order.includes(-1));
  assert.deepEqual(
    order,
    [...order].sort((a, b) => a - b),
  );
  assert.ok(section(editionOf(caseOf()), "lens").includes(words["lens.none_in_force"]));
  const adopted = caseOf({ lens: { ...caseOf().lens, sets: [{ set: "port", revision: 1, scope: "team" }] } });
  assert.ok(section(editionOf(adopted), "lens").includes(words["lens.no_statement"]));
});

// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
// canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
test("nobody but the writer is said to have read what was left out only where no reading is in doubt", () => {
  const on = (undetermined: number) =>
    section(
      editionOf(
        caseOf({ acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined }, draft: null } }),
      ),
      "left_out",
    );
  assert.ok(on(0).includes(words["acknowledgments.only_the_writer"]));
  assert.ok(!on(1).includes(words["acknowledgments.only_the_writer"]));
  assert.ok(on(1).includes(opening("acknowledgments.left_out_undetermined")));
});

// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
test("a withheld source is shown as withheld with its reason and no address, and a member credited to the team by no name", () => {
  const withheld = { withheld: true, reason: "They fear for their job" } as const;
  const doc = caseOf({
    publisher: { level: "team" },
    materials: [
      document(digest("m"), "INFO-2026-0003-memo", {
        source: withheld,
        author: withheld,
        origin: null,
        archivedCopy: null,
        title: null,
      }),
    ],
  });
  const materials = section(editionOf(doc), "materials");
  assert.ok(materials.includes(words["source.withheld"].replace("{reason}", withheld.reason)));
  assert.ok(!materials.includes(opening("label.origin")));
  assert.ok(read(editionOf(doc)).includes(words["credit.team"]));
});

test("every text of a case is written as text and none as markup, and what cannot be seen in one is shown", () => {
  const hostile = `<script>alert(1)</script><img src=x onerror="a">&amp;'\u202e\u0000`;
  const html = editionOf(
    caseOf({
      title: hostile,
      team: { ...caseOf().team, name: hostile, address: "javascript:alert(1)" },
      account: [said(hostile)],
      comments: [{ by: { level: "name", name: hostile }, at: instant(), text: hostile }],
      relatedWork: [{ team: hostile, title: hostile, address: '"><b>' }],
    }),
  );
  assert.ok(!/<(?:script|img|b)\b/.test(html));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("&amp;amp;"));
  assert.ok(html.includes("\\u{202e}\\u{0000}"));
});

test("the page tells how to check the case, with the keys its signatures are by and what checking it shows", () => {
  const how = section(editionOf(caseOf()), "how_to_check");
  assert.ok(how.includes(KEY));
  // canon:renb8p — Recreating is not endorsing
  assert.ok(how.includes(words["check.what_it_shows"]));
  // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
  const text = read(editionOf(caseOf()));
  assert.ok(text.indexOf("Harbor Watch") < text.indexOf(words["made_with"]));
  assert.ok(text.trimEnd().endsWith(words["made_with"]));
});

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
test("the edition carries the line on the assistant's drafts where a part has one, and none otherwise", () => {
  assert.ok(read(editionOf(everyForm())).includes(opening("machine_drafts")));
  assert.ok(!read(editionOf(caseOf())).includes(opening("machine_drafts")));
});

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
test("every version of the method has its words, which name it, and the edition holds them", () => {
  for (const version of GRADING_VERSIONS) {
    const text = gradingMethodText(version);
    assert.ok(text.includes(version));
    assert.ok(section(editionOf(caseOf()), "method").includes(text.split("\n").at(-1) as string));
  }
});

// canon:5mnk11 — The two sentences on why teams declare bias, verbatim
// canon:4vszy2 — The published page shows "The lens this case was produced under"
// canon:wha162 — A case published with nothing adopted says "no manifest was in force"
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:renb8p — Recreating is not endorsing
test("the words the canon fixes stand in the format as they are fixed", () => {
  assert.equal(
    words["lens.why_teams_declare"],
    "Everyone who investigates looks through a lens: what they care about and expect to find. An undeclared lens is the most dangerous kind.",
  );
  assert.equal(
    words["lens.this_team_declares"],
    "This team declares its lens, with its reasons and its evidence, so that you can weigh its findings knowing how it looked at the material.",
  );
  assert.equal(words["section.lens"], "The lens this case was produced under");
  assert.ok(words["lens.none_in_force"].includes("no manifest was in force"));
  assert.deepEqual(
    [words["accepted.recreated"], words["accepted.recreated_in_part"]],
    ["Recreated", "Recreated in part"],
  );
  assert.equal(
    words["check.what_it_shows"],
    "Recreating is not endorsing: it shows the case intact and consistent, not true.",
  );
});
