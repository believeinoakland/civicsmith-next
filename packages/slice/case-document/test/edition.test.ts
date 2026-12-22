// The complete edition, the fixed words and the method's words.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Axis, GRADING_VERSIONS, gradeFinding, type LegFacts } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDocument,
  chainFacts,
  EDITION_SECTIONS,
  fixedWords,
  gradingMethodText,
  writeCompleteEdition,
} from "../contract.ts";
import {
  ANA,
  caseOf,
  contentLeg,
  digest,
  document,
  everyForm,
  extent,
  finding,
  instant,
  KEY,
  MINUTES,
  MINUTES_ID,
  member,
  passage,
  said,
} from "./support.ts";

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
  // Each time of the case is made another, so that one left out is missed.
  let minute = 0;
  const apart = (value: unknown): unknown =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}T[\d:]+Z$/.test(value)
      ? `2026-10-01T${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute++ % 60).padStart(2, "0")}:00Z`
      : Array.isArray(value)
        ? value.map(apart)
        : typeof value === "object" && value !== null
          ? Object.fromEntries(Object.entries(value).map(([name, one]) => [name, apart(one)]))
          : value;
  const doc = apart(everyForm()) as CaseDocument;
  assert.ok(minute > 20);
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

// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
test("a passage is shown at the place its address names and a checker looks in, with its label beside it", () => {
  const shown = (place: object): string => {
    const at = extent({ ref: "page 900", ...place });
    const leg = contentLeg(MINUTES, MINUTES_ID, "x", { passages: [passage(MINUTES, "x", { extent: at })] });
    const text = section(editionOf(caseOf({ chain: [finding({ legs: [leg] })] })), "findings");
    const line = text.split("\n").find((one) => one.startsWith("In document 1, at "));
    assert.ok(line?.includes(", labeled page 900 (content address "), line);
    return (line as string).slice("In document 1, at ".length).split(", labeled ")[0] as string;
  };
  const para = { kind: "doc-para", ref: "x", para: 4 };
  const places: [object, string[]][] = [
    [{ kind: "document" }, ["the whole document"]],
    [{ kind: "pdf-page", page: 3 }, ["page 4"]],
    [
      { kind: "pdf-page", page: 3, rect: [30.5, 40, 10, 20], space: "user", run: 7 },
      ["page 4", "10, 20 to 30.5, 40", "run 7"],
    ],
    [{ kind: "sheet-cell", sheet: "Rents", cell: "C7" }, ["cell C7", "sheet Rents"]],
    [{ kind: "sheet-range", sheet: "Rents", range: "A1:B2", run: 2 }, ["cells A1:B2", "sheet Rents", "run 2"]],
    [{ kind: "slide-shape", slide: 5, shape: 2, run: 1 }, ["slide 5", "shape 2", "run 1"]],
    [{ ...para, ref: "page 900", run: 6 }, ["paragraph 5", "run 6"]],
    [{ kind: "doc-table", table: 0, cell: "B3" }, ["table 1", "cell B3"]],
    [{ kind: "image", part: "seal.png" }, ["the image seal.png"]],
    [
      { kind: "image", page: 1, rect: [1, 2, 3, 4], citedAs: "text" },
      ["page 2", "1, 2 to 3, 4", "text read from the image"],
    ],
    [{ kind: "doc-part", part: "footnotes.xml", element: "note 9" }, ["element note 9", "footnotes.xml"]],
    [
      { kind: "envelope", item: "comment", part: "comments.xml", at: para, name: "Ana", n: 2 },
      ["a comment", "named Ana", "number 3", "comments.xml", "paragraph 5"],
    ],
    [
      { kind: "envelope", item: "core-property", part: "core.xml", at: null, name: "creator", n: 0 },
      ["a property of the file", "named creator", "number 1", "core.xml"],
    ],
  ];
  for (const [place, said] of places)
    for (const one of said) assert.ok(shown(place).includes(one), `${shown(place)}: ${one}`);
  assert.equal(new Set(places.map(([place]) => shown(place))).size, places.length);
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
  const on = (undetermined: number, publisher = 0) =>
    section(
      editionOf(
        caseOf({
          statementWriter: { by: { level: "name", name: "Wen Tran" }, from: "draft" },
          acknowledgments: { read: [], leftOut: { writer: 1, publisher, undetermined }, draft: null },
        }),
      ),
      "left_out",
    );
  // The publisher is another than the writer, and read it.
  assert.ok(!on(0, 2).includes(words["acknowledgments.only_the_writer"]));
  assert.ok(on(0, 2).includes(opening("acknowledgments.left_out_publisher")));
  assert.ok(on(0).includes(words["acknowledgments.only_the_writer"]));
  assert.ok(!on(1).includes(words["acknowledgments.only_the_writer"]));
  assert.ok(on(1).includes(opening("acknowledgments.left_out_undetermined")));
});

// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
test("everyone listed for their ties is shown, one who neither signs nor discloses any among them", () => {
  const listed = { by: { level: "name", name: "Wen Tran" }, at: instant(), signs: false } as const;
  const on = (ties: string[]) => section(editionOf(caseOf({ ties: [...caseOf().ties, { ...listed, ties }] })), "ties");
  const none = words["ties.none_listed"].slice("{credit}".length).split("{")[0] as string;
  assert.ok(on([]).includes(`Wen Tran${none}`));
  assert.ok(!on(["A berth"]).includes(none) && on(["A berth"]).includes("A berth"));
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

const legOf = (over: Partial<LegFacts> = {}): LegFacts => ({
  kind: "content",
  role: "supports",
  ground: null,
  hunch: false,
  own: { capture: [], connection: [{ kind: "edge", letter: "B" }] },
  testimony: false,
  inherits: null,
  credit: null,
  sourceWithheld: false,
  independentOf: [],
  applied: [],
  ...over,
});
const connected = (letter: "A" | "B" | "C" | "D" | null, over: Partial<LegFacts> = {}): LegFacts =>
  legOf({ own: { capture: [], connection: [{ kind: "edge", letter }] }, ...over });

// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
test("each rule the method's words give is the one its version grades by", () => {
  const rules = gradingMethodText("civicsmith-grading/1").split("\n");
  /** A finding's answer on an axis, its letter or its state. */
  const answer = (legs: LegFacts[], axis: Axis = "connection", beneath: Record<string, LegFacts[]> = {}): string => {
    const read = gradeFinding("civicsmith-grading/1", new Map(Object.entries({ top: legs, ...beneath })), "top");
    assert.ok(read.ok);
    return read.value.axes[axis].letter ?? read.value.axes[axis].state;
  };
  const on = (finding: string, over: Partial<LegFacts> = {}) =>
    legOf({ kind: "inquiry", inherits: { from: "finding", finding }, own: { capture: [], connection: [] }, ...over });
  const line = (length: number) =>
    Object.fromEntries(
      Array.from({ length }, (_, place) => [
        `f${place + 1}`,
        [place + 1 === length ? connected("B") : on(`f${place + 2}`)],
      ]),
    );
  const lowered = { statement: "s", effect: { did: "lowered", axis: "connection", to: "C" } } as const;
  const aside = { statement: "s", effect: { did: "excluded" } } as const;
  const team = { credit: "team" } as const;
  const holds: [number, string, string, string][] = [
    [
      2,
      "the weakest of them",
      answer([
        legOf({
          own: {
            capture: [],
            connection: [
              { kind: "edge", letter: "A" },
              { kind: "stated", letter: "C" },
            ],
          },
        }),
      ]),
      "C",
    ],
    [2, "With no bound stated it has no grade", answer([legOf()], "capture"), "unrated"],
    [2, "has testimony at D", answer([legOf({ testimony: true })], "testimony"), "D"],
    [2, "nothing else has testimony", answer([legOf()], "testimony"), "unrated"],
    [2, "a leg on a document counts for nothing on that axis", answer([connected(null)]), "unrated"],
    [
      2,
      "a leg on anything else is undetermined there",
      answer([connected(null, { kind: "calculation" })]),
      "undetermined",
    ],
    [2, "a hunch counts for nothing", answer([legOf({ hunch: true })]), "unrated"],
    [3, "A as B", answer([connected("A", { sourceWithheld: true })]), "B"],
    [3, "B as C", answer([connected("B", { sourceWithheld: true })]), "C"],
    [3, "C as D", answer([connected("C", { sourceWithheld: true })]), "D"],
    [4, "the grade of the finding it rests on", answer([on("f1")], "connection", line(1)), "B"],
    [4, "unrated on an axis, the leg counts for nothing", answer([on("f1")], "capture", line(1)), "unrated"],
    [4, "the weaker of the two counts", answer([on("f1", { own: connected("C").own })], "connection", line(1)), "C"],
    [
      4,
      "an undetermined bound of its own leaves it undetermined",
      answer([on("f1", { own: connected(null).own })], "connection", line(1)),
      "undetermined",
    ],
    [4, "followed to six deep, counting the one being graded", answer([on("f1")], "connection", line(5)), "B"],
    [4, "past that", answer([on("f1")], "connection", line(6)), "undetermined"],
    [4, "rest on each other in a circle", answer([on("f1")], "connection", { f1: [on("top")] }), "undetermined"],
    [5, "to the letter it names", answer([connected("A", { applied: [lowered] })]), "C"],
    [5, "never raises it", answer([connected("D", { applied: [lowered] })]), "D"],
    [5, "sets the leg aside", answer([connected("A", { applied: [aside] })]), "unrated"],
    [6, "credited only to the team or the project", answer([connected("B", team)]), "unrated"],
    [6, "already D before rule 3", answer([connected("D", { sourceWithheld: true })]), "unrated"],
    [
      6,
      "another leg of the same finding bears the leg out",
      answer([connected("C", { ...team, independentOf: [1] }), connected("A")]),
      "C",
    ],
    [
      6,
      "rests on a document or observation",
      answer([connected("C", { ...team, independentOf: [1] }), connected("A", { kind: "standard" })]),
      "A",
    ],
    [
      6,
      "without having to be borne out there",
      answer([connected("C", { ...team, independentOf: [1] }), connected("A", { ...team, independentOf: [0] })]),
      "unrated",
    ],
    [
      7,
      "as strong as the weakest of them that counts",
      answer([connected("A"), connected("C"), connected("D", { hunch: true })]),
      "C",
    ],
    [
      7,
      "the weaker of the needed legs and the strongest set",
      answer([connected("B"), connected("A", { ground: "x" }), connected("D", { ground: "y" })]),
      "B",
    ],
    [
      8,
      "undetermined where the needed legs are",
      answer([connected(null, { kind: "standard" }), connected("A", { ground: "x" })]),
      "undetermined",
    ],
    [
      8,
      "no set is graded and one is undetermined",
      answer([connected("A"), connected(null, { kind: "standard", ground: "x" })]),
      "undetermined",
    ],
    [
      8,
      "leaves the answer as it is",
      answer([connected("B", { ground: "x" }), connected(null, { kind: "standard", ground: "y" })]),
      "B",
    ],
    [9, "no part of any answer", answer([connected("B"), connected("D", { role: "cuts_against" })]), "B"],
  ];
  for (const [rule, words, given, expected] of holds) {
    const text = rules[rule] as string;
    assert.ok(text.startsWith(`${rule}. `) && text.includes(words), `${rule}: ${words}`);
    assert.equal(given, expected, `${rule}: ${words}`);
  }

  // What the words say of several who vouch, and of several documents, is how the case's own facts are read.
  const vouched = (...levels: ("team" | "name")[]) =>
    levels.map(
      (level) => ({ by: "member", at: instant(), credit: level === "name" ? ANA : { level }, signed: null }) as const,
    );
  const [other, third] = [digest("another"), digest("a third")];
  const strength = (first: ("team" | "name")[], second: ("team" | "name")[] | null) => {
    const connection = everyForm().chain[0]?.legs[11];
    assert.ok(connection && "connection" in connection);
    const heldIn = second === null ? [other] : [other, third];
    const doc = caseOf({
      findings: [],
      chain: [finding({ legs: [{ ...connection, connection: { ...connection.connection, heldIn } }] })],
      materials: [
        document(other, "INFO-2026-0011-another", { attestations: vouched(...first) }),
        document(third, "INFO-2026-0012-third", { attestations: vouched(...(second ?? [])) }),
      ],
    });
    assert.ok(chainFacts(doc).has("lease"));
    return member(doc, "lease").strength.connection.letter;
  };
  assert.ok(rules[6]?.includes("it is enough that one of them is credited by a name of their own or one they chose"));
  assert.deepEqual([strength(["team"], null), strength(["team", "name"], null)], [null, "B"]);
  assert.ok(rules[6]?.includes("must be borne out if any that a member vouches for has none so credited"));
  assert.deepEqual(
    [strength(["name"], ["team"]), strength(["name"], ["name"]), strength(["name"], [])],
    [null, "B", "B"],
  );
});

// canon:qbvmsv — Evidence from a source whose identity is withheld counts one letter lower in a published case than from a named source
test("the plain meaning of a capture grade allows for each the page may show", () => {
  const withheld = { withheld: true, reason: "They fear for their job" } as const;
  const leg = contentLeg(MINUTES, MINUTES_ID, "x", {
    facts: {
      ...finding().legs[0]?.facts,
      own: { capture: [{ kind: "document_capture", letter: "C" }], connection: [] },
    } as never,
  });
  const doc = caseOf({
    chain: [finding({ legs: [leg] })],
    materials: [document(MINUTES, MINUTES_ID, { source: withheld, origin: null, archivedCopy: null } as never)],
  });
  assert.equal(doc.findings[0]?.strength.capture.letter, "D");
  const text = section(editionOf(doc), "strength");
  assert.ok(text.includes("capture: D"));
  assert.ok(text.includes("C the weakest a capture can earn by itself. D is a grade lowered"));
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
