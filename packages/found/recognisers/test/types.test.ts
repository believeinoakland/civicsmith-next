// The built-in content types: their order, the view they take every local word from, their changes and connections,
// positions, the calendar's minutes-due date, failed readers, and the staff report's recommendation read whole.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { View } from "@civicsmith/found-jurisdictions";
import {
  type ContentType,
  changeCatalogue,
  contentRegistry,
  contentTypes,
  flattenText,
  type Locate,
  makeLocator,
  type ReadContext,
  type Reading,
  registerContentTypes,
  type SourceRef,
  type Temporal,
  worstSignificance,
} from "../contract.ts";
import {
  calendarHtml,
  EMPTY,
  EVERY_LEVEL,
  HELD,
  LK,
  PA,
  PA_AGENDA,
  PA_BYLAW,
  PA_DIRECTORY,
  PA_MINUTES,
  PA_REPORT,
  PE,
  PE_POLICY,
  PORT_ALDER,
  view,
} from "./fixtures.ts";
import { NOW } from "./support.ts";

const ORDER = [
  "meeting_calendar",
  "meeting_minutes",
  "meeting_agenda",
  "staff_report",
  "regulation",
  "policy",
  "staff_directory",
  "generic",
];
const typeOf = (key: string): ContentType => contentTypes.find((t) => t.key === key) as ContentType;
const rc = (text: string, v: View, extra: Partial<ReadContext> = {}): ReadContext => ({
  text,
  view: v,
  pages: [],
  at: null,
  locate: () => null,
  alsoSatisfies: () => [],
  supplied: null,
  ...extra,
});
const parse = (key: string, text: string, v: View, extra: Partial<ReadContext> = {}): Reading =>
  typeOf(key).parse?.(rc(text, v, extra)) ?? { entities: [] };
const keys = (r: Reading): string[] => r.entities.map((e) => e.key);
const reg = (() => {
  const r = contentRegistry();
  registerContentTypes(r);
  return r;
})();
const classify = (text: string, v: View, extra: object = {}) => reg.classify({ text, view: v, ...extra });
const connections = (r: Reading, v: View, now = NOW) =>
  typeOf("meeting_calendar").connections?.(r, r, { view: v, now, changes: [] }) ?? [];
const minutesDue = (r: Reading, v: View, now = NOW): Temporal | undefined =>
  connections(r, v, now).find(
    (c): c is Temporal => c.connection === "temporal" && c.relation === "minutes_not_yet_published",
  );

// canon:rt43pb — A registry holds one axis's recognizers in order, the first certain match wins, and its fallback is the conservative one
test("the built-in types are listed in their registration order, generic alone the fallback, and the order decides", () => {
  assert.deepEqual(
    contentTypes.map((t) => t.key),
    ORDER,
  );
  assert.deepEqual(
    contentTypes.filter((t) => t.fallback === true).map((t) => t.key),
    ["generic"],
  );
  assert.ok(Object.isFrozen(contentTypes));
  assert.equal(classify(`${PA_MINUTES}\n${PA_AGENDA}`, PA).type.key, "meeting_minutes");
  for (const t of contentTypes) assert.ok(t.parse && t.assess && Number.isInteger(t.version), t.key);
  // registering into a registry adds each once, in order, and nothing the second time
  const r = contentRegistry();
  assert.equal(registerContentTypes(r), 8);
  assert.equal(registerContentTypes(r), 0);
  assert.deepEqual(
    r.all().map((m) => m.key),
    ORDER,
  );
  const r3 = contentRegistry();
  r3.register(contentTypes[0] as ContentType);
  assert.equal(registerContentTypes(r3), 7);
  assert.deepEqual(
    r3.all().map((m) => m.key),
    ORDER,
  );
  assert.equal(reg.classify({ text: "a letter about nothing", view: PA }).type.key, "generic");
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
// canon:rzcxsc — With no jurisdiction profile set, a copy recognizes local documents through every profile it holds
test("every type takes its local words from the view, and a classification with none from every held profile but a test one", () => {
  const lkAgenda = PA_AGENDA.replace(/PA-(\d{3})/g, "LK00$1")
    .replace(/Harbor Commission/g, "Lakemont Council")
    .replace(/Town of Port Alder/g, "City of Lakemont");
  assert.deepEqual(keys(parse("meeting_agenda", PA_AGENDA, PA)), ["PA-101", "PA-102", "PA-103"]);
  assert.deepEqual(keys(parse("meeting_agenda", PA_AGENDA, LK)), []);
  assert.deepEqual(keys(parse("meeting_agenda", lkAgenda, LK)), ["LK00101", "LK00102", "LK00103"]);
  assert.equal(parse("meeting_agenda", PA_AGENDA, PA).body, "Harbor Commission");
  assert.equal(parse("meeting_agenda", PA_AGENDA, LK).body, null);
  assert.deepEqual(keys(parse("meeting_minutes", PA_MINUTES, PA)), ["PA-101", "PA-103"]);
  assert.deepEqual(
    [keys(parse("meeting_minutes", PA_MINUTES, LK)), parse("meeting_minutes", PA_MINUTES, LK).body],
    [[], null],
  );
  assert.deepEqual(keys(parse("staff_report", PA_REPORT, PA)).sort(), [
    "bylaw:2041",
    "file:PA-117",
    "order:1990",
    "pac:4.12",
  ]);
  assert.deepEqual(keys(parse("staff_report", PA_REPORT, LK)), []);
  assert.equal(typeOf("staff_report").detect({ text: PA_REPORT, view: LK }).match, false);
  assert.equal(parse("regulation", PA_BYLAW, PA).instrument, "bylaw");
  assert.deepEqual(keys(parse("regulation", PA_BYLAW, PA)).sort(), ["order:1990", "pac:4.12"]);
  assert.equal(parse("regulation", PA_BYLAW, LK).title, null);
  const code = "4-12 Mooring fees.\n(a)\nFees are set by order.";
  assert.equal(parse("regulation", code, PA).form, "code");
  assert.equal(parse("regulation", code, LK).form, null);
  const p = parse("meeting_calendar", calendarHtml([["7", "Harbor Commission", "3/2/2026"]]), EMPTY);
  assert.deepEqual(
    [minutesDue(p, PA)?.expectedBy, minutesDue(p, LK)?.expectedBy, minutesDue(p, EMPTY)?.expectedBy],
    ["2026-03-12", "2026-04-01", null],
  );
  assert.deepEqual(
    keys(parse("staff_directory", PA_DIRECTORY, PA)),
    keys(parse("staff_directory", PA_DIRECTORY, EMPTY)),
  );
  const R = (supplied: string, v?: View) => {
    const c = reg.classify({ text: supplied, ...(v ? { view: v } : {}) });
    return c.type.key === "meeting_agenda" ? keys(c.type.parse?.(rc(supplied, v ?? HELD)) ?? { entities: [] }) : [];
  };
  const held = PA_AGENDA.replace(/PA-(\d)(\d\d)/g, "26-0$1$2");
  assert.deepEqual(R(held), R(held, HELD));
  assert.deepEqual(keys(parse("meeting_agenda", held, HELD)), ["26-0101", "26-0102", "26-0103"]);
  assert.deepEqual(keys(parse("meeting_agenda", held, EMPTY)), []);
  assert.deepEqual(R(PA_AGENDA.replace(/PA-(\d{3})/g, "M$1/26")), []);
});

test("each type declares how it is watched: the lists by membership, the rest by substance", () => {
  const want: Record<string, string> = {
    meeting_calendar: "membership",
    meeting_agenda: "membership",
    meeting_minutes: "membership",
    staff_directory: "membership",
    staff_report: "substance",
    regulation: "substance",
    policy: "substance",
    generic: "substance",
  };
  for (const t of contentTypes) assert.equal(t.watching, want[t.key], t.key);
});

// canon:j44fan — Change kinds come from one shared catalog
// canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
test("every change a type emits is the catalog's, and meaningful is whether the worst is significant", () => {
  const docs: [string, string, View][] = [
    ["meeting_agenda", PA_AGENDA, PA],
    ["meeting_minutes", PA_MINUTES, PA],
    ["staff_report", PA_REPORT, PA],
    ["regulation", PA_BYLAW, PA],
    ["staff_directory", PA_DIRECTORY, PA],
    [
      "meeting_calendar",
      calendarHtml([
        ["1", "B", "3/3/2026", null, "1"],
        ["2", "C", "3/4/2026"],
      ]),
      PA,
    ],
    ["policy", PE_POLICY, PE],
  ];
  const mutate = (p: Reading): Reading => {
    const b = structuredClone(p) as unknown as { entities: { facts: object }[]; [k: string]: unknown };
    if (b.entities.length) {
      const first = b.entities[0] as { facts: object };
      first.facts = { ...first.facts, outcome: "Rejected", subject: "x" };
      b.entities.pop();
    }
    for (const k of ["title", "recommendation", "number"]) if (b[k]) b[k] = `${b[k]} (changed)`;
    return b as unknown as Reading;
  };
  let n = 0;
  for (const [key, text, v] of docs) {
    const t = typeOf(key);
    const a = parse(key, text, v);
    for (const [x, y] of [
      [a, a],
      [a, mutate(a)],
      [mutate(a), a],
    ] as const) {
      const r = t.assess?.(x, y, { view: v, now: NOW });
      assert.ok(r);
      for (const e of r.changes) assert.equal(e.significance, changeCatalogue[e.type]);
      if (r.meaningful !== null) assert.equal(r.meaningful, worstSignificance(r.changes) === "significant", key);
      else assert.deepEqual(r.changes, []);
      n++;
    }
  }
  assert.ok(n >= 21);
});

test("every connection is referential or temporal, in its own shape", () => {
  const a = parse("meeting_calendar", calendarHtml([["1", "Harbor Commission", "3/2/2026", null, "11"]]), PA);
  const b = parse(
    "meeting_calendar",
    calendarHtml([
      ["1", "Harbor Commission", "3/2/2026", null, "11"],
      ["2", "Select Board", "3/4/2026", null, "21", "22"],
      ["3", "Harbor Commission", "4/2/2026"],
    ]),
    PA,
  );
  const conns = typeOf("meeting_calendar").connections?.(a, b, { now: NOW, view: PA, changes: [] }) ?? [];
  assert.ok(conns.length >= 5);
  for (const c of conns)
    if (c.connection === "referential")
      assert.deepEqual(Object.keys(c).sort(), ["connection", "from", "relation", "to"]);
    else
      assert.deepEqual(
        Object.keys(c)
          .filter((k) => k !== "why")
          .sort(),
        ["at", "connection", "expectedBy", "from", "relation", "to"],
      );
  const rel = new Set(conns.map((c) => `${c.connection}:${c.relation}`));
  for (const x of [
    "referential:is_the_agenda_for",
    "referential:is_the_minutes_of",
    "referential:held_by",
    "temporal:minutes_published_after",
    "temporal:minutes_not_yet_published",
    "temporal:agenda_not_yet_published",
  ])
    assert.ok(rel.has(x), x);
  for (const t of contentTypes)
    if (t.connections && t.key !== "meeting_calendar") assert.fail(`${t.key} derives connections`);
});

test("a type places a reference only where the locator says, once per reference with every occurrence", () => {
  const texts: Record<string, string> = {
    meeting_agenda: PA_AGENDA,
    staff_report: PA_REPORT,
    regulation: PA_BYLAW,
    staff_directory: PA_DIRECTORY,
    meeting_minutes: PA_MINUTES,
  };
  for (const [key, text] of Object.entries(texts)) {
    for (const e of parse(key, text, PA).entities) assert.ok(!("source" in e), key);
    const given = new Map<number, SourceRef>();
    const locate: Locate = (off) => {
      const s: SourceRef = { kind: "pdf-page", ref: null, page: off, rect: null };
      given.set(off, s);
      return s;
    };
    const placed = parse(key, text, PA, { locate });
    assert.ok(placed.entities.length, key);
    for (const e of placed.entities) {
      const src = e.source as SourceRef & { page: number };
      assert.equal(given.get(src.page), src);
      const needle = String(
        e.facts.number ?? e.facts.section ?? e.facts.file ?? e.facts.address ?? e.key,
      ).toLowerCase();
      assert.ok(
        text
          .slice(src.page, src.page + 80)
          .toLowerCase()
          .includes(needle),
        `${key}: ${e.key}`,
      );
      if (e.occurrences) assert.equal(e.occurrences[0], e.source);
    }
    assert.equal(new Set(placed.entities.map((e) => e.key)).size, placed.entities.length);
  }
  const pages = PA_AGENDA.split("Page 1");
  const flat = flattenText({
    pages: pages.map((text, page) => ({ page, text })),
    document: pages.filter(Boolean).join("\n"),
  });
  const r = parse("meeting_agenda", flat.text, PA, { locate: makeLocator(flat.segments) });
  const first = r.entities.find((e) => e.key === "PA-101");
  assert.deepEqual(first?.source, { kind: "pdf-page", ref: null, page: 0, rect: null });
  assert.deepEqual(
    first?.occurrences?.map((s) => (s?.kind === "pdf-page" ? s.page : null)),
    [0, 1],
  );
  assert.ok(!("occurrences" in (r.entities.find((e) => e.key === "PA-102") ?? {})));
});

// ---- where an agenda's items stand ----

/** Each reading of a number in an agenda, in the text's order: the number, the line it opens at and the one it stands on,
 *  and the line at which what follows the last is no longer its own. */
function stretchesOf(lines: readonly string[]) {
  const text = lines.join("\r\n");
  const lineAt = (offset: number | null | undefined): string | null => {
    if (offset === null || offset === undefined) return null;
    assert.ok(offset === 0 || text[offset - 1] === "\n", "an offset is of a line's first character");
    return text.slice(offset).split("\r\n")[0] ?? null;
  };
  const { entities } = parse("meeting_agenda", text, PA);
  return entities
    .flatMap(({ key, stretch, stretchesAgain = [] }) =>
      [stretch, ...stretchesAgain].map((one) => {
        assert.ok(one);
        return { key, one };
      }),
    )
    .sort((a, b) => a.one.keyed - b.one.keyed)
    .map(({ key, one }) => {
      assert.equal(lineAt(one.keyed), key);
      return [key, lineAt(one.opens), ...("ends" in one ? [lineAt(one.ends)] : [])];
    });
}
const subjects = (lines: readonly string[]) =>
  parse("meeting_agenda", lines.join("\n"), PA).entities.map(({ key, facts }) => [key, facts.subject, facts.from]);

test("an agenda's item opens at the label of the one subject read for it, and stands at its number's line", () => {
  assert.deepEqual(
    stretchesOf([
      ...["Call To Order", "PA-101", "View Report"],
      ...["Subject: Docks", "2.1", "PA-102", "View Report"],
      // The value of a label may stand on the line after it.
      ...["Subject:", "Moorings", "From:", "Harbor Master", "2.2", "PA-103"],
    ]),
    [
      ["PA-101", null],
      ["PA-102", "Subject: Docks"],
      ["PA-103", "Subject:"],
    ],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("where the number of an item was not read, no other item opens at its subject, nor takes what follows it", () => {
  const lines = [
    ...["Subject: Docks", "From: Harbor Master", "2.1", "PA-101"],
    ...["Subject: Lost", "From: Clerk", "2.2", "(the number is illegible)", "View Lost Report"],
    ...["Subject: Moorings", "2.3", "PA-102"],
    ...["Subject: Lost too", "2.4", "View Other Report", "Subject: And this"],
  ];
  assert.deepEqual(stretchesOf(lines), [
    ["PA-101", "Subject: Docks"],
    ["PA-102", null, "Subject: Lost too"],
  ]);
  // An item with no subject of its own is told from the one before it by its number, as a page's number is not one.
  const bare = ["Subject: Lost", "2.2", "(illegible)", "Closed Session", "2.3", "PA-101"];
  assert.deepEqual(stretchesOf(bare), [["PA-101", null]]);
  assert.deepEqual(subjects(bare), [["PA-101", null, null]]);
  assert.deepEqual(stretchesOf(["Subject: Docks", "4", "2.1", "PA-101"]), [["PA-101", "Subject: Docks"]]);
  // Nor does a page's number hide the item's.
  assert.deepEqual(stretchesOf(["Subject: Lost", "4", "2.2", "(illegible)", "2.3", "PA-101"]), [["PA-101", null]]);
  for (const page of [[], ["5"]]) {
    const minutes = parse("meeting_minutes", ["2.2", "Subject: Lost", ...page, "2.3", "PA-101"].join("\n"), PA);
    assert.deepEqual(minutes.entities[0]?.facts.subject, null);
  }
  // Its sender may be the lost item's.
  assert.deepEqual(subjects(lines), [
    ["PA-101", "Docks", "Harbor Master"],
    ["PA-102", "Moorings", null],
  ]);
});

test("a number read before takes the subject that stands before it, so that the next item does not", () => {
  const lines = [
    ...["Subject: Docks", "2.1", "PA-101"],
    ...["Subject: Docks, continued", "From: Clerk", "2.2", "PA-101"],
    ...["Closed Session", "PA-102"],
  ];
  assert.deepEqual(stretchesOf(lines), [
    ["PA-101", "Subject: Docks"],
    ["PA-101", "Subject: Docks, continued"],
    ["PA-102", null],
  ]);
  assert.deepEqual(subjects(lines), [
    ["PA-101", "Docks", null],
    ["PA-102", null, null],
  ]);
  const minutes = parse("meeting_minutes", [...lines, "Closed Session", "PA-103"].join("\n"), PA);
  assert.deepEqual(
    minutes.entities.map(({ facts }) => [facts.subject, facts.from, facts.item]),
    [
      ["Docks", null, "2.1"],
      [null, null, null],
      [null, null, null],
    ],
  );
});

test("a label with no value takes no item's number for one", () => {
  const lines = ["Subject:", "PA-101", "Subject: Moorings", "From:", "PA-102", "Closed Session", "PA-103"];
  const want = [
    ["PA-101", null, null],
    ["PA-102", "Moorings", null],
    ["PA-103", null, null],
  ];
  assert.deepEqual(subjects(lines), want);
  assert.deepEqual(
    stretchesOf(lines).map(([key, opens]) => [key, opens]),
    [
      ["PA-101", "Subject:"],
      ["PA-102", "Subject: Moorings"],
      ["PA-103", null],
    ],
  );
  const minutes = parse("meeting_minutes", lines.join("\n"), PA);
  assert.deepEqual(
    minutes.entities.map(({ key, facts }) => [key, facts.subject, facts.from]),
    want,
  );
  // Nor the number an agenda gives the item.
  assert.deepEqual(subjects(["Subject:", "2.1", "PA-101", "Subject: Docks", "From:", "2.2", "PA-102"]), [
    ["PA-101", null, null],
    ["PA-102", "Docks", null],
  ]);
  assert.deepEqual(stretchesOf(["Subject:", "2.2", "(illegible)", "2.3", "PA-101"]), [["PA-101", null]]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a label's value is read past the end of a page, and no line of the page is taken for it", () => {
  const head = ["Harbor Commission", "Agenda - FINAL"];
  const top = [...head, ...head, ...head, "Subject: Docks", "2.1", "PA-101"];
  const page = ["Page 1", "Town of Port Alder", "Harbor Commission", "Meeting Agenda - FINAL", "March 3, 2026"];
  const office = "Office of the Town Recorder";
  const adopt = "Recommendation: Adopt";
  // What stands between the labels of the second item, and its subject and sender.
  const cases: [readonly string[], string | null, string | null][] = [
    [["Subject:", ...page, "Moorings", "From:", ...page, "Clerk", adopt], "Moorings", "Clerk"],
    [["Subject:", "Town of Port Alder", "Moorings"], "Moorings", null],
    // A head that no profile knows, told by its standing elsewhere too.
    [["Draft for review", "Subject:", ...page, "Draft for review", "Moorings"], null, null],
    [["Subject:", ...page, adopt], null, null],
    // The office may be the sender or the page's; it is the sender where nothing else may be.
    [["Subject: Moorings", "From:", office, adopt], "Moorings", office],
    [["Subject: Moorings", "From:", office, ...page, adopt], "Moorings", office],
    [["Subject: Moorings", "From:", "Town of Port Alder", ...page, "Clerk", adopt], "Moorings", null],
  ];
  for (const [between, subject, from] of cases) {
    const said = between.join(" / ");
    assert.deepEqual(subjects([...top, ...between, "2.2", "PA-102"])[1], ["PA-102", subject, from], said);
    const words = [...top, ...between, "2.2", "PA-102"].map((l) => l.replace(/^(Meeting )?Agenda/, "Minutes"));
    const { facts } = parse("meeting_minutes", words.join("\n"), PA).entities[1] ?? {};
    assert.deepEqual([facts?.subject, facts?.from], [subject, from], `minutes: ${said}`);
  }
});

test("a number a sentence breaks around is no item's, and one behind an item's number is", () => {
  assert.deepEqual(
    stretchesOf([
      ...["Subject: Docks", "Recommendation: Rescind what was adopted under file", "PA-201", "and set new fees"],
      ...["As it did for", "PA-201,", "PA-202", "And Others", "2.1", "PA-101", "attachments to follow"],
    ]),
    [["PA-101", "Subject: Docks"]],
  );
  for (const below of ["a fee schedule of 1990", "herein.", "as: follows", "city-wide fees"])
    assert.deepEqual(stretchesOf(["Recommendation: Rescind the file", "PA-201", below]), [], below);
  for (const below of ["a) Staff Report", "ii. Staff Report", "o Staff Report", "https://port-alder.example/1"])
    assert.deepEqual(stretchesOf(["Closed Session", "PA-101", below]), [["PA-101", null]], below);
  assert.deepEqual(stretchesOf(["Subject: Docks", "2.1", "", "PA-101", "see attached report"]), [
    ["PA-101", "Subject: Docks"],
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a number left out that may have been an item's keeps its subject from the next item", () => {
  for (const subject of ["Subject: Docks", "Subject: repair of docks"]) {
    const lines = [subject, "PA-101", "see attached report", "Closed Session", "PA-102"];
    assert.deepEqual(stretchesOf(lines), [["PA-102", null]]);
    assert.deepEqual(subjects(lines), [["PA-102", null, null]]);
  }
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("the calendar's forward-looking connection reads the caller's time", () => {
  const p = parse("meeting_calendar", calendarHtml([["7", "Harbor Commission", "3/2/2026"]]), PA);
  const at = (now: string) => connections(p, PA, now).filter((c) => c.relation === "minutes_not_yet_published");
  assert.equal(at("2026-03-20T12:00:00Z").length, 1);
  assert.equal(at("2026-03-01T12:00:00Z").length, 0);
  assert.deepEqual(at("2026-03-20T12:00:00Z"), at("2026-03-20T12:00:00Z"));
});

test("the minutes-due date is the profile's practice counted by civil time: business days on the profile's own closures", () => {
  const OAKLAND = { locator: "https://oakland.legistar.com/Calendar.aspx" };
  const due = (
    date: string,
    v: View,
    now = "2026-12-20T12:00:00Z",
    body = "Harbor Commission",
    from: Partial<ReadContext> = v === PA || v === EMPTY ? {} : OAKLAND,
  ) => minutesDue(parse("meeting_calendar", calendarHtml([["7", body, date]]), v, from), v, now);
  const BUSINESS = {
    ...structuredClone(PORT_ALDER),
    id: "port-alder-business-test",
    practice: { minutes_due_days: { value: 10, bodies: EVERY_LEVEL, count: "business", basis: "TEST" } },
    weekend: { days: ["sat", "sun"], citation: "Port Alder Code § 1-01", status: "researched", basis: "TEST" },
    holidays: [{ year: 2026, days: [{ date: "2026-03-09", name: "Harbor Day" }], status: "researched", basis: "TEST" }],
  };
  const bv = view(BUSINESS);
  const b = due("3/2/2026", bv);
  assert.deepEqual([b?.expectedBy, b?.why], ["2026-03-17", "minutes_overdue"]);
  assert.equal(due("3/2/2026", bv, "2026-03-17T12:00:00Z")?.why, "minutes_not_yet_due");
  assert.equal(due("3/2/2026", PA)?.expectedBy, "2026-03-12");
  const late = due("12/28/2026", bv, "2027-02-01T12:00:00Z");
  assert.deepEqual([late?.expectedBy, late?.why], [null, "minutes_due_uncounted"]);
  const noWeekend: Record<string, unknown> = { ...structuredClone(BUSINESS), id: "port-alder-noweekend-test" };
  delete noWeekend.weekend;
  assert.deepEqual(
    [due("3/2/2026", view(noWeekend))?.expectedBy, due("3/2/2026", view(noWeekend))?.why],
    [null, "minutes_due_uncounted"],
  );
  assert.equal(due("3/2/2026", EMPTY)?.why, "minutes_due_no_practice");
  // the held first profile's practice on its own holiday list
  assert.deepEqual(
    [due("10/13/2026", HELD)?.expectedBy, due("10/13/2026", HELD)?.why],
    ["2026-10-27", "minutes_overdue"],
  );
  assert.equal(due("11/19/2026", HELD)?.expectedBy, "2026-12-07");
  // which is the City's alone: of its bodies, by name or by the City's own calendar, and of no other's
  const now = "2026-12-20T12:00:00Z";
  for (const [body, from, expected] of [
    ["Oakland City Council", {}, "2026-10-27"],
    ["Life Enrichment Committee", OAKLAND, "2026-10-27"],
    ["Life Enrichment Committee", {}, null],
    ["Life Enrichment Committee", { locator: "https://alamedacounty.legistar.com/Calendar.aspx" }, null],
    ["Alameda County", {}, null],
    ["California State Controller's Office", OAKLAND, null],
  ] as const) {
    const told = due("10/13/2026", HELD, now, body, from);
    assert.deepEqual(
      [told?.expectedBy, told?.why],
      [expected, expected === null ? "minutes_due_no_practice" : "minutes_overdue"],
      body,
    );
  }
  const unnamed = structuredClone(HELD) as unknown as { practice: { minutes_due_days: { closures?: string } } };
  delete unnamed.practice.minutes_due_days.closures;
  assert.equal(due("10/13/2026", unnamed as unknown as View)?.expectedBy, null);
});

test("every type is read under a profile that is not the first, and the first profile's shapes are not read without it", () => {
  assert.equal(parse("meeting_minutes", PA_MINUTES, PA).entities[0]?.facts.outcome, "Approved");
  assert.match(String(parse("staff_report", PA_REPORT, PA).recommendation), /^Adopt Bylaw No\. 2041/);
  assert.equal(parse("staff_directory", PA_DIRECTORY, PA).entities.length, 6);
  assert.equal(
    parse("meeting_calendar", calendarHtml([["5", "Harbor Commission", "3/3/2026"]]), PA).entities[0]?.facts.body,
    "Harbor Commission",
  );
  assert.deepEqual(parse("generic", "x", PA), { entities: [] });
  const texts: Record<string, string> = {
    meeting_agenda: PA_AGENDA,
    meeting_minutes: PA_MINUTES,
    staff_report: PA_REPORT,
    regulation: PA_BYLAW,
    staff_directory: PA_DIRECTORY,
    generic: "x",
    meeting_calendar: calendarHtml([["5", "B", "3/3/2026", null, "9"]]),
    policy: PE_POLICY,
  };
  for (const t of contentTypes)
    assert.equal(
      classify(texts[t.key] ?? "", t.key === "policy" ? PE : PA, { locator: "https://r.test/Calendar.aspx" }).type.key,
      t.key,
    );
  const heldShaped = PA_AGENDA.replace(/PA-(\d)(\d\d)/g, "26-0$1$2");
  for (const v of [PA, EMPTY]) assert.deepEqual(keys(parse("meeting_agenda", heldShaped, v)), []);
  const cites = "Staff recommends amending O.M.C. Section 8.28 per Ordinance No. 13314 C.M.S. and file 26-0910.";
  assert.deepEqual(keys(parse("staff_report", cites, PA)), []);
  assert.deepEqual(keys(parse("regulation", `${cites} DOES ORDAIN`, EMPTY)), []);
  assert.equal(parse("regulation", "2.20.030 - Definitions.\nA.\nText.", PA).form, null);
});

// canon:t5wfrr — A recognizer that is not certain declines to narrow, and the conservative default applies
test("an unrecognized document is never assumed unchanged, and an instrument short of its caption is only likely", () => {
  const r = typeOf("generic").assess?.({ entities: [] }, { entities: [] }, { view: PA, now: NOW });
  assert.notEqual(r?.meaningful, false);
  const likely = classify("The Select Board DOES HEREBY RESOLVE that the harbor opens.", PA);
  assert.deepEqual([likely.type.key, likely.confidence], ["regulation", "likely"]);
  const none = classify("a letter about nothing in particular", PA);
  assert.deepEqual([none.type.key, none.confidence], ["generic", "none"]);
});

test("a reading that found nothing is a failed reader, and no mass removal is reported from one", () => {
  for (const [key, good] of [
    ["meeting_agenda", PA_AGENDA],
    ["meeting_minutes", PA_MINUTES],
    ["staff_report", PA_REPORT],
    ["regulation", PA_BYLAW],
    ["staff_directory", PA_DIRECTORY],
  ] as const) {
    const t = typeOf(key);
    const a = parse(key, good, PA);
    const b = parse(key, "nothing", PA);
    for (const [x, y] of [
      [a, b],
      [b, a],
      [b, b],
    ] as const) {
      const m = t.assess?.(x, y, { view: PA, now: NOW });
      assert.deepEqual([m?.meaningful, m?.changes], [null, []], key);
    }
  }
  const full = parse(
    "meeting_calendar",
    calendarHtml([
      ["1", "B", "3/3/2026"],
      ["2", "C", "3/4/2026"],
    ]),
    PA,
  );
  const empty = parse("meeting_calendar", calendarHtml([]), PA);
  const m = typeOf("meeting_calendar").assess?.(full, empty, { view: PA, now: NOW });
  assert.deepEqual([m?.meaningful, m?.changes, m?.why], [null, [], "calendar_unread"]);
});

test("every no says which no", () => {
  assert.equal(parse("regulation", "DOES ORDAIN", PA).numberWhy, "no_own_caption");
  assert.equal(parse("regulation", PA_BYLAW, PA).numberWhy, "proposed_no_number");
  assert.equal(parse("regulation", "nothing", PA).formWhy, "no_law_form");
  assert.equal(parse("regulation", "DOES ORDAIN", PA).sectionsWhy, "no_instrument_heading");
  assert.equal(parse("meeting_agenda", PA_AGENDA, EMPTY).referencesWhy, "no_file_number_form");
  assert.equal(parse("meeting_minutes", PA_MINUTES, EMPTY).bodyWhy, "no_body_vocabulary");
  assert.equal(
    parse("staff_directory", PA_DIRECTORY.replace("Harbor Staff Directory", "Harbor"), PA).titleWhy,
    "no_title_line",
  );
  const a = parse("regulation", PA_BYLAW, PA);
  assert.equal(typeOf("regulation").assess?.(a, a, { view: PA, now: NOW }).why, "instrument_unchanged");
  assert.equal(typeOf("policy").detect({ text: PE_POLICY, view: EMPTY }).why, "no_policy_vocabulary");
});

test("a registry of the built-in types answers the first certain, else the most sure, else generic, with what else it is", () => {
  for (const [t, key] of [
    [PA_AGENDA, "meeting_agenda"],
    [PA_MINUTES, "meeting_minutes"],
    [PA_REPORT, "staff_report"],
    [PA_BYLAW, "regulation"],
    [PA_DIRECTORY, "staff_directory"],
  ] as const) {
    const r = classify(t, PA);
    assert.deepEqual([r.type.key, r.confidence], [key, "certain"]);
  }
  assert.ok(classify(`${PA_MINUTES}\n${PA_AGENDA}`, PA).also.some((x) => x.key === "meeting_agenda"));
});

// The staff report's recommendation, read whole.
const sentence = (n: number): string => `Item ${n} of the recommended motion directs the Town Manager to act.`;
const paragraph = (len: number): string => {
  const out: string[] = [];
  for (let n = 0; out.join(" ").length < len; n++) out.push(sentence(n));
  return out.join(" ").slice(0, len);
};
const withRecommendation = (body: string): string => PA_REPORT.replace(/Adopt Bylaw No\. 2041[^\n]*/, body);

test("a recommendation is read whole to the next heading, over one line or many", () => {
  const body = paragraph(1500).trim();
  const r = parse("staff_report", withRecommendation(body), PA);
  assert.deepEqual([r.recommendation, r.recommendationCut, r.recommendationLength], [body, undefined, undefined]);
  const lines = Array.from({ length: 40 }, (_, n) => sentence(n));
  const m = parse("staff_report", withRecommendation(lines.join("\n")), PA);
  assert.equal(m.recommendation, lines.join(" "));
});

test("a recommendation with no heading after it is cut at the stated bound, and says so with its full length", () => {
  const body = paragraph(150000).trim();
  const r = parse(
    "staff_report",
    ["TO: Select Board FROM: Town Manager SUBJECT: Mooring Fees DATE: March 1, 2026", "RECOMMENDATION", body].join(
      "\n",
    ),
    PA,
  );
  assert.equal(r.recommendationCut, true);
  assert.equal(r.recommendationLength, body.length);
  const len = String(r.recommendation).length;
  assert.ok(len < 150000 && len >= 50000);
  assert.equal(parse("staff_report", "nothing here", PA).recommendation, null);
});
