// The complete edition, the fixed words and the method's words.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Axis, GRADING_VERSIONS, gradeFinding, type LegFacts } from "@civicsmith/slice-basis";
import type { CalculationInput, CaseLeg, Material } from "@civicsmith/slice-case-facts";
import { fixedWords, gradingMethodText } from "@civicsmith/slice-case-words";
import {
  CASE_FORMAT,
  type CaseDocument,
  chainFacts,
  type DisclosedContradiction,
  EDITION_SECTIONS,
  writeCaseDocument,
  writeCompleteEdition,
} from "../contract.ts";
import {
  ANA,
  calculation,
  caseOf,
  contentLeg,
  day,
  digest,
  document,
  everyForm,
  extent,
  facts,
  finding,
  harmAddressed,
  input,
  instant,
  KEY,
  MINUTES,
  MINUTES_ID,
  member,
  passage,
  said,
  unnamed,
  workbook,
} from "./support.ts";

const SHA = digest("the signed text");
const words = fixedWords(CASE_FORMAT);
const editionOf = (doc: CaseDocument, name: string | null = null) => writeCompleteEdition(doc, SHA, [KEY], name);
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
    "determinations",
    "outcomes",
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
  // Each time of the case is made another, and each count, so that one left out is missed.
  let minute = 0;
  let count = 70_000;
  // A number that is a place in a list or on a page is shown as a reader counts it.
  const places = new Set(["item", "leg", "legs", "independentOf", "page", "part", "determination", "norm"]);
  const apart = (value: unknown, name = ""): unknown =>
    typeof value === "number" && !places.has(name)
      ? ++count
      : typeof value === "string" && /^\d{4}-\d{2}-\d{2}T[\d:]+Z$/.test(value)
        ? `2026-10-01T${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute++ % 60).padStart(2, "0")}:00Z`
        : Array.isArray(value)
          ? value.map((one) => apart(one, name))
          : typeof value === "object" && value !== null
            ? Object.fromEntries(Object.entries(value).map(([field, one]) => [field, apart(one, field)]))
            : value;
  const doc = apart(everyForm()) as CaseDocument;
  assert.ok(minute > 20 && count > 70_030);
  const text = read(editionOf(doc));
  // The same with its sums as the document holds them, which the page writes with their thousands apart.
  const plain = text.replace(/(?<=\d),(?=\d{3}(?!\d))/gu, "");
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
    "earlierTimestamp",
    "came",
    "of",
    "nothingToClean",
    "concludedUnder",
    "how",
    "for",
    "language",
    "format",
    "slug",
    "key",
    "axis",
    "access",
    "answer",
    "cause",
    "criteria",
    "risk",
    "sign",
    "stands",
    "standing",
    "why",
    "weekend",
    "letter",
    "precision",
  ]);
  const missing: string[] = [];
  const walk = (value: unknown, name: string, path: string): void => {
    if (typeof value === "string") {
      if (
        !codes.has(name) &&
        value !== "" &&
        value !== "unrecorded" &&
        value !== "says_of_a_rule" &&
        !text.includes(value) &&
        !plain.includes(value)
      )
        missing.push(path);
    } else if (typeof value === "number") {
      if (!places.has(name) && !text.includes(String(value))) missing.push(path);
    } else if (Array.isArray(value)) for (const [i, one] of value.entries()) walk(one, name, `${path}[${i}]`);
    else if (typeof value === "object" && value !== null)
      for (const [field, one] of Object.entries(value)) walk(one, field, `${path}.${field}`);
  };
  // An extent is written in the form a person reads.
  walk({ ...doc, chain: doc.chain.map((one) => ({ ...one, legs: [] })) }, "", "");
  for (const { legs } of doc.chain)
    for (const leg of legs) {
      const { target, facts: _, role: __, ground: ___, ...states } = leg;
      // Which edition of another team's work a leg rests on is shown once, as what was accepted.
      const named = "accepted" in leg ? { ...leg.target, edition: leg.accepted.edition } : target;
      if (leg.target.kind !== "content") walk(named, "", target.kind);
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
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  assert.ok(text.includes(words["label.thinking_why_left_out"]));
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
    // The label is a form that the place's own fields bear out, whatever it was sent with.
    assert.match(line ?? "", /, labeled .+ \(content address /);
    assert.ok(!line?.includes("page 900"), line);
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
  for (const part of ["harbor-watch", caseOf().case, "1", SHA]) assert.ok(notice.includes(part), part);
  assert.match(html, /@media print\{.*\.notice\{display:table-header-group;break-inside:avoid/s);
});

// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
// canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
test("the team heads the edition by its slug, with the name it goes by beside it and said not to be signed, and the signed text has no such name", () => {
  const head = (name: string | null) => read(editionOf(caseOf(), name).split("<h1>")[0] as string);
  const named = words["team.named"].replace("{name}", "Harbor Watch").replace("{team}", "harbor-watch");
  const unsigned = words["team.name_not_signed"].split("{name}")[1]?.split("{")[0] as string;
  assert.ok(head("Harbor Watch").includes(named));
  assert.ok(head("Harbor Watch").includes(unsigned));
  assert.ok(head(null).includes("harbor-watch") && !head(null).includes(unsigned));
  // Nothing beneath the head moves with the name.
  const rest = (name: string | null) => editionOf(caseOf(), name).split("<h1>")[1];
  assert.equal(rest("Harbor Watch"), rest(null));
});

// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
test("both stakes are stated in both forms, and that none was declared is said", () => {
  const every = everyForm();
  for (const page of [section(editionOf(every), "stakes"), writeCaseDocument(every)])
    for (const said of ["Three of us rent berths", "One of us bid for this lease"])
      assert.ok(page.includes(said), said);
  const none = section(editionOf(caseOf()), "stakes");
  assert.ok(none.includes(words["stake.team_none"]) && none.includes(words["stake.matter_none"]));
});

// canon:kz6rn4 — The disclosure is stated and attributed
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
test("each contradiction says how it stands and who acknowledged it and when, and one with a record not shown alone is marked", () => {
  const { contradictions } = everyForm();
  const sides = [
    { at: { to: "finding", finding: "lease" }, says: "Yes" },
    { at: { to: "finding", finding: "lease" }, says: "No" },
  ] as const;
  const [explained, irreconcilable, notShown] = contradictions as [
    DisclosedContradiction,
    DisclosedContradiction,
    DisclosedContradiction,
  ];
  const open: DisclosedContradiction = { ...explained, standing: "in_tension", sides };
  const ofRule: DisclosedContradiction = {
    ...{ ...notShown, standing: "not_shown" },
    sides: [{ at: { to: "determination", item: 0 }, says: "Bylaw 7" }],
  };
  const ofEvent: DisclosedContradiction = {
    ...{ ...notShown, standing: "not_shown" },
    sides: [{ at: { to: "timeline", lane: "they_did", item: 0 }, says: "Vote." }],
  };
  const cover = words["credit.cover"].replace("{name}", "Harbor Hand");
  const all = Object.entries(words).filter(
    ([key]) => key.startsWith("contradiction.") && key !== "contradiction.one_level",
  );
  for (const [one, credit, said] of [
    [open, cover, ["contradiction.in_tension"]],
    [explained, cover, ["contradiction.explained", "contradiction.not_carried"]],
    [irreconcilable, words["credit.project"], ["contradiction.held_irreconcilable"]],
    [notShown, words["credit.name"].replace("{name}", "ana-ruiz"), ["contradiction.not_shown"]],
    [ofRule, words["credit.name"].replace("{name}", "ana-ruiz"), ["contradiction.rule_not_shown"]],
    [ofEvent, words["credit.name"].replace("{name}", "ana-ruiz"), ["contradiction.event_not_shown"]],
  ] as const) {
    const doc = { ...everyForm(), contradictions: [one] };
    const html = editionOf(doc);
    const acknowledged = words["label.acknowledged"].replace("{credit}", credit).replace("{at}", instant());
    for (const page of [section(html, "contradictions"), writeCaseDocument(doc)]) {
      assert.deepEqual(
        all
          .filter(([, text]) => page.includes(text))
          .map(([key]) => key)
          .sort(),
        said,
        one.standing,
      );
      assert.ok(page.includes(acknowledged), one.standing);
    }
    assert.equal(html.includes('<li class="highlighted">'), one.standing === "not_shown", one.standing);
  }
});

// canon:g2hjvc — The disclosure reaches one level, and says so
test("the section says that it reaches one level, whether or not any contradiction is disclosed", () => {
  const reach = words["contradiction.one_level"];
  for (const doc of [everyForm(), caseOf()])
    for (const page of [section(editionOf(doc), "contradictions"), writeCaseDocument(doc)])
      assert.ok(page.includes(reach));
  assert.ok(section(editionOf(caseOf()), "contradictions").includes(words["section.empty"]));
});

// canon:g2hjvc — The disclosure reaches one level, and says so
test("where findings stand beneath the case's own, in its chain or named by a leg, the section names each and says how far they were looked through", () => {
  const every = everyForm();
  const own = every.findings.filter(({ key }) => key === "lease");
  const inChain = words["part.finding"].replace("{finding}", "dredging");
  const elsewhere = [
    words["label.on_published"]
      .replace("{finding}", "INQ-2025-0001-old-lease")
      .replace("{case}", "CASE-2025-0001-old-lease")
      .replace("{edition}", "2"),
    words["label.on_imported"]
      .replace("{finding}", "f1")
      .replace("{case}", "CASE-9")
      .replace("{edition}", "1")
      .replace("{team}", "Pier Watch")
      .replace("{imported}", "IMP-2026-0001-pier-watch"),
  ];
  for (const [doc, beneath] of [
    [{ ...every, findings: own }, [inChain, ...elsewhere]],
    [{ ...every, findings: own, contradictions: [] }, [inChain, ...elsewhere]],
    [every, elsewhere],
    [caseOf(), []],
  ] as const)
    for (const page of [section(editionOf(doc), "contradictions"), writeCaseDocument(doc)]) {
      const said = words["contradiction.beneath"].replace("{findings}", beneath.join("; "));
      assert.equal(page.includes(said), beneath.length > 0);
      assert.equal(page.includes(opening("contradiction.beneath")), beneath.length > 0);
    }
});

// canon:11j3g7 — The risk classification is included in the evidence package's metadata
// canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
test("the risk class is stated, and undetermined where no member stated one", () => {
  assert.ok(section(editionOf(everyForm()), "about").includes(words["risk.file_with_caution"]));
  assert.ok(section(editionOf(caseOf()), "about").includes(words["risk.undetermined"]));
});

// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
test("the outward acts are shown each as what it is, and what was stopped with its date and with a reason only where one is stated", () => {
  const every = everyForm();
  const shown = section(editionOf(every), "actions");
  for (const is of ["act", "escalation", "evidence_seeking", "stopped_pursuing"] as const)
    assert.ok(shown.includes(opening(`action.${is}`)), is);
  assert.ok(shown.includes("2024-07-01") && shown.includes(opening("action.reason")));
  const stopped = every.actions.map((act) => ("reason" in act ? { ...act, reason: null } : act));
  assert.ok(!section(editionOf({ ...every, actions: stopped }), "actions").includes(opening("action.reason")));
});

// canon:nh6ewp — The published form of an obligation-against-act finding
test("a finding against an office shows its criteria, condition, cause, effect and recommendation, and a cause not established as that", () => {
  const every = everyForm();
  const shown = section(editionOf(every), "findings");
  for (const said of [
    "Every lease is put to a vote",
    "This one was approved with none",
    "The agenda left it out",
    "The rent was set by one official",
    "Put the lease to a vote now",
    opening("office.criteria"),
    words["office.cause_not_established"],
  ])
    assert.ok(shown.includes(said), said);
  assert.ok(!section(editionOf(caseOf()), "findings").includes(opening("office.criteria")));
});

// canon:1ghqrf — Benchmark
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
test("a standard says how its text may be had and whether it binds, and one whose text is not included says so and how to read it", () => {
  const every = editionOf(everyForm());
  const findings = section(every, "findings");
  assert.ok(findings.includes(words["access.free"]) && findings.includes(words["access.paywalled"]));
  assert.ok(findings.includes(opening("binding.binds")) && findings.includes(opening("binding.benchmark")));
  const materials = section(every, "materials");
  assert.ok(materials.includes(opening("travels.passages_only")));
  assert.ok(materials.includes("Buy it from the pier institute") && materials.includes("Pier Code 12, 2020 edition"));
});

// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
test("a recipe given money facts says how many withdrawn ones were left out, and that transfers were counted only where they were", () => {
  const of = (moneyFacts: { withdrawn: number; transfers: boolean } | null) => {
    const doc = caseOf({ calculations: [calculation({ moneyFacts })] });
    return [read(editionOf(doc)), writeCaseDocument(doc)];
  };
  const withdrawn = (count: number) => words["label.money_withdrawn"].replace("{count}", String(count));
  const transfers = words["label.money_transfers"];
  for (const text of of({ withdrawn: 2, transfers: true })) {
    assert.ok(text.includes(withdrawn(2)));
    assert.ok(text.includes(transfers));
  }
  for (const text of of({ withdrawn: 0, transfers: false })) {
    assert.ok(text.includes(withdrawn(0)));
    assert.ok(!text.includes(transfers));
  }
  for (const text of of(null)) assert.ok(!text.includes(withdrawn(0)) && !text.includes(transfers));
});

// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
// canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
test("a workbook says what its cells are tied to and what recomputing it found, by which engine, or why it was not recomputed", () => {
  const shown = (doc: CaseDocument) => section(editionOf(doc), "calculations");
  const book = shown(caseOf({ calculations: [workbook()] }));
  for (const said of ["sheet-engine 4.2", "99.8%", "2026-07-01", words["recompute.open_anywhere"], "C2:C5"])
    assert.ok(book.includes(said), said);
  assert.ok(book.includes(words["workbook.agrees"]) && book.includes(words["binding.agreed"]));
  const engine = { name: "sheet-engine", version: "4.2", agreement: null };
  const at = instant();
  for (const outcome of ["agrees", "differs", "partial"] as const) {
    const one = shown(caseOf({ calculations: [workbook({}, { recompute: { at, outcome, engine } })] }));
    assert.ok(one.includes(words["recompute.not_measured"]), outcome);
  }
  for (const why of ["no_worker", "worker_refused", "over_bound"] as const) {
    const recompute = { at, outcome: "not_recomputed_here", why } as const;
    const one = shown(caseOf({ calculations: [workbook({ recomputed: "unbound" }, { recompute })] }));
    assert.ok(one.includes(words[`recompute.${why}`]) && !one.includes("sheet-engine"), why);
    assert.ok(one.includes(words["workbook.unbound"]) && one.includes(words["recompute.open_anywhere"]), why);
  }
});

// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
test("a calculation says its kind and how it was worked out, and a workbook each second check made of it, or that none was", () => {
  const shown = (...calculations: CaseDocument["calculations"]) =>
    section(editionOf(caseOf({ calculations })), "calculations");
  const at = instant();
  const none = [words["label.method_note_none"], words["second_check.none"], words["kind.none"]];
  const bare = shown(workbook());
  for (const said of none) assert.ok(bare.includes(said), said);

  const methodNote = { purpose: "To total it", sources: "The ledger", steps: "Row by row", limitations: "Two gaps" };
  const checks = [
    { outcome: "disagrees", at },
    { outcome: "agrees", at },
  ] as const;
  const full = shown(workbook({ kind: "total", methodNote }, { checks }));
  for (const said of [...Object.values(methodNote), words["kind.total"]]) assert.ok(full.includes(said), said);
  for (const { outcome } of checks)
    assert.ok(full.includes(words[`second_check.${outcome}`].split("{at}")[1] ?? "-"), outcome);
  for (const said of none) assert.ok(!full.includes(said), said);

  // A recipe's note is one text, and a recipe has no second check to speak of.
  const recipe = shown(calculation({ methodNote: "Waived over owed" }));
  assert.ok(recipe.includes("Waived over owed") && recipe.includes(words["kind.share"]));
  assert.ok(!recipe.includes(words["second_check.none"]));
});

// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
// canon:rmmcdb — Complete edition
test("an input that is not carried, and the readings that stay out with it, are said not to be there and given no fingerprint", () => {
  const read = { space: "parcel", version: "v1" };
  const shown = (carried: CalculationInput["carried"], sha256: Sha256Hex | null) =>
    section(
      editionOf(
        caseOf({
          calculations: [
            calculation({
              inputs: [input({ readFrom: [MINUTES], carried })],
              settings: { calendar: null, identifiers: [{ ...read, sha256 }] },
            }),
          ],
        }),
      ),
      "calculations",
    );
  const says = (key: "label.input_not_included" | "label.identifiers_not_included", page: string) =>
    page.includes(words[key].split("}").at(-1) as string);
  const kept = shown({ notCarried: MINUTES }, null);
  const whole = shown(true, digest("readings"));
  for (const key of ["label.input_not_included", "label.identifiers_not_included"] as const) {
    assert.ok(says(key, kept), key);
    assert.ok(!says(key, whole), key);
  }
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
  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  assert.ok(findings.includes(words["source.marked"]));
  assert.ok(!findings.includes(words["source.lowered"]), "what is shown to be genuine loses nothing");
  const letter = unnamed(digest("a letter"));
  const leg = contentLeg(letter.sha256, letter.document, "Skip the vote.");
  const lowered = section(editionOf(caseOf({ chain: [finding({ legs: [leg] })], materials: [letter] })), "findings");
  assert.ok(lowered.includes(`${words["source.marked"]}; ${words["source.lowered"]}`));
  const named = section(editionOf(caseOf()), "findings");
  assert.ok(!named.includes(words["source.marked"]));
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
          statementWriter: { by: { level: "name", name: "wen-tran" }, from: "draft" },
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
  const listed = { by: { level: "name", name: "wen-tran" }, at: instant(), signs: false } as const;
  const on = (ties: string[]) => section(editionOf(caseOf({ ties: [...caseOf().ties, { ...listed, ties }] })), "ties");
  const none = words["ties.none_listed"].slice("{credit}".length).split("{")[0] as string;
  assert.ok(on([]).includes(`${words["credit.name"].replace("{name}", "wen-tran")}${none}`));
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
        earlierTimestamp: "none",
        source: {
          ...withheld,
          knows: { notSafeToSay: true },
          genuine: null,
          receipts: [{ fingerprint: digest("a receipt"), day: day("2024-04-09") }],
        },
        author: withheld,
        origin: null,
        archivedCopy: null,
        custody: [{ who: withheld, did: "handed it over", day: day("2024-04-09") }],
        attestations: [
          { by: "project", day: day("2024-04-10") },
          { by: "member", day: day("2024-04-11"), knowsSource: false, credit: { level: "team" }, signed: null },
          { by: "timestamp", authority: "An authority", day: day("2024-04-12"), token: digest("token") },
        ],
        title: null,
      }),
    ],
  });
  const materials = section(editionOf(doc), "materials");
  assert.ok(materials.includes(words["source.withheld"].replace("{reason}", withheld.reason)));
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  const unnamed = words["source.unnamed"].replace("{reason}", withheld.reason);
  assert.ok(materials.includes(words["label.source"].replace("{source}", unnamed)), "named by no receipt too");
  assert.ok(!materials.includes(opening("label.origin")));
  assert.ok(materials.includes(words["source.address_untold"]));
  // canon:bas156 — Published case
  const by = (day: string) => words["label.day"].replace("{day}", day);
  const receipt = words["label.receipt"]
    .replace("{fingerprint}", digest("a receipt"))
    .replace("{day}", by("2024-04-09"));
  assert.ok(materials.includes(receipt));
  for (const [label, at] of [
    ["label.attested_project", "2024-04-10"],
    ["label.attested_member_day", "2024-04-11"],
    ["label.attested_timestamp_day", "2024-04-12"],
  ] as const) {
    const said = words[label].replace("{credit}", words["credit.team"]).replace("{authority}", "An authority");
    const line = said.replace("{at}", by(at)).replace("{day}", by(at)).replace("{token}", digest("token"));
    assert.ok(materials.includes(line), line);
  }
  assert.doesNotMatch(materials, /\dT\d\d:/, "no time of anything the document states");
  assert.ok(read(editionOf(doc)).includes(words["credit.team"]));
  // A day by UTC may be another than the reader's, so the page says what such a day is, and only where it gives one.
  assert.ok(read(editionOf(doc)).includes(words["day.by_utc"]));
  assert.ok(!read(editionOf(caseOf())).includes(words["day.by_utc"]));
});

test("every text of a case is written as text and none as markup, and what cannot be seen in one is shown", () => {
  const hostile = `<script>alert(1)</script><img src=x onerror="a">&amp;'\u202e\u0000`;
  const html = editionOf(
    caseOf({
      title: hostile,
      team: { ...caseOf().team, address: "javascript:alert(1)" },
      account: [said(hostile)],
      comments: [{ by: { level: "name", name: hostile }, at: instant(), text: hostile }],
      relatedWork: [{ team: hostile, title: hostile, address: '"><b>' }],
    }),
    hostile,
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
  assert.ok(text.indexOf("harbor-watch") < text.indexOf("The harbor lease", text.indexOf("harbor-watch")));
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
  sourceWithheld: null,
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
  const b = [{ kind: "document_capture", letter: "B" }] as const;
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
    [3, "A as B", answer([connected("A", { sourceWithheld: "document" })]), "B"],
    [3, "B as C", answer([connected("B", { sourceWithheld: "document" })]), "C"],
    [3, "C as D", answer([connected("C", { sourceWithheld: "document" })]), "D"],
    [3, "D as D", answer([connected("D", { sourceWithheld: "document" })]), "D"],
    [3, "keeps its grade", answer([connected("B", { sourceWithheld: "shown_genuine" })]), "B"],
    [
      2,
      "it has no capture grade",
      answer([legOf({ testimony: true, own: { capture: b, connection: [] } })], "capture"),
      "unrated",
    ],
    [2, "where it has a connection grade that is D", answer([connected("B", { testimony: true })]), "D"],
    [
      3,
      "spoken account is a D by rule 2 whether or not the person is named",
      answer([connected("B", { testimony: true, sourceWithheld: "account" })]),
      "D",
    ],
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
    [6, "or only one so credited does", answer([connected("D", { ...team, sourceWithheld: "document" })]), "unrated"],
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
  assert.ok(rules[6]?.includes("it is enough that one of them is credited by their cover or by their handle"));
  assert.deepEqual([strength(["team"], null), strength(["team", "name"], null)], [null, "B"]);
  assert.ok(rules[6]?.includes("the leg must be borne out if any of them must be"));
  assert.deepEqual(
    [strength(["name"], ["team"]), strength(["name"], ["name"]), strength(["name"], [])],
    [null, "B", "B"],
  );
});

// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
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
    materials: [
      document(MINUTES, MINUTES_ID, {
        source: { ...withheld, knows: { notSafeToSay: true }, genuine: null, receipts: [] },
        origin: null,
        archivedCopy: null,
        custody: [{ who: withheld, did: "handed it over", day: null }],
        attestations: [
          {
            by: "member",
            day: "2024-03-10",
            knowsSource: true,
            credit: { level: "cover", name: "Heron" },
            signed: null,
          },
        ],
      }),
    ],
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

// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
test("a reader who cannot know a source is told how they know, who vouches, what supports them and what shows their document genuine", () => {
  const letter = unnamed(digest("a letter"));
  const { source, attestations } = letter;
  const on = (over: Parameters<typeof unnamed>[1], independentOf: readonly number[] = []) => {
    const own = finding().legs[0]?.facts ?? assert.fail();
    const leg = contentLeg(letter.sha256, letter.document, "Skip the vote.", { facts: { ...own, independentOf } });
    const doc = caseOf({
      chain: [finding({ legs: [...finding().legs, leg] })],
      materials: [...caseOf().materials, { ...letter, ...over }],
    });
    const pages = [section(editionOf(doc), "materials"), writeCaseDocument(doc)];
    return (text: string): boolean => {
      const [first, ...rest] = pages.map((page) => page.includes(text));
      assert.ok(first !== undefined && rest.every((one) => one === first), "both forms say the same");
      return first;
    };
  };
  const vouched = words["source.vouched"].replace("{credit}", words["credit.cover"].replace("{name}", "Heron"));
  const plain = on({});
  for (const one of [
    words["source.knows"].replace("{words}", "They kept the file"),
    vouched,
    words["source.supported_by_nothing"],
    words["source.genuine_not_shown"],
  ])
    assert.ok(plain(one), one);

  const genuine = { by: "public_copy", who: "https://example.org/letter", how: "It is the same file" } as const;
  const borne = on(
    {
      source: { ...source, knows: { notSafeToSay: true }, genuine },
      attestations: attestations.filter(({ by }) => by !== "member"),
    },
    [0],
  );
  const beside = words["label.leg_of"].replace("{leg}", "1").replace("{finding}", "lease");
  for (const one of [
    words["source.knows_not_safe_to_say"],
    words["source.vouched_by_nobody"],
    words["source.supported"].replace("{legs}", beside),
    words["source.genuine_public_copy"].replace("{who}", genuine.who).replace("{how}", genuine.how),
  ])
    assert.ok(borne(one), one);
  for (const one of [vouched, words["source.supported_by_nothing"], words["source.genuine_not_shown"]])
    assert.ok(!borne(one), one);
  // What shows it genuine is itself independent evidence, so it is never said that nothing independent supports it.
  const alone = on({ source: { ...source, genuine } });
  assert.ok(alone(words["source.supported_by_genuine"]));
  assert.ok(!alone(words["source.supported_by_nothing"]));
});

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
test("each document says what outside the team confirms it and what is lacking, who relied on it all the same, and what it was released from", () => {
  const stamped = document(digest("m"), "INFO-2026-0003-memo", {
    attestations: [{ by: "timestamp", authority: "An authority", at: instant(), token: digest("token") }],
  });
  const by = opening("capture.self_attested_relied_on");
  const [neither, noTimestamp, noArchive] = [
    words["capture.self_attested_neither"],
    words["capture.self_attested_no_timestamp"],
    words["capture.self_attested_no_archive"],
  ];
  const own = section(editionOf(caseOf()), "materials");
  const [byTimestamp, byArchive] = [words["capture.co_attested_timestamp"], words["capture.co_attested_archive"]];
  assert.ok(own.includes(neither) && own.includes(by) && !own.includes(byTimestamp) && !own.includes(byArchive));
  const confirmed = section(editionOf(caseOf({ materials: [stamped] })), "materials");
  assert.ok(confirmed.includes(byTimestamp) && confirmed.includes(noArchive) && confirmed.includes(by));
  // canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
  assert.ok(byTimestamp.includes("existed by then. It shows nothing of how the copy was obtained."));
  const archive = { by: "archive", locator: "https://archive.example/1", at: instant() } as const;
  const saved = section(
    editionOf(caseOf({ materials: [{ ...stamped, attestations: [archive] } as Material] })),
    "materials",
  );
  assert.ok(saved.includes(byArchive) && !saved.includes(byTimestamp) && saved.includes(noTimestamp));
  const both = { attestations: [...stamped.attestations, archive], selfAttested: null };
  const whole = section(editionOf(caseOf({ materials: [{ ...stamped, ...both } as Material] })), "materials");
  assert.ok(![neither, noTimestamp, noArchive, by].some((one) => whole.includes(one)));
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  const cut = { ...stamped, origin: null, cutFromServed: true } as Material;
  const unsaved = section(editionOf(caseOf({ materials: [cut] })), "materials");
  assert.ok(unsaved.includes(words["capture.cut_from_served"]) && unsaved.includes(noArchive));
  const released = section(editionOf(everyForm()), "materials");
  const [found, clean] = [
    words["release.found"].replace("{engine}", "scan-one").replace("{name}", "Doc.Macro-7"),
    words["release.second_engine"].replace("{engine}", "scan-two").replace("{day}", "2024-04-11 (UTC)"),
  ];
  assert.ok(released.includes(found) && released.includes(clean) && released.includes(opening("release.members")));
  assert.ok(!own.includes(opening("release.members")));
});

// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:9a6qd0 — Publish a case resting on co-attested Grade B copies, each disclosed
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
test("each document says its capture grade, a withheld source's as it counts and marked, whatever kind of leg reaches it", () => {
  const { source } = unnamed(MINUTES);
  const genuine = { by: "issuer", who: "The Port", how: "It gave the same letter" } as const;
  const grade = (letter: string) => words["capture.grade"].replace("{grade}", letter);
  const on = (material: Material): string => section(editionOf(caseOf({ materials: [material] })), "materials");
  assert.ok(on(document(MINUTES, MINUTES_ID, { captureGrade: "C" })).includes(grade("C")));
  assert.ok(on(document(MINUTES, MINUTES_ID, { captureGrade: null })).includes(grade(words["label.undetermined"])));
  const [marked, lowered] = [words["source.marked"], words["source.lowered"]];
  const letter = on(unnamed(MINUTES));
  assert.ok(letter.includes(`${grade("C")}; ${marked}; ${lowered}`), "B as from a named source");
  const shown = on(unnamed(MINUTES, { source: { ...source, genuine } }));
  assert.ok(shown.includes(`${grade("B")}; ${marked}`) && !shown.includes(lowered));
});

// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
test("a finding's own grade says that it rests on a source withheld, where its letter does not tell", () => {
  const { source } = unnamed(MINUTES);
  const genuine = { by: "issuer", who: "The Port", how: "It gave the same letter" } as const;
  const page = (material: Material) => section(editionOf(caseOf({ materials: [material] })), "findings");
  const legsOn = (material: Material) =>
    caseOf({
      materials: [material],
      chain: [finding({ legs: [contentLeg(MINUTES, material.document, "The vote was skipped.")] })],
    });
  const grades = (material: Material) => section(editionOf(legsOn(material)), "findings");
  const against = (grade: string) =>
    words["label.grade_against_bar"].replace("{axis}", "capture").replace("{grade}", grade).replace("{bar}", "B");
  const letter = unnamed(MINUTES, { source: { ...source, genuine } });
  assert.ok(grades(letter).includes(against(`B (${words["source.marked"]})`)));
  assert.ok(page(document(MINUTES, MINUTES_ID)).includes(against("B")));
  // Its stated strength says so too.
  const [stated] = legsOn(letter).findings;
  assert.ok(stated?.strength.capture.state === "graded" && stated.strength.capture.sourceWithheld);
});

// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
test("each document and observation says its origin and archived copy, that it has none, or that they are not told", () => {
  const every = everyForm();
  const each = section(editionOf(every), "materials").split(opening("label.custody")).slice(0, -1);
  assert.equal(each.length, every.materials.length);
  for (const told of each) {
    const isStated = told.includes(opening("label.origin")) && told.includes(opening("label.archived_copy"));
    assert.ok(isStated !== told.includes(words["source.address_untold"]), told);
  }
});

test("evidence for a claim that a withheld source's words cut against is not said to support the source", () => {
  const letter = unnamed(digest("a letter"));
  const page = (role: "supports" | "cuts_against", beside: "supports" | "cuts_against") => {
    const [first, ...rest] = finding().legs;
    assert.ok(first !== undefined);
    const own = facts({ independentOf: [0] });
    const leg = contentLeg(letter.sha256, letter.document, "There was a vote.", { role, facts: own });
    const chain = [finding({ legs: [{ ...first, role: beside } as CaseLeg, ...rest, leg] })];
    return section(editionOf(caseOf({ chain, materials: [...caseOf().materials, letter] })), "materials");
  };
  const [supported, by] = [words["source.supported_by_nothing"], opening("source.supported")];
  for (const same of ["supports", "cuts_against"] as const) assert.ok(page(same, same).includes(by), same);
  for (const [role, beside] of [
    ["cuts_against", "supports"],
    ["supports", "cuts_against"],
  ] as const)
    assert.ok(page(role, beside).includes(supported), role);
});

// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:31kwke — Attribution level
test("the fixed words say the rules as they stand of a source not named", () => {
  assert.ok(!words["inert.uncorroborated"].includes("lowest grade"));
  assert.ok(words["inert.uncorroborated"].includes("vouches and whose document nothing shows to be genuine"));
  assert.ok(
    words["label.meaning_capture"].includes("not named and nothing independent shows the document to be genuine"),
  );
});

// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
test("a determination and an outcome say what is not established, not shown or not carried, and never leave it to be missed", () => {
  const page = (one: CaseDocument, name: string) => section(editionOf(one), name);
  const every = everyForm();
  const judgedPage = page(every, "determinations");
  for (const key of ["determination.no_strength", "determination.done_not_shown", "shown.not_carried"] as const)
    assert.ok(judgedPage.includes(words[key]), key);
  const unstated = words["determination.cause_not_established"];
  assert.ok(!judgedPage.includes(unstated));
  assert.ok(unstated.includes("cause not established"));
  // Where nothing was found noncompliant there is no cause to say that of.
  const [breach, kept] = every.determinations;
  assert.ok(breach !== undefined && kept !== undefined);
  const silent = { ...breach, cause: "not_established" } as const;
  assert.ok(page(caseOf({ determinations: [silent] }), "determinations").includes(unstated));
  assert.ok(!page(caseOf({ determinations: [kept] }), "determinations").includes(unstated));
  const [first] = every.determinations[0]?.norms ?? [];
  assert.ok(first !== undefined);
  // Which breach was addressed is said by the act and the norm, so that a reader need not go looking.
  const came = page(every, "outcomes");
  for (const said of ["The Port Board", "It approved the harbor lease", first.title])
    assert.ok(came.includes(said), said);
  // One norm may be judged by two of its portions, and the page says which of the breaches is meant.
  const parts = [
    { ...first, portion: "section 1" },
    { ...first, portion: "section 9" },
  ];
  const ofPart = (norm: number): string => {
    const outcome = harmAddressed({ breach: { determination: 0, norm } });
    return page(caseOf({ determinations: [{ ...breach, norms: parts }], outcomes: [outcome] }), "outcomes");
  };
  assert.ok(ofPart(0).includes("section 1") && !ofPart(0).includes("section 9"));
  assert.ok(ofPart(1).includes("section 9") && !ofPart(1).includes("section 1"));
  // Nothing in the dates given shows that the cure came after the breach, and the page doesn't leave that unsaid.
  const unshown = words["outcome.order_not_shown"];
  assert.ok(came.includes(unshown));
  const when = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
  const shown = caseOf({
    determinations: [
      { ...breach, act: { ...breach.act, when: when("2024-03-03") } },
      { ...kept, act: { ...kept.act, when: when("2024-05-05") } },
    ],
    outcomes: every.outcomes,
  });
  assert.ok(!page(shown, "outcomes").includes(unshown));
});

// canon:vdjs5z — Bias debt marks the work and never blocks it
test("a finding concluded under another declared bias, or where that cannot be told, says so", () => {
  const on = (concludedUnder: "in_force" | "another" | "undetermined") => {
    const doc = caseOf({ chain: [finding({ concludedUnder })] });
    const page = section(editionOf(doc), "findings");
    return (["concluded.another", "concluded.undetermined"] as const).filter((key) => page.includes(words[key]));
  };
  assert.deepEqual(on("in_force"), []);
  assert.deepEqual(on("another"), ["concluded.another"]);
  assert.deepEqual(on("undetermined"), ["concluded.undetermined"]);
});
