// The signed text: what is written is what is read, and nothing else is.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { FrozenStrength } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  CASE_LIMITS,
  type CaseDocument,
  caseEvidence,
  checkCaseDocument,
  checkSentences,
  fixedWords,
  readCaseDocument,
  writeCaseDocument,
  writeCompleteEdition,
  writeFinding,
} from "../contract.ts";
import {
  ANA,
  caseOf,
  DELETED,
  day,
  digest,
  everyForm,
  facts,
  finding,
  instant,
  processorTime,
  said,
  target,
  withFacts,
} from "./support.ts";

const refusal = (text: string): [string, string | null] => {
  const read = readCaseDocument(text);
  if (read.ok) assert.fail("it was read");
  return [read.code, read.at];
};
type Facts = Record<string, unknown>;
/** Where a case is refused once its facts are changed at a path. */
const malformedAt = (change: (facts: never) => void, doc: CaseDocument = everyForm()): string | null => {
  const [code, at] = refusal(withFacts(doc, change as (facts: Facts) => void));
  assert.equal(code, "case_malformed");
  return at;
};

// canon:pmnrez — An older case document is read in the form it was signed in
test("a case is read back as it was written, whichever of the format's forms it uses, and written again to the same bytes", () => {
  for (const doc of [caseOf(), everyForm()]) {
    const text = writeCaseDocument(doc);
    const read = readCaseDocument(text);
    if (!read.ok) assert.fail(`refused with ${read.code} at ${read.at}`);
    assert.deepEqual(read.value, doc);
    assert.equal(writeCaseDocument(read.value), text);
  }
});

test("the same facts give the same bytes in whatever order an object holds them", () => {
  const turned = (value: unknown): unknown =>
    Array.isArray(value)
      ? value.map(turned)
      : typeof value === "object" && value !== null
        ? Object.fromEntries(
            Object.entries(value)
              .reverse()
              .map(([name, one]) => [name, turned(one)]),
          )
        : value;
  assert.equal(writeCaseDocument(turned(everyForm()) as CaseDocument), writeCaseDocument(everyForm()));
});

// canon:wft8ra — Verification is mechanical
test("a page that is not the one its facts write is refused, wherever it was changed", () => {
  const text = writeCaseDocument(caseOf());
  for (const changed of [
    text.replace("The harbor lease", "The harbor sale"),
    text.replace("\n## ", "\n\n## "),
    text.slice(0, -1),
    text.replace("harbor-watch\n", "harbor-watch \n"),
  ])
    assert.deepEqual(refusal(changed), ["case_page_differs", null]);
  // Facts changed beneath an unchanged page are no better.
  assert.equal(
    refusal(withFacts(caseOf(), (facts) => Object.assign(facts, { title: "Another" })))[0],
    "case_page_differs",
  );
  // The same facts in another spelling are other bytes.
  assert.equal(
    refusal(`${text.slice(0, text.lastIndexOf("\n{") + 1)}${JSON.stringify(caseOf())}\n`)[0],
    "case_page_differs",
  );
});

// canon:pmnrez — An older case document is read in the form it was signed in
test("a text that names another format is refused by that name, and one that names none by none", () => {
  const text = writeCaseDocument(caseOf());
  assert.deepEqual(refusal(text.replace(CASE_FORMAT, "civicsmith-case/2")), [
    "case_format_unknown",
    "civicsmith-case/2",
  ]);
  for (const none of ["", "\n", "{}", "# A page", ` ${text}`])
    assert.deepEqual(refusal(none), ["case_format_unknown", null]);
  // The two places that name the format agree.
  assert.equal(
    malformedAt((facts: Facts) => Object.assign(facts, { format: "civicsmith-case/2" })),
    "format",
  );
});

test("a text past a bound is refused by the bound's name before it is read", () => {
  const deep = (levels: number): string => `${CASE_FORMAT}\n${"[".repeat(levels)}${"]".repeat(levels)}\n`;
  assert.deepEqual(refusal(deep(CASE_LIMITS.nesting + 1)), ["case_too_large", "nesting"]);
  assert.equal(refusal(deep(CASE_LIMITS.nesting))[0], "case_malformed");
  // Brackets inside a text nest nothing.
  const bracketed = caseOf({ title: `${"[".repeat(100)}"\\` });
  assert.equal(readCaseDocument(writeCaseDocument(bracketed)).ok, true);

  const filled = (length: number, letter: string): string => `${CASE_FORMAT}\n${letter.repeat(length)}`;
  assert.deepEqual(refusal(filled(CASE_LIMITS.documentBytes, "x")), ["case_too_large", "documentBytes"]);
  // The bound is of bytes, and one letter may be three.
  assert.deepEqual(refusal(filled(CASE_LIMITS.documentBytes / 2, "\u2192")), ["case_too_large", "documentBytes"]);
  assert.equal(refusal(filled(CASE_LIMITS.documentBytes / 2, "x"))[0], "case_malformed");
});

test("facts that are none, or lack a field, or have one of another type or one no case has, are refused at its path", () => {
  assert.deepEqual(refusal(`${CASE_FORMAT}\nnot facts\n`), ["case_malformed", null]);
  assert.deepEqual(refusal(`${CASE_FORMAT}\n[]\n`), ["case_malformed", null]);
  type Change = [string, (facts: never) => void];
  const at = (path: string): Change => {
    const steps = path.replace(/\[(\d+)\]/g, ".$1").split(".");
    const last = steps.pop() as string;
    return [
      path,
      (facts: Facts) => {
        let place: Facts = facts;
        for (const step of steps) place = place[step] as Facts;
        assert.ok(Object.hasOwn(place, last), path);
        if (Array.isArray(place)) (place as unknown[])[Number(last)] = 7;
        else delete place[last];
      },
    ];
  };
  const paths = [
    "title",
    "team.slug",
    "case",
    "lens",
    "searched.levels.internet",
    "statements.acknowledgment",
    "account[0].cites[0]",
    "account[0].as",
    "chain[0].legs[2].passages[0].extent",
    "chain[0].legs[2].version",
    "chain[0].legs[5].target",
    "chain[0].legs[7].published",
    "chain[0].legs[8].accepted.recreated",
    "chain[0].grounds[0].assertedBy",
    "chain[0].falsifier.acceptedAt",
    "materials[0].custody[0].at",
    "materials[2].custody[0].day",
    "materials[3].travels.pixels",
    "calculations[0].settings.calendar.years",
    "calculations[1].results.steps[1].apart[0].side",
    "calculations[2].workbook.bindings[0].agreed",
    "calculations[2].workbook.recompute.engine",
    "calculations[0].kind",
    "calculations[3].methodNote.steps",
    "calculations[3].workbook.checks[0].outcome",
    "chain[0].againstOffice.cause",
    "chain[0].legs[9].standard.binding.answer",
    "materials[6].travels.howToRead",
    "stakes.matter",
    "risk",
    "actions[3].when",
    "previous.findings[1].claim.withheldBy.entry",
    "timeline.weDid[0].source",
    "contradictions[0].sides[1]",
    "contradictions[0].standing",
    "contradictions[1].acknowledged.at",
    "contradictions[2].acknowledged.by",
    "ties[0].signs",
    "previous.findings[0].strength.testimony",
  ];
  for (const [path, change] of paths.map(at)) assert.equal(malformedAt(change), path);
  assert.equal(
    malformedAt((facts: Facts) => Object.assign(facts, { summary: "" })),
    "summary",
  );
  assert.equal(
    malformedAt((facts: { materials: Facts[] }) => Object.assign(facts.materials[0] as Facts, { note: 1 })),
    "materials[0].note",
  );
});

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:kz6rn4 — The disclosure is stated and attributed
test("a contradiction with a record not shown has one side and nothing of the other, and any other standing has both", () => {
  const change = (item: number, over: Facts) =>
    malformedAt((facts: { contradictions: Facts[] }) => Object.assign(facts.contradictions[item] as Facts, over));
  const { contradictions } = everyForm();
  const [explained, , notShown] = contradictions;
  assert.equal(change(2, { sides: explained?.sides }), "contradictions[2].sides");
  assert.equal(change(2, { question: "INQ-2026-0009-hidden" }), "contradictions[2].question");
  for (const standing of ["in_tension", "explained", "held_irreconcilable"])
    assert.equal(change(0, { standing, sides: notShown?.sides }), "contradictions[0].sides", standing);
  assert.equal(change(0, { standing: "resolved" }), "contradictions[0].standing");
  // Only the standing says that a side is not shown. A second side is never marked so.
  assert.equal(change(0, { sides: [explained?.sides[0], { notShown: true }] }), "contradictions[0].sides[1].at");
});

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
test("a version of a method that is not held is refused as that, by where it is named, before the rest is judged", () => {
  type Doc = { method: Facts; calculations: Facts[] };
  const later = (change: (facts: Doc) => void) =>
    readCaseDocument(withFacts(everyForm(), change as unknown as (facts: Facts) => void));
  for (const [at, version, change] of [
    [
      "method.grading",
      "civicsmith-grading/2",
      ({ method }) => Object.assign(method, { grading: "civicsmith-grading/2" }),
    ],
    ["method.checks", "civicsmith-checks/9", ({ method }) => Object.assign(method, { checks: "civicsmith-checks/9" })],
    [
      "calculations[2].method",
      "bio-calc/2",
      ({ calculations }) => Object.assign(calculations[2] as Facts, { method: "bio-calc/2" }),
    ],
  ] as [string, string, (facts: Doc) => void][]) {
    const refused = { ok: false, code: "case_method_unknown", at, version };
    assert.deepEqual(later(change), refused);
    // A later method may come with forms this one lacks.
    assert.deepEqual(
      later((facts) => {
        change(facts);
        Object.assign(facts, { title: 7, more: true });
      }),
      refused,
    );
  }
  // What has no version's form names none.
  for (const grading of ["the best one", 2, null])
    assert.equal(
      malformedAt((facts: Doc) => Object.assign(facts.method, { grading })),
      "method.grading",
    );
});

test("a value of the right type and the wrong form is refused at its path", () => {
  type Doc = { [K in keyof CaseDocument]: never } & Record<string, never>;
  const changes: [string, (facts: Doc) => void][] = [
    ["edition", (facts) => Object.assign(facts, { edition: 0 })],
    ["case", (facts) => Object.assign(facts, { case: "INQ-2026-0001-x" })],
    // A project's id tells nothing of the project, not even which it was in order.
    ...["PROJ-2026-0001", "PROJ-2026-4k7m2p9qa3xtn6bw-harbor-lease", "CASE-2026-4k7m2p9qa3xtn6bw"].map(
      (project): [string, (facts: Doc) => void] => ["project", (facts) => Object.assign(facts, { project })],
    ),
    ["preparedAt", (facts) => Object.assign(facts, { preparedAt: "2026-02-30T10:00:00Z" })],
    ["bar.capture", (facts) => Object.assign(facts["bar"], { capture: "D" })],
    ["bar.connection", (facts) => Object.assign(facts["bar"], { connection: null })],
    ["chain[0].key", (facts) => Object.assign(facts["chain"][0], { key: "../lease" })],
    ["chain[1].key", (facts) => Object.assign(facts["chain"][1], { key: "lease" })],
    [
      "materials[1].sha256",
      (facts) => Object.assign(facts["materials"][1], { sha256: everyForm().materials[0]?.sha256 }),
    ],
    [
      "timeline.theyDid[0].when.value",
      (facts) => Object.assign(facts["timeline"]["theyDid"][0]["when"], { value: "2024-02-30" }),
    ],
    [
      "timeline.weDid[0].when.value",
      (facts) => Object.assign(facts["timeline"]["weDid"][0]["when"], { value: "2024-04-01T25:00" }),
    ],
    [
      "chain[0].legs[2].passages[0].extent",
      (facts) => Object.assign(facts["chain"][0]["legs"][2]["passages"][0]["extent"], { colour: 1 }),
    ],
    [
      "chain[0].legs[0].target.address",
      (facts) => Object.assign(facts["chain"][0]["legs"][0]["target"], { address: "ABC" }),
    ],
    ["team.name", (facts) => Object.assign(facts["team"], { name: "Harbor Watch" })],
    ["calculations[0].period.value", (facts) => Object.assign(facts["calculations"][0]["period"], { value: "soon" })],
    ["calculations[0].period", (facts) => Object.assign(facts["calculations"][0], { period: null })],
    [
      "calculations[0].terms.measuresOn.value",
      (facts) => Object.assign(facts["calculations"][0]["terms"]["measuresOn"], { value: "2024-02-30" }),
    ],
    [
      "calculations[0].moneyFacts.withdrawn",
      (facts) => Object.assign(facts["calculations"][0]["moneyFacts"], { withdrawn: -1 }),
    ],
    // No money fact is tied to a workbook's cells.
    ["calculations[2].moneyFacts", (facts) => Object.assign(facts["calculations"][2], { moneyFacts: null })],
    ["calculations[0].recipe", (facts) => Object.assign(facts["calculations"][0]["recipe"], { output: "none" })],
    // A recipe and a workbook are two engines, and one calculation has one.
    ["calculations[0].workbook", (facts) => Object.assign(facts["calculations"][0], { recipe: null })],
    [
      "calculations[0].settings.calendar.years[0].closed[1]",
      (facts) =>
        Object.assign(facts["calculations"][0]["settings"]["calendar"]["years"][0], {
          closed: ["2024-01-01", "2023-01-02"],
        }),
    ],
    [
      "calculations[0].results.output.value",
      (facts) => Object.assign(facts["calculations"][0]["results"]["output"], { value: { value: "1", sign: "+" } }),
    ],
    [
      "calculations[1].results.output.rows[1]",
      (facts) => Object.assign(facts["calculations"][1]["results"]["output"], { rows: [["a", null], ["b"]] }),
    ],
    // A cell, a range and a sheet are named as a spreadsheet program names them.
    ...(
      [
        ["bindings[0].range", "nonsense"],
        ["bindings[0].range", "B2:"],
        ["bindings[0].inputRange", ""],
        ["bindings[0].sheet", ""],
        ["results[0].cell", "B2:B3"],
      ] as const
    ).map(([at, value]): [string, (facts: Doc) => void] => [
      `calculations[2].workbook.${at}`,
      (facts) => {
        const [list, field] = at.split("[0].") as [string, string];
        Object.assign(facts["calculations"][2]["workbook"][list][0], { [field]: value });
      },
    ]),
    [
      "calculations[0].settings.calendar.weekend[1]",
      (facts) => Object.assign(facts["calculations"][0]["settings"]["calendar"], { weekend: ["sat", "Sunday"] }),
    ],
    // What is not carried is given no digest, and a figure that is carried is stated.
    [
      "calculations[1].inputs[0].sha256",
      (facts) => Object.assign(facts["calculations"][1]["inputs"][0], { sha256: "a".repeat(64) }),
    ],
    [
      "calculations[2].inputs[1].figure",
      (facts) => Object.assign(facts["calculations"][2]["inputs"][1], { figure: null }),
    ],
    ["actions[0].reason", (facts) => Object.assign(facts["actions"][0], { reason: "Because" })],
    ["materials[6].travels.access", (facts) => Object.assign(facts["materials"][6]["travels"], { access: "free" })],
    // What a leg states beside its target is that of the target's kind.
    ["chain[0].legs[5].passages", (facts) => Object.assign(facts["chain"][0]["legs"][5], { passages: [] })],
  ];
  for (const [path, change] of changes) assert.equal(malformedAt(change), path);
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("a grading fact that is missing or not of its type is refused, so the method never reads one", () => {
  type Leg = { facts: Facts & { own: Facts; applied: Facts[] } };
  const onFacts = (change: (leg: Leg) => void) => (facts: { chain: { legs: Leg[] }[] }) =>
    change(facts.chain[0]?.legs[3] as Leg);
  const changes: [string, (leg: Leg) => void][] = [
    ["hunch", ({ facts }) => delete facts["hunch"]],
    ["hunch", ({ facts }) => Object.assign(facts, { hunch: "no" })],
    ["own.capture", ({ facts }) => delete facts.own["capture"]],
    ["own.capture[0].letter", ({ facts }) => Object.assign(facts.own, { capture: [{ kind: "edge", letter: "E" }] })],
    ["own.capture[0].kind", ({ facts }) => Object.assign(facts.own, { capture: [{ kind: "guess", letter: "A" }] })],
    ["independentOf[0]", ({ facts }) => Object.assign(facts, { independentOf: [-1] })],
    ["applied[0].effect.to", ({ facts }) => delete (facts.applied[0]?.["effect"] as Facts)["to"]],
    ["applied[0].effect.did", ({ facts }) => Object.assign(facts.applied[0] as Facts, { effect: { did: "raised" } })],
  ];
  for (const [path, change] of changes) assert.equal(malformedAt(onFacts(change)), `chain[0].legs[3].facts.${path}`);
  const graded: FrozenStrength["capture"] = { state: "unrated", letter: null };
  assert.equal(
    malformedAt((facts: { findings: { strength: Facts }[] }) =>
      Object.assign(facts.findings[0]?.strength as Facts, { capture: { ...graded, letter: "A" } }),
    ),
    "findings[0].strength.capture.letter",
  );
});

// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
test("a withheld source with an address or the time of anything its document states, and a signature beside a member not credited by name, are refused", () => {
  type Doc = { materials: (Facts & { attestations: Facts[]; custody: Facts[]; source: Facts })[] };
  assert.equal(
    malformedAt((facts: Doc) => Object.assign(facts.materials[2] as Facts, { origin: "https://a.example" })),
    "materials[2].origin",
  );
  assert.equal(
    malformedAt((facts: Doc) => Object.assign(facts.materials[2] as Facts, { archivedCopy: "x" })),
    "materials[2].archivedCopy",
  );
  // canon:bas156 — Published case
  assert.equal(
    malformedAt((facts: Doc) => Object.assign(facts.materials[2]?.custody[0] as Facts, { at: null })),
    "materials[2].custody[0].at",
  );
  for (const place of [0, 1, 2]) {
    const attested = (day: object) => (facts: Doc) => {
      const { day: _, ...rest } = facts.materials[2]?.attestations[place] as Facts;
      (facts.materials[2] as Doc["materials"][0]).attestations[place] = { ...rest, ...day };
    };
    assert.equal(malformedAt(attested({ at: instant() })), `materials[2].attestations[${place}].day`);
    assert.equal(malformedAt(attested({ day: instant() })), `materials[2].attestations[${place}].day`);
    assert.equal(
      malformedAt(attested({ day: "2024-04-10", at: instant() })),
      `materials[2].attestations[${place}].at`,
      "beside its day, the instant is refused",
    );
  }
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  const change = (over: object) => malformedAt((facts: Doc) => Object.assign(facts.materials[2] as Facts, over));
  const archive = { by: "archive", locator: "https://archive.example/1", day: "2024-04-12" };
  assert.equal(change({ attestations: [archive] }), "materials[2].attestations[0].by", "its address tells the time");
  assert.equal(change({ earlierTimestamp: "held" }), "materials[2].earlierTimestamp");
  assert.equal(change({ earlierTimestamp: undefined }), "materials[2].earlierTimestamp");
  assert.equal(change({ is: "document" }), "materials[2].is", "what this team fetched has the site for its source");
  const onNamed = (facts: Doc) => Object.assign(facts.materials[0] as Facts, { earlierTimestamp: "none" });
  assert.equal(malformedAt(onNamed), "materials[0].earlierTimestamp");
  const undetermined = { undetermined: true, basis: "No name is on it" };
  for (const [when, at] of [
    [{ asOf: instant() }, "day"],
    [{ day: "2024-04-10", asOf: instant() }, "asOf"],
  ] as const)
    assert.equal(
      malformedAt((facts: Doc) => Object.assign(facts.materials[2] as Facts, { author: { ...undetermined, ...when } })),
      `materials[2].author.${at}`,
    );
  for (const day of ["2024-04-09T10:00:00Z", "2024-04-31"])
    assert.equal(
      malformedAt((facts: Doc) =>
        Object.assign(facts.materials[2]?.source as Facts, { receipts: [{ fingerprint: "0".repeat(64), day }] }),
      ),
      "materials[2].source.receipts[0].day",
    );
  for (const credit of [{ level: "team" }, { level: "cover", name: "Heron" }])
    assert.equal(
      malformedAt((facts: Doc) => Object.assign(facts.materials[5]?.attestations[0] as Facts, { credit })),
      "materials[5].attestations[0].signed",
    );
  assert.equal(
    malformedAt((facts: Doc) => Object.assign(facts.materials[5] as Facts, { attestations: [] })),
    "materials[5].attestations[0]",
  );
});

// canon:4qwpn4 — Case document
test("no text of a case can pass for the page's own lines, and nothing in one is hidden", () => {
  const words = fixedWords(CASE_FORMAT);
  const forged = `Nothing.\n## ${words["section.strength"]}\n\n- ${words["role.relied_on"]}\r\u2028# The end`;
  const doc = caseOf({ account: [said(forged)], title: forged, comments: [{ by: ANA, at: instant(), text: forged }] });
  const text = writeCaseDocument(doc);
  const lines = text.split("\n");
  assert.equal(lines.filter((line) => line === `## ${words["section.strength"]}`).length, 1);
  assert.equal(lines.filter((line) => line.startsWith("# ")).length, 1);
  assert.equal(readCaseDocument(text).ok, true);

  const hidden = writeCaseDocument(caseOf({ title: "A\u202eB\u0000C\ud800" }));
  assert.ok(hidden.includes("# A\\u{202e}B\\u{0000}C\\u{d800}\n"));
  assert.equal(readCaseDocument(hidden).ok, true);
});

// canon:4qwpn4 — Case document
test("every character that is not seen, or that turns what follows it, is written out by its number in both forms", () => {
  const hidden = [
    ..."\u0000\u007f\u00ad\u034f\u061c\u115f\u180e\u200b\u200c\u200d\u200e\u200f\u202a\u202e\u2060\u2064\u2066\u206f\u2800\u3164",
    ..."\ufe00\ufe0f\ufeff\uffa0\ufff9\u{1d173}\u{e0001}\u{e0041}\u{e007f}\u{e0100}\u{e01ef}",
  ];
  for (const one of hidden) {
    const doc = caseOf({ title: `A${one}B` });
    const shown = `A\\u{${one.codePointAt(0)?.toString(16).padStart(4, "0")}}B`;
    const text = writeCaseDocument(doc);
    // The facts beneath the page hold the character itself.
    assert.ok(text.includes(`# ${shown}\n`), shown);
    const html = writeCompleteEdition(doc, digest("x"), [], null);
    assert.ok(html.includes(`<h1>${shown}</h1>`), shown);
    assert.ok(!html.includes(one), shown);
    assert.equal(readCaseDocument(text).ok, true);
  }
  // What is seen is left as it is, whatever its script.
  for (const title of ["Zoë Łuk", "中文", "עברית", "नमस्ते", "\u{1f600}", "a\u00a0b"])
    assert.ok(writeCaseDocument(caseOf({ title })).includes(`# ${title}\n`), title);
});

// canon:kjhgd2 — Every edition after the first states what changed in it, and why
test("what a first edition states of a change is on its page, and one that states none has no such section", () => {
  const heading = `## ${fixedWords(CASE_FORMAT)["section.what_changed"]}`;
  assert.ok(!writeCaseDocument(caseOf()).includes(heading));
  const { statements } = caseOf();
  const changed = caseOf({ statements: { ...statements, what_changed: [said("We added a memo.", { cites: [] })] } });
  const { previous } = everyForm();
  assert.ok(previous !== null && "findings" in previous);
  for (const [doc, words] of [
    [changed, "- We added a memo."],
    [caseOf({ previous }), `- Claim: ${previous.findings[0]?.claim}`],
  ] as const) {
    const page = writeCaseDocument(doc);
    assert.ok(page.includes(heading) && page.includes(`\n${words}`), words);
    assert.ok(writeCompleteEdition(doc, digest("x"), [], null).includes('<section id="what_changed">'));
  }
});

// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
test("an edition whose predecessor was deleted says that it was published and deleted, and where that is said, and is read back", () => {
  const before = { edition: 1, document: digest("edition one"), deletedBy: DELETED };
  const doc = caseOf({ edition: 2, previous: before });
  const text = writeCaseDocument(doc);
  assert.deepEqual(readCaseDocument(text), { ok: true, value: doc });
  const words = fixedWords(CASE_FORMAT);
  const says = words["label.edition_deleted"]
    .replace("{edition}", "1")
    .replace("{ground}", words["deleted.court_order"])
    .replace("{entry}", "4")
    .replace("{case}", doc.case)
    .replace("{on}", "2026-09-04")
    .replace("{document}", before.document);
  assert.ok(text.includes(says));
  assert.ok(caseEvidence(doc).of({ to: "previous_edition" })?.texts.includes(says), "a sentence may rest on it");
  // Nothing it said stands beside, since nobody can compare it with anything now.
  for (const over of [{ title: "The lease" }, { findings: [] }, { preparedAt: instant() }])
    assert.equal(
      malformedAt((facts: Facts) => Object.assign(facts["previous"] as Facts, over), doc),
      `previous.${Object.keys(over)[0]}`,
    );
  // It is an entry of this case's own docket, on one of the two grounds there are.
  for (const over of [{ case: "CASE-2025-0007-pier" }, { ground: "regret" }, { on: "2026-09" }])
    assert.equal(
      malformedAt((facts: { previous: { deletedBy: Facts } }) => Object.assign(facts.previous.deletedBy, over), doc),
      `previous.deletedBy.${Object.keys(over)[0]}`,
    );
});

// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
test("a sentence on an edition deleted may give when and on which ground, and a name only where something says it", () => {
  const doc = caseOf({ edition: 2, previous: { edition: 1, document: digest("edition one"), deletedBy: DELETED } });
  const on = (text: string) =>
    checkSentences([said(text, { cites: [{ to: "previous_edition" }] })], caseEvidence(doc)).map(({ code }) => code);
  assert.deepEqual(on("Edition 1 was deleted on September 4, 2026, because a court ordered it."), []);
  assert.deepEqual(on("Edition 1 was deleted on September 5, 2026."), ["sentence_fact_not_cited"]);
  assert.deepEqual(on("Edition 1 was deleted because the Superior Court of Alameda County ordered it."), [
    "sentence_fact_not_cited",
  ]);
});

// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("somebody withheld stands only in material whose source is withheld, which tells when by the day", () => {
  type Doc = { materials: (Facts & { custody: Facts[] })[] };
  const who = { withheld: true, reason: "They fear for their job" };
  for (const [place, author] of [
    [0, true],
    [5, false],
  ] as const) {
    const hop = (facts: Doc) => Object.assign(facts.materials[place]?.custody[0] as Facts, { who });
    assert.equal(malformedAt(hop), `materials[${place}].custody[0].who.named`);
    if (author)
      assert.equal(
        malformedAt((facts: Doc) => Object.assign(facts.materials[place] as Facts, { author: who })),
        `materials[${place}].author.named`,
      );
  }
});

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
test("a derived connection is as of a day, so no hour of it enters a finding's signed text", () => {
  type Doc = { chain: { legs: { target: Facts }[] }[] };
  const at = everyForm().chain[0]?.legs.findIndex(({ target }) => target.kind === "derived_connection") ?? -1;
  const asOf = (said: string) =>
    malformedAt((facts: Doc) => Object.assign(facts.chain[0]?.legs[at]?.target as Facts, { asOf: said }));
  assert.equal(asOf("2024-03-09T14:05:11.123Z"), `chain[0].legs[${at}].target.asOf`);
  assert.equal(asOf("March 2024"), `chain[0].legs[${at}].target.asOf`);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a day stands wherever an instant may, and nothing that is neither", () => {
  const at = (preparedAt: unknown) => malformedAt((facts: Facts) => Object.assign(facts, { preparedAt }), caseOf());
  assert.equal(readCaseDocument(writeCaseDocument(caseOf({ preparedAt: day("2026-09-01") }))).ok, true);
  for (const wrong of ["2026-09-31", "2026-09", "2026-09-01T10:00", { day: "2026-09-01" }, null])
    assert.equal(at(wrong), "preparedAt");
});

// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
test("an account that relays an unnamed source states every when by the day, and one that relays nobody by no such rule", () => {
  const source = { withheld: true, reason: "They fear for their job", knows: { words: "They were there" } };
  const [hop, vouched] = [
    { who: "unrecorded", did: "wrote it" },
    { by: "member", knowsSource: true, credit: { level: "team" }, signed: null },
  ];
  const change = (over: object) =>
    refusal(withFacts(everyForm(), (facts) => Object.assign((facts["materials"] as Facts[])[5] as Facts, over)))[1];
  const byDay = {
    source,
    custody: [{ ...hop, day: "2024-03-09" }],
    attestations: [{ ...vouched, day: "2024-03-09" }],
    earlierTimestamp: "none",
  };
  assert.equal(change(byDay), null, "only the page is another then");
  assert.equal(change({ ...byDay, custody: [{ ...hop, at: instant() }] }), "materials[5].custody[0].day");
  assert.equal(change({ ...byDay, attestations: [{ ...vouched, at: instant() }] }), "materials[5].attestations[0].day");
  assert.equal(change({ ...byDay, attestations: [{ by: "team" }] }), "materials[5].attestations[0].by");
  assert.equal(change({ ...byDay, source: { ...source, receipts: [] } }), "materials[5].source.receipts");
  assert.equal(change({ source }), "materials[5].custody[0].day");
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  const { knowsSource: _, ...unsaid } = vouched as { knowsSource?: boolean };
  assert.equal(
    change({ ...byDay, attestations: [{ ...unsaid, day: "2024-03-09" }] }),
    "materials[5].attestations[0].knowsSource",
  );
  for (const knows of [undefined, {}, { notSafeToSay: false }])
    assert.match(String(change({ ...byDay, source: { ...source, knows } })), /^materials\[5\]\.source\.knows/);
});

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
test("a case that lists parts drafted by the assistant carries one line that names each, and one that lists none carries no such line", () => {
  const words = fixedWords(CASE_FORMAT);
  const opening = words["machine_drafts"].slice(0, words["machine_drafts"].indexOf("{"));
  const lines = (doc: CaseDocument) =>
    writeCaseDocument(doc)
      .split("\n")
      .filter((line) => line.startsWith(opening));
  assert.deepEqual(lines(caseOf()), []);
  const [line, ...more] = lines(everyForm());
  assert.deepEqual(more, []);
  for (const part of [
    words["part.title"],
    words["statement.says"],
    words["section.account"],
    words["part.finding"].replace("{finding}", "lease"),
  ])
    assert.ok(line?.includes(part), part);
});

test("a case that would fail its checks is written, so an owner sees what is not ready", () => {
  const empty = caseOf({ findings: [], chain: [], materials: [], title: "", account: [], bar: null });
  assert.equal(readCaseDocument(writeCaseDocument(empty)).ok, true);
});

// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
test("a finding's signed text is the same whatever a case says of it, and another when the finding is another", () => {
  const plain = writeFinding(finding(), CASE_FORMAT);
  const every = everyForm().chain[0];
  assert.ok(every);
  const { legs } = every;
  const said = writeFinding(every, CASE_FORMAT);
  const elsewhere = {
    ...every,
    key: "other",
    falsifier: { none: true, acceptedBy: ANA, acceptedAt: instant() } as const,
    grounds: every.grounds.map((ground) => ({ ...ground, assertedBy: { level: "team" } as const })),
    independence: { state: "undetermined", shared: [] } as const,
    appliedToClaim: [],
    dividedFrom: null,
    legs: legs.map((leg) => ({ ...leg, facts: { ...leg.facts, hunch: true, independentOf: [1] } })),
  };
  assert.equal(writeFinding(elsewhere, CASE_FORMAT), said);
  // canon:pmnrez — An older case document is read in the form it was signed in
  assert.ok(said.includes(`"format":"${CASE_FORMAT}"`));
  assert.ok(writeFinding(every, "civicsmith-case/2" as never).includes('"format":"civicsmith-case/2"'));
  for (const hidden of ["Heron", "ana-ruiz", "Pier Watch", "sole owner"]) assert.ok(!said.includes(hidden), hidden);

  const [first] = finding().legs;
  assert.ok(first && "passages" in first);
  for (const other of [
    finding({ claim: "Another" }),
    finding({ againstOffice: everyForm().chain[0]?.againstOffice ?? null }),
    finding({ question: "Another?" }),
    finding({ version: "second" }),
    finding({ falsifier: { stated: "Another" } }),
    finding({ legs: [first] }),
    finding({ legs: [{ ...first, role: "cuts_against" }, ...finding().legs.slice(1)] }),
    finding({ legs: [{ ...first, version: "undetermined" }, ...finding().legs.slice(1)] }),
    finding({ grounds: [{ label: "g", assertedBy: ANA, at: instant(), statement: null }] }),
  ])
    assert.notEqual(writeFinding(other, CASE_FORMAT), plain);
});

test("findings that rest on each other in a long circle are written and read", () => {
  const count = 200;
  const question = (place: number) => `INQ-2026-${String((place % count) + 1).padStart(4, "0")}-link`;
  const chain = Array.from({ length: count }, (_, place) =>
    finding({
      key: `f${place}`,
      inquiry: question(place) as never,
      legs: [
        {
          target: target({ kind: "inquiry", inquiry: question(place + 1) }),
          role: "supports",
          ground: null,
          facts: facts(),
        },
      ],
    }),
  );
  assert.equal(readCaseDocument(writeCaseDocument(caseOf({ chain, findings: [] }))).ok, true);
});

test("a long line of findings is written, read and checked in time that grows with the line", () => {
  const question = (place: number) => `INQ-2026-${String(place + 1).padStart(4, "0")}-link` as never;
  const chain = Array.from({ length: 4_500 }, (_, place) =>
    finding({
      key: `f${place}`,
      inquiry: question(place),
      legs: [
        {
          target: target({ kind: "inquiry", inquiry: question(place + 1) }),
          role: "supports",
          ground: null,
          facts: facts(),
        },
      ],
    }),
  );
  const spent = processorTime();
  const text = writeCaseDocument(caseOf({ chain, findings: [] }));
  const read = readCaseDocument(text);
  assert.ok(read.ok);
  assert.ok(checkCaseDocument(read.value).length > 0);
  // Graded finding by finding, each down the whole line, it takes about a minute.
  assert.ok(spent() < 15_000);
});

// canon:31kwke — Attribution level
// canon:t9bwdt — The record shows handles
test("a member credited by name is named by their handle: what no handle could be is no such credit", () => {
  const by = (name: unknown) =>
    malformedAt((facts: Facts) => Object.assign(facts, { publisher: { level: "name", name } }), caseOf());
  for (const typed of ["Ana Ruiz", "ana ruiz", "Ana", "a", "", "-ana", `a${"b".repeat(41)}`, null])
    assert.equal(by(typed), "publisher.name", String(typed));
  assert.ok(readCaseDocument(writeCaseDocument(caseOf({ publisher: { level: "name", name: "ana-2" } }))).ok);
  assert.ok(readCaseDocument(writeCaseDocument(caseOf({ publisher: { level: "cover", name: "Old Heron" } }))).ok);
});
