// The roster and chart readers, roster columns and tables, and directory references, through the contract, over the
// real documents of ./fixtures/roster and over synthetic lines where an edge needs one.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type CivicText,
  compareOrgCharts,
  compareStaffRosters,
  type DirectoryEntry,
  detectOrgChart,
  detectStaffRoster,
  directoryPersonRefs,
  type OrgChartReading,
  ROSTER_FLOOR,
  type RosterColumns,
  type RosterDetection,
  readOrgChart,
  readRosterTable,
  readStaffRoster,
  rosterColumns,
  type StaffRosterReading,
} from "../contract.ts";
import { allDocs, docOf, EMPTY, FIRST, FW18, FW20, HARBOR, ROSTER_DOCS, textOf } from "./roster-views.ts";
import { freeze, heldJurisdiction, jurisdictionOf } from "./support.ts";

const D = ROSTER_DOCS.documents;
const doc = (k: string) => {
  const d = D[k];
  assert.ok(d, k);
  return docOf(d);
};
const ROSTERS = ["roster_committee", "roster_committee_rev", "roster_rps", "roster_wdb"];
const CHARTS = ["chart_opd", "chart_opd_bos", "chart_cao_2021", "chart_cao_2024", "chart_opw"];
const SD_NEGATIVES = ["neg_candidates", "neg_schedule", "neg_recycling"];
const NOT_ROSTER = [
  ...SD_NEGATIVES.map((k) => `d:${k}`),
  "d:neg_medical",
  ...["directory_nss", "directory_nsd", "directory_cro", "directory_benefits"].map((k) => `d:${k}`),
  ...Object.keys(FW18.documents).map((k) => `s:${k}`),
  ...["neg_cpab_chart", "neg_commenters", "neg_signin", "neg_business", "unread_cao_2023", "unread_pbd"].map(
    (k) => `r:${k}`,
  ),
];
const ALL = allDocs();
const all = (k: string) => docOf(ALL[k] as Parameters<typeof docOf>[0]);
const synth = (s: string): CivicText => ({ text: s, locate: (o) => ({ kind: "doc-para", ref: `o${o}`, offset: o }) });
const CONTACT = /@|\b\d{3}[-.]\d{4}\b|\b\d{1,6}\s+\w+\s+(?:Street|St|Avenue|Ave|Blvd)\b/;

const roster = (d: CivicText, j = FIRST): StaffRosterReading => {
  const r = readStaffRoster(d, j);
  assert.ok(!("ok" in r), JSON.stringify(r));
  return r as StaffRosterReading;
};
const chart = (d: CivicText, j = FIRST): OrgChartReading => {
  const r = readOrgChart(d, j);
  assert.ok(!("ok" in r), JSON.stringify(r));
  return r as OrgChartReading;
};
const codeOf = (d: RosterDetection) => (d.match ? d.confidence : d.code);
const cols = (r: RosterColumns) => {
  assert.ok(r.ok, JSON.stringify(r));
  return r;
};
const rows = (p: StaffRosterReading) => p.rows as unknown as Record<string, any>[];

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("the measured rosters match, certain only where a short line names the document a roster with the jurisdiction's words", () => {
  for (const k of ["roster_committee", "roster_committee_rev", "roster_rps"]) {
    const d = detectStaffRoster(doc(k), FIRST);
    assert.equal(codeOf(d), "certain", k);
    assert.ok(d.match && d.selfNamed, k);
  }
  // The board roster never names itself in its text: its rows alone make it likely.
  const wdb = detectStaffRoster(doc("roster_wdb"), FIRST);
  assert.equal(codeOf(wdb), "likely");
  assert.equal(wdb.match && wdb.selfNamed, null);
  // The same board roster the staff directory refuses is the positive here.
  assert.equal(detectStaffRoster(all("d:neg_wdb"), FIRST).match, true);
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("no roster match on the directory's look-alikes, its directories, substance documents, charts, and documents that name themselves a roster without rows", () => {
  for (const k of NOT_ROSTER) assert.equal(detectStaffRoster(all(k), FIRST).match, false, k);
  for (const k of CHARTS) assert.equal(detectStaffRoster(doc(k), FIRST).match, false, k);
  // Self-naming is never sufficient alone: the commenters' chapter and the sign-in sheet both name themselves.
  for (const k of ["neg_commenters", "neg_signin"])
    assert.match(textOf(D[k] as Parameters<typeof textOf>[0]), /roster/i, k);
  for (const k of ["directory_nss", "directory_cro", "directory_benefits"])
    assert.equal(codeOf(detectStaffRoster(all(`d:${k}`), FIRST)), "directory_shape", k);
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("the floor, the contact-point and the dated-rows rules hold at their edges, and a roster naming itself only a chart is refused", () => {
  const lines = (n: number) =>
    Array.from({ length: n }, (_, i) => `Member${"abcdefghij"[i]}x Person${"abcdefghij"[i]}y Chair`).join("\n");
  assert.equal(codeOf(detectStaffRoster(synth(`Staff Roster\n${lines(ROSTER_FLOOR - 1)}`), FIRST)), "below_floor");
  assert.equal(codeOf(detectStaffRoster(synth(`Staff Roster\n${lines(ROSTER_FLOOR)}`), FIRST)), "certain");
  const contacts = Array.from(
    { length: 6 },
    (_, i) => `Jane${"abcdef"[i]}a Doe${"abcdef"[i]}b Director${i % 2 ? "" : ` 510-555-01${i}${i}`}`,
  ).join("\n");
  assert.equal(codeOf(detectStaffRoster(synth(`Staff Roster\n${contacts}`), FIRST)), "contact_list");
  const dated = `${Array.from({ length: 6 }, (_, i) => `Jane${"abcdef"[i]}a Doe${"abcdef"[i]}b Director`).join("\n")}\nMarch 3\nApril 7\nMay 5`;
  assert.equal(codeOf(detectStaffRoster(synth(`Staff Roster\n${dated}`), FIRST)), "dated_rows");
  assert.equal(codeOf(detectStaffRoster(synth(`Organizational Chart\n${lines(8)}`), FIRST)), "named_other_kind");
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("a roster's rows are its lines as stated: a post's title and unit where a staff title divides it, never a pair by guess", () => {
  const p = roster(doc("roster_committee"));
  const find = (name: string, title: string) => rows(p).filter((r) => r.name === name && r.title === title);
  assert.deepEqual(
    find("Janani Ramachandran", "Chair").map((r) => r.unit),
    ["Finance & Management"],
  );
  assert.deepEqual(
    find("Zac Unger", "Chair").map((r) => r.unit),
    ["Public Works"],
  );
  assert.equal(find("Candace Evans", "City Clerk Staff").length, 3);
  assert.equal(find("Harold Duffey", "City Administrator").length, 1);
  assert.equal(find("Candice Parker", "City Administrator").length, 1);
  assert.equal(find("Tonya Gilmore", "City Administrator").length, 1);
  assert.ok(rows(p).some((r) => r.name === "Ken Houston" && !("title" in r) && !("unit" in r)));
  const flat = textOf(D.roster_committee as Parameters<typeof textOf>[0]).replace(/\s+/g, " ");
  for (const r of rows(p)) {
    if (r.name) {
      assert.ok(flat.includes(r.name), r.name);
      assert.ok(!("line" in r));
    } else {
      assert.equal(typeof r.line, "string");
      assert.ok(["colon_not_names", "titles_not_divided", "name_not_divided"].includes(r.why));
    }
    assert.equal(r.source.kind, "pdf-page");
  }
  assert.deepEqual(p.asOf && { text: p.asOf.text, date: p.asOf.date }, {
    text: "January 10, 2025",
    date: "2025-01-10",
  });
  assert.equal(p.organization?.text, "CITYCOUNCIL COMMITTEE MEMBER");
  const w = roster(doc("roster_wdb"));
  assert.equal(w.rows.length, 18);
  for (const r of rows(w)) {
    assert.ok(!("name" in r));
    assert.ok(["name_not_divided", "titles_not_divided"].includes(r.why));
  }
  assert.equal(w.asOf, null);
  assert.equal(w.organization?.text, "Oakland Workforce Development Board");
  const s = roster(synth("Director Jane Doe\nJohn Roe Manager\nJane Doe, John Roe Director\nDirector Ann Lee Manager"));
  assert.deepEqual(
    rows(s).map((r) => [r.name ?? null, r.title ?? null, r.line ?? null]),
    [
      ["Jane Doe", "Director", null],
      ["John Roe", "Manager", null],
      [null, null, "Jane Doe, John Roe Director"],
      [null, null, "Director Ann Lee Manager"],
    ],
  );
  assert.equal(s.divided + s.whole, s.rows.length);
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
// canon:jcjkvd — References in a reading are carried as they appear, not resolved to entities here
test("a name ends before the comma that sets off its title and keeps a comma of its own, and a line no staff title divides is kept whole", () => {
  const lines = [
    "Bo Birch, Harbour Master",
    "Bo Birch, Jr., Harbour Master",
    "Bo Birch Jr., Harbour Master",
    "Harbour Master: Bo Birch, Jr., Ann Alder",
    "Bo Birch, Jr.",
    "Cy Cedar, Clerk",
    "Ann Alder, PhD, Clerk",
    "Birch, Bo",
  ];
  const text = lines.join("\n");
  const j = heldJurisdiction("test-port-ellery");
  const p = roster(synth(text), j);
  const row = (line: number, r: object) => {
    const offset = lines.slice(0, line).join("\n").length + (line ? 1 : 0);
    return { ...r, source: { kind: "doc-para", ref: `o${offset}`, offset } };
  };
  const title = "Harbour Master";
  assert.deepEqual(p.rows, [
    row(0, { name: "Bo Birch", title }),
    row(1, { name: "Bo Birch, Jr.", title }),
    row(2, { name: "Bo Birch Jr.", title }),
    row(3, { name: "Bo Birch, Jr.", title }),
    row(3, { name: "Ann Alder", title }),
    row(4, { name: "Bo Birch, Jr." }),
    row(5, { line: "Cy Cedar, Clerk", why: "name_not_divided" }),
    row(6, { line: "Ann Alder, PhD, Clerk", why: "name_not_divided" }),
    row(7, { line: "Birch, Bo", why: "may_be_surname_first" }),
  ]);
  assert.deepEqual([p.divided, p.whole], [6, 3]);
  assert.deepEqual(
    chart(synth(text), j).posts.map((x) => x.name),
    ["Bo Birch", "Bo Birch, Jr.", "Bo Birch Jr.", undefined],
  );
  const d = directoryPersonRefs(
    lines.slice(0, 3).map((line, i) => ({ key: `k${i}`, line })),
    j,
  );
  assert.deepEqual(Array.isArray(d) && d.map((x) => "name" in x && x.name), [
    "Bo Birch",
    "Bo Birch, Jr.",
    "Bo Birch Jr.",
  ]);
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
// canon:jcjkvd — References in a reading are carried as they appear, not resolved to entities here
test("a roster printed surname first throughout is a roster, its names given as printed where a comma sets a title off", () => {
  const j = heldJurisdiction("test-port-ellery");
  const officers = [
    "Alder, Ann, Town Reeve",
    "BIRCH, Bo A., Harbour Master",
    "de la Cruz, Cy, Deputy Clerk",
    "Elm, Di J., Jr., Deputy Clerk",
    "O'Neill, Ed, Deputy Clerk",
    "Fir, Flo",
    "Gorse, Gil, Lamplighter",
  ];
  const p = roster(synth(officers.join("\n")), j);
  const maybe = "may_be_surname_first";
  assert.deepEqual(
    p.rows.map(({ source: _, ...r }) => r),
    [
      { name: "Alder, Ann", title: "Town Reeve" },
      { name: "BIRCH, Bo A.", title: "Harbour Master" },
      { name: "de la Cruz, Cy", title: "Deputy Clerk" },
      { name: "Elm, Di J., Jr.", title: "Deputy Clerk" },
      { name: "O'Neill, Ed", title: "Deputy Clerk" },
      { line: "Fir, Flo", why: maybe },
      { line: "Gorse, Gil, Lamplighter", why: maybe },
    ],
  );
  assert.deepEqual([p.divided, p.whole, p.unread, p.organization], [5, 2, [], null]);
  const d = detectStaffRoster(synth(officers.join("\n")), j);
  assert.deepEqual(d.match && [d.confidence, d.named], ["likely", 7]);
  // With no title the jurisdiction knows, the document's own name for itself bears the lines out, and so is no second
  // ground that would make it certain.
  const untitled = ["Alder, Ann", "Birch, Bo", "Cedar, Cy", "Elm, Di", "Fir, Flo"].map((n) => `${n}, Lamplighter`);
  assert.equal(codeOf(detectStaffRoster(synth(["List of Officers", ...untitled].join("\n")), j)), "likely");
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
test("every line of a mixed roster is told in its place: divided, whole, or unread, and so are a chart's and a directory's", () => {
  const j = heldJurisdiction("test-port-ellery");
  const lines = [
    "List of Officers",
    "Ann Alder, Town Reeve",
    "Birch, Bo, Harbour Master",
    "Cedar, Cy Deputy Clerk",
    "Deputy Clerk: Elm, Di 510-555-0101",
    "FLO FIR",
    "Gil",
  ];
  const text = lines.join("\n");
  const placed = (at: { source: unknown }[]) =>
    at.map((x) => text.slice(0, (x.source as { offset: number }).offset).split("\n").length - 1);
  const p = roster(synth(text), j);
  assert.deepEqual(
    p.rows.map((r) => ("name" in r ? r.name : [r.line, r.why])),
    [
      "Ann Alder",
      "Birch, Bo",
      ["Cedar, Cy Deputy Clerk", "may_be_surname_first"],
      ["Deputy Clerk: Elm, Di", "may_be_surname_first"],
    ],
  );
  assert.deepEqual(
    [placed([...p.rows]), placed([...p.unread])],
    [
      [1, 2, 3, 4],
      [0, 5, 6],
    ],
  );
  // A name that the later roster still prints, on a line not read as a name, is never told as gone.
  const gone = compareStaffRosters(roster(synth("Flo Fir, Town Reeve\nCy Cedar\nHal Holly"), j), p);
  assert.deepEqual(
    gone.ok &&
      gone.changes
        .filter((x) => x.was)
        .map((x) => [x.change, x.key])
        .sort(),
    [
      ["delisted", "name:Hal Holly"],
      ["possibly_delisted", "name:Cy Cedar"],
      ["possibly_delisted", "name:Flo Fir"],
    ],
  );
  const c = chart(synth(text), j);
  assert.deepEqual(
    c.posts.map((x) => x.name),
    ["Ann Alder", "Birch, Bo", undefined, undefined],
  );
  assert.deepEqual(
    c.unread.map((x) => x.line),
    ["List of Officers", "Cedar, Cy Deputy Clerk", "Deputy Clerk: Elm, Di", "FLO FIR", "Gil"],
  );
  const d = directoryPersonRefs(
    ["Birch, Bo, Harbour Master", "Cedar, Cy A.", "Van Dyke, Dick", "Bo Birch, PE"].map((line, i) => ({
      key: `k${i}`,
      line,
    })),
    j,
  );
  assert.deepEqual(d, [
    { contactKey: "k0", name: "Birch, Bo", matchGrade: "C" },
    { contactKey: "k1", matchGrade: null, why: "may_be_surname_first" },
    { contactKey: "k2", matchGrade: null, why: "may_be_surname_first" },
    { contactKey: "k3", name: "Bo Birch", matchGrade: "C" },
  ]);
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("a name printed surname first is told beside a unit or after a colon, though a word of it is a month's or an article's", () => {
  const maybe = "may_be_surname_first";
  const told: [string, object | null][] = [
    ["Birch, Bo, Planning Department", { line: "Birch, Bo, Planning Department", why: maybe }],
    ["Bo Birch, Planning Department", { line: "Bo Birch, Planning Department", why: "name_not_divided" }],
    ["District 5: Elm, Di", { line: "District 5: Elm, Di", why: maybe }],
    ["Members: Birch, Bo; Cedar, Cy", { line: "Members: Birch, Bo; Cedar, Cy", why: maybe }],
    ["Birch, A., Director", { name: "Birch, A.", title: "Director" }],
    ["Birch, A Bo", { line: "Birch, A Bo", why: maybe }],
    ["May, Theresa, Director", { name: "May, Theresa", title: "Director" }],
    ["Birch, Will, Director", { name: "Birch, Will", title: "Director" }],
    ["al-Rashid, Omar, Director", { name: "al-Rashid, Omar", title: "Director" }],
    ["d’Angelo, Ann", { line: "d’Angelo, Ann", why: maybe }],
    ["Departments: Finance, Human Resources, IT", null],
    ["Planning, Building and Code Department", null],
    ["Roads, Bridges And Sidewalks", null],
    ["Monday, January 5", null],
  ];
  for (const [line, want] of told) {
    const p = roster({ text: line });
    assert.deepEqual(p.rows, want ? [{ ...want, source: null }] : [], line);
    assert.equal(p.unread.length, want ? 0 : 1, line);
  }
  // A roster so printed throughout is one.
  for (const f of [(n: string) => `${n}, Planning Department`, (n: string) => `District 1: ${n}`]) {
    const lines = ["Alder, Ann", "Birch, Bo", "Cedar, Cy", "Elm, Di", "Fir, Flo"].map(f);
    assert.equal(codeOf(detectStaffRoster({ text: ["Staff Roster", ...lines].join("\n") }, FIRST)), "likely");
  }
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("a heading that lists what a department does names the organization, and a lone name printed surname first does not", () => {
  const organization = (first: string) => {
    const text = `${first}\nStaff Roster\nBo Birch, Director`;
    assert.deepEqual(chart({ text }).organization, roster({ text }).organization);
    return roster({ text }).organization?.text ?? null;
  };
  for (const h of ["Planning, Building and Code Enforcement Department", "Parks, Recreation Commission"])
    assert.equal(organization(h), h);
  for (const h of ["Birch, Bo", "Van Dyke, Dick", "Garcia Lopez, Maria"]) assert.equal(organization(h), null, h);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
test("a line kept whole or unread tells no street or telephone number, and where it may be a street its place alone", () => {
  const lines = [
    "1234 Broadway",
    "1234 Broadway, Apt 5",
    "12 BO BIRCH",
    "5550101",
    "Fax 555 01 01",
    "020 7946 0958",
    "Directory 2023-2024",
    "Birch, Bo, 1234 Broadway, Apt 5",
    "Birch, Bo, 12 Alameda, Oakland",
    "Dan Elm Local 107 17-19",
  ];
  const p = roster({ text: lines.join("\n") });
  const unread = [null, null, "BO BIRCH", "Fax", "Directory 2023-2024"];
  assert.deepEqual(
    p.unread.map((x) => x.line),
    unread,
  );
  assert.deepEqual(
    rows(p).map((x) => x.line),
    ["Birch, Bo", "Birch, Bo, Oakland", "Dan Elm Local 107 17-19"],
  );
  assert.deepEqual(
    chart({ text: lines.slice(0, 7).join("\n") }).unread.map((x) => x.line),
    unread,
  );
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("a name that the later document prints the other way round is not told as gone from a roster or from its post", () => {
  const turned = (before: string, after: string) => {
    const c = compareStaffRosters(roster({ text: before }), roster({ text: after }));
    return c.ok && c.changes.map((x) => x.change).sort();
  };
  assert.deepEqual(turned("Bo Birch, Director", "Birch, Bo, Director"), ["item_added", "possibly_delisted"]);
  assert.deepEqual(turned("Birch, Bo, Director", "Bo Birch, Director"), ["item_added", "possibly_delisted"]);
  assert.deepEqual(turned("Bo Birch, Director", "Cy Birch, Director"), ["delisted", "item_added"]);
  const c = compareOrgCharts(chart({ text: "Bo Birch, Director" }), chart({ text: "Birch, Bo Director" }));
  assert.deepEqual(c.ok && c.changes.map((x) => [x.change, x.was, x.now]), [
    ["item_changed", "Bo Birch", "Birch, Bo Director"],
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a directory never gives the words on one side of a surname's comma as the name", () => {
  const lines = ["Van Dyke, DICK", "Van Dyke, J.", "Van Dyke, June", "al-Rashid, Omar Ali", "Page, Jimmy Lee"];
  const d = directoryPersonRefs(
    lines.map((line) => ({ key: line, line })),
    FIRST,
  );
  assert.deepEqual(
    d,
    lines.map((contactKey) => ({ contactKey, matchGrade: null, why: "may_be_surname_first" })),
  );
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("places, units and names listed with commas make no roster, though a few of them stand beside a staff title", () => {
  const listed = [
    "Oakland, California 94612",
    "Planning, Finance, Harbour Dues",
    "Brown, Fife, and Jenkins",
    "Port Ellery, Quay Shire",
    "Planning, Finance Deputy Clerk",
    "Dredging, Moorings, Harbour Master",
  ];
  const d = detectStaffRoster(synth([...listed, ...listed].join("\n")), heldJurisdiction("test-port-ellery"));
  assert.equal(codeOf(d), "below_floor");
  // Nor does the document's name for itself make one of them.
  const cities = ["Oakland", "Berkeley", "Alameda", "Hayward", "Fremont"].map((x, i) => `${x}, California 9450${i}`);
  assert.equal(
    codeOf(detectStaffRoster(synth(["Roster of Member Cities", ...cities].join("\n")), FIRST)),
    "below_floor",
  );
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("the measured charts match, certain only on the jurisdiction's chart words, and nothing else does", () => {
  const want = {
    chart_opd: "certain",
    chart_cao_2021: "certain",
    chart_cao_2024: "certain",
    chart_opd_bos: "likely",
    chart_opw: "likely",
  };
  for (const [k, c] of Object.entries(want)) assert.equal(codeOf(detectOrgChart(doc(k), FIRST)), c, k);
  for (const k of [...NOT_ROSTER, ...ROSTERS.map((x) => `r:${x}`)])
    assert.equal(detectOrgChart(all(k), FIRST).match, false, k);
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("a chart's units and posts are read as labels, a name beside a post only on its own line, a reporting pair only where words state it", () => {
  const p = chart(doc("chart_opd"));
  for (const u of ["Records Division", "Internal Affairs Division", "Homicide Section", "Bureau of Services"])
    assert.ok(
      p.units.some((x) => x.label === u),
      u,
    );
  for (const x of [...p.units, ...p.posts]) {
    assert.equal(typeof x.label, "string");
    assert.equal(x.source?.kind, "pdf-page");
  }
  assert.deepEqual(p.reportsTo, []);
  assert.equal(p.organization?.text, "Oakland Police Department");
  assert.equal(p.asOf?.date, "2021-03-20");
  for (const k of CHARTS) assert.deepEqual(chart(doc(k)).reportsTo, [], k);
  const s = chart(
    synth("Director Jane Doe\nRecords Manager reports to the Deputy Director\nManager\nJohn Roe\nRecords Division"),
  );
  assert.deepEqual(
    s.posts.find((x) => x.name),
    { label: "Director", name: "Jane Doe", source: { kind: "doc-para", ref: "o0", offset: 0 } },
  );
  assert.deepEqual(
    s.reportsTo.map((x) => [x.from, x.to]),
    [["Records Manager", "Deputy Director"]],
  );
  assert.ok(!s.posts.some((x) => x.name === "John Roe"));
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
test("neither reader reads or emits a phone number, street address or e-mail address; a row carrying one is read without it", () => {
  const text = [
    "Staff Roster",
    "Jane Doe Director 510-555-0101",
    "John Roe Manager",
    "Ann Lee Chair jlee@home.example",
    "Bob Ray Analyst",
    "Cy Park Supervisor",
    "Di Moe Coordinator",
    "Ed Fox Inspector 12 Main Street",
  ].join("\n");
  const p = roster(synth(text));
  assert.doesNotMatch(JSON.stringify(p), CONTACT);
  assert.ok(rows(p).some((r) => r.name === "Jane Doe" && r.title === "Director"));
  assert.ok(rows(p).some((r) => r.name === "Ann Lee" && r.title === "Chair"));
  assert.ok(rows(p).some((r) => r.name === "Ed Fox" && r.title === "Inspector"));
  const c = chart(
    synth(
      [
        "Records Division",
        "Director Jane Doe 510-555-0101",
        "Manager x2234",
        "Fiscal Section",
        "Payroll Unit",
        "Analyst 1 Frank Ogawa Plaza",
        "Grants Unit",
        "Contracts Unit",
      ].join("\n"),
    ),
  );
  assert.doesNotMatch(JSON.stringify(c), CONTACT);
  for (const k of Object.keys(ALL)) {
    assert.doesNotMatch(JSON.stringify(roster(all(k))), CONTACT, `roster ${k}`);
    assert.doesNotMatch(JSON.stringify(chart(all(k))), CONTACT, `chart ${k}`);
  }
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("two roster readings compare by row: the real revision's departures, arrivals and moved posts", () => {
  const a = roster(doc("roster_committee"));
  const b = roster(doc("roster_committee_rev"));
  const r = compareStaffRosters(a, b);
  assert.ok(r.ok);
  const of = (c: string) => r.changes.filter((e) => e.change === c).map((e) => e.key);
  for (const k of ["name:Rebecca Kaplan", "name:Harold Duffey", "name:Tonya Gilmore"])
    assert.ok(of("delisted").includes(k), k);
  for (const k of ["name:Charlene Wang", "name:Kevin Jenkins", "name:Winnie Woo", "name:Asha Reed"])
    assert.ok(of("item_added").includes(k), k);
  assert.deepEqual(
    r.changes
      .filter((e) => e.key === "name:Noel Gallo")
      .map((e) => [e.change, e.field])
      .sort(),
    [
      ["item_changed", "title"],
      ["item_changed", "unit"],
    ],
  );
  for (const e of r.changes) assert.ok(["delisted", "item_added", "item_changed"].includes(e.change), e.change);
  assert.ok(r.unchanged > 0);
  const same = compareStaffRosters(a, a);
  assert.ok(same.ok);
  assert.deepEqual(same.changes, []);
  assert.equal(same.unchanged, same.rows);
  const one = (r: object[]) => ({ rows: r }) as unknown as StaffRosterReading;
  const t = compareStaffRosters(
    one([{ name: "Jane Doe", title: "Manager" }]),
    one([{ name: "Jane Doe", title: "Director" }]),
  );
  assert.ok(t.ok);
  assert.deepEqual(
    t.changes.map((e) => [e.change, e.field, e.was, e.now]),
    [["item_changed", "title", "Manager", "Director"]],
  );
  assert.deepEqual(compareStaffRosters(a, one([])), { ok: false, code: "reading_empty" });
  const c = compareOrgCharts(
    chart(synth("Records Division\nDirector Jane Doe")),
    chart(synth("Fiscal Section\nDirector John Roe")),
  );
  assert.ok(c.ok);
  assert.deepEqual(c.changes.map((e) => [e.change, e.key]).sort(), [
    ["delisted", "unit:Records Division"],
    ["item_added", "unit:Fiscal Section"],
    ["item_changed", "post:Director"],
  ]);
});

// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
test("a header's columns are named from the jurisdiction's header words, contact columns as contact, and no row is read", () => {
  const r = cols(rosterColumns(["Full Name", "Organization", "Terms"], FIRST));
  assert.equal(r.roster, true);
  assert.deepEqual(
    r.columns.map((c) => c.role),
    ["name", "unit", null],
  );
  assert.equal(r.columns[2]?.role === null && r.columns[2].why, "no_header_word");
  const a = cols(
    rosterColumns(
      ["Employee ID", "Job Title", "Department", "Start Date", "End Date", "As of", "Phone", "Email", "Home Address"],
      FIRST,
    ),
  );
  assert.deepEqual(
    a.columns.map((c) => c.role),
    ["employee_id", "title", "unit", "start", "end", "as_of", "contact", "contact", "contact"],
  );
  assert.equal(a.roster, true);
  assert.equal(cols(rosterColumns(["Title", "Department", "Phone"], FIRST)).roster, false);
  const twice = cols(
    rosterColumns(
      ["Name"],
      jurisdictionOf({
        vocabulary: {
          roster_headers: [
            { pattern: { re: "^Name$" }, role: "name", basis: "TEST" },
            { pattern: { re: "Name" }, role: "title", basis: "TEST" },
          ],
        },
      }),
    ),
  );
  assert.deepEqual(twice.columns[0], { index: 0, header: "Name", role: null, why: "roles_ambiguous" });
  assert.deepEqual(rosterColumns("Name, Title", FIRST), { ok: false, code: "no_header" });
  const skipped = cols(
    rosterColumns(
      ["Name"],
      jurisdictionOf({
        vocabulary: {
          roster_headers: [
            { pattern: { re: "^Name$" }, role: "boss", basis: "TEST" },
            { pattern: { re: "(" }, role: "name", basis: "TEST" },
          ],
        },
      }),
    ),
  );
  assert.equal(skipped.skipped, 2);
});

// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
test("a held roster table is read through its columns' roles in place: a contact or unnamed column is never read", () => {
  const t = readRosterTable(
    {
      header: ["Full Name", "Job Title", "Department", "Phone", "Notes", "As of"],
      rows: [
        ["Jane Doe", "Director", "Records", "510-555-0101", "private note", "2025-01-01"],
        { "Full Name": "John Roe", "Job Title": "Analyst jr@x.example", Phone: "510-555-0102" },
        ["", "", "", "510-555-0103", "only a phone"],
      ],
      asOf: "2025-01-10",
    },
    FIRST,
  );
  assert.ok(t.ok);
  assert.deepEqual(t.rows, [
    { name: "Jane Doe", title: "Director", unit: "Records", asOf: "2025-01-01", row: 0 },
    { name: "John Roe", title: "Analyst", row: 1 },
  ]);
  assert.equal(t.asOf, "2025-01-10");
  assert.doesNotMatch(JSON.stringify(t.rows), /555|private|@/);
  assert.deepEqual(readRosterTable({ header: ["Title"], rows: [] }, FIRST), { ok: false, code: "not_a_roster" });
  assert.deepEqual(readRosterTable({ rows: [] } as never, FIRST), { ok: false, code: "no_header" });
  assert.deepEqual(readRosterTable({ header: ["Name"], rows: null } as never, FIRST), { ok: false, code: "no_rows" });
  const undated = readRosterTable({ header: ["Name"], rows: [["A B"]] }, FIRST);
  assert.equal(undated.ok && undated.asOf, null);
});

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
test("of a roster's address its town, postal code, neighborhood and district are kept, and nothing of the street", () => {
  const t = readRosterTable(
    {
      header: ["Officer", "Post", "Lodging", "Port", "Shire", "Code"],
      rows: [
        ["Ada Quill", "Clerk", "12 Quay St, Apt 4", "Port Ellery", "QX", "04999-1234"],
        ["Bo Reed", "Clerk", "12 Quay St, Port Ellery, TX 75001", "", "", ""],
        ["Cy Dunn", "Clerk", "5 Oak Lane", "", "", ""],
      ],
    },
    heldJurisdiction("test-port-ellery"),
  );
  assert.ok(t.ok);
  const at = (name: string, title: string, publisher: string) => ({
    name,
    map: { title, publisher },
    basis: ["TEST", "TEST"],
  });
  const ropewalk = at("Ropewalk", "Wards of Port Ellery", "Port Ellery Historical Society");
  const second = at("District 2", "District Map", "Town of Port Ellery");
  const untold = { undetermined: "not_held" };
  assert.deepEqual(
    t.rows.map((r) => r.locality),
    [
      { town: "Port Ellery", postalCode: "04999", neighborhood: ropewalk, district: second },
      { town: "Port Ellery", postalCode: "75001", neighborhood: untold, district: untold },
      undefined,
    ],
  );
  assert.doesNotMatch(JSON.stringify(t.rows), /quay|oak lane|apt|1234/i);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
test("a roster's cells keep no telephone number or street address in any of the writings the view's finder knows", () => {
  const written = ["(510) 555\u20130100", "510 - 555 - 0101", "510-555-0107/0108", "123 1/2 Main St", "9 elm street"];
  const rows = written.map((w) => ["Ann Lee", `Analyst ${w}`]);
  const t = readRosterTable({ header: ["Name", "Title"], rows }, FIRST);
  assert.ok(t.ok);
  assert.deepEqual(new Set(t.rows.map((r) => r.title)), new Set(["Analyst"]));
});

test("a roster table over the cell limit, or a header over the column limit, is refused with the limit's code", () => {
  const big = readRosterTable({ header: ["Name", "Title"], rows: new Array(500_001).fill(["A", "B"]) }, FIRST);
  assert.equal(!big.ok && "key" in big && big.key, "limit.table.cells");
  const wide = rosterColumns(new Array(16_385).fill("Name"), FIRST);
  assert.equal(!wide.ok && "key" in wide && wide.key, "limit.sheet.columns");
  // Rows longer than the header are counted cell by cell.
  const long = readRosterTable({ header: ["Name"], rows: new Array(1000).fill(new Array(1001).fill("A")) }, FIRST);
  assert.deepEqual(!long.ok && "key" in long && [long.key, long.size], ["limit.table.cells", 1_001_000]);
  const cell = readRosterTable({ header: ["Name"], rows: [["x".repeat(32_768)]] }, FIRST);
  assert.deepEqual(!cell.ok && "key" in cell && [cell.key, cell.size], ["limit.sheet.cell_chars", 32_768]);
  const head = rosterColumns(["N".repeat(32_768)], FIRST);
  assert.equal(!head.ok && "key" in head && head.key, "limit.sheet.cell_chars");
});

// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
test("a row with no name and no employee id gives nothing, and an object row is read by its header as written", () => {
  const t = readRosterTable(
    {
      header: [" Name ", "Title", "Employee No."],
      rows: [["", "Director"], [null, "Chief"], { " Name ": "Ann Lee", Title: "Analyst" }, ["", "Clerk", "E-17"]],
    },
    FIRST,
  );
  assert.ok(t.ok);
  assert.deepEqual(t.rows, [
    { name: "Ann Lee", title: "Analyst", row: 2 },
    { title: "Clerk", employeeId: "E-17", row: 3 },
  ]);
  assert.deepEqual(
    t.columns.map((c) => c.header),
    [" Name ", "Title", "Employee No."],
  );
  const blank = cols(rosterColumns(["Name", "  ", 7], FIRST)).columns.slice(1);
  assert.deepEqual(blank, [
    { index: 1, header: "  ", role: null, why: "no_header_text" },
    { index: 2, header: null, role: null, why: "no_header_text" },
  ]);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
test("a phone number in any numbering plan is left unread, in a roster line, a table cell and a directory line", () => {
  const phones = ["+44 20 7946 0958", "555 1234", "(510) 555 1234", "+1-510-555-0101", "+33 1 42 68 53 00"];
  const r = roster(synth(phones.map((p, i) => `Jane${"abcde"[i]}a Doe${"abcde"[i]}b ${p}`).join("\n")));
  assert.deepEqual(
    r.rows.map((x) => ("name" in x ? x.name : x.line)),
    phones.map((_, i) => `Jane${"abcde"[i]}a Doe${"abcde"[i]}b`),
  );
  const t = readRosterTable({ header: ["Name", "Title"], rows: phones.map((p) => ["Ann Lee", `Analyst ${p}`]) }, FIRST);
  assert.ok(t.ok);
  assert.ok(t.rows.every((x) => x.title === "Analyst"));
  const d = refs(phones.map((p, i) => ({ key: `k${i}`, line: `Ann Lee ${p}` })));
  assert.ok(d.every((x) => "name" in x && x.name === "Ann Lee"));
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("a stated date is a day of the calendar, and a numeric one is read in the order the jurisdiction's locale writes", () => {
  const asOf = (line: string, j = FIRST) => roster(synth(`Staff Roster\nAs of ${line}\nJane Doe Director`), j).asOf;
  const at = (locale: string | null) =>
    jurisdictionOf({
      language: { value: "en", basis: "TEST" },
      ...(locale ? { locale: { value: locale, basis: "TEST" } } : {}),
      vocabulary: {},
    });
  assert.deepEqual(
    [asOf("13/45/2024")?.date, asOf("February 31, 2024")?.date, asOf("February 29, 2023")?.date],
    [null, null, null],
  );
  assert.deepEqual(asOf("February 29, 2024"), {
    text: "February 29, 2024",
    date: "2024-02-29",
    precision: "day",
    source: { kind: "doc-para", ref: "o19", offset: 19 },
  });
  assert.deepEqual(
    asOf("13/45/2024", at("en-US")) && [
      asOf("13/45/2024", at("en-US"))?.date,
      asOf("13/45/2024", at("en-US"))?.precision,
    ],
    [null, null],
  );
  assert.equal(asOf("03.12.2024", at(null))?.date, null);
  assert.equal(asOf("03.12.2024", at("en-US"))?.date, "2024-03-12");
  assert.equal(asOf("03.12.2024", at("de-DE"))?.date, "2024-12-03");
  assert.equal(asOf("03/12/2024", at("en-GB"))?.date, "2024-12-03");
  assert.equal(asOf("12/31/2024", at("en-GB"))?.date, null);
  assert.equal(asOf("03/12/24", at("en-US"))?.date, null);
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("every directory entry given gives one reference in its place, an entry with no key saying so", () => {
  const r = refs([null, { key: "", line: "x" }, { key: "a@b.c", line: "Jane Smith" }] as unknown as DirectoryEntry[]);
  assert.deepEqual(r, [
    { contactKey: null, matchGrade: null, why: "no_key" },
    { contactKey: null, matchGrade: null, why: "no_key" },
    { contactKey: "a@b.c", name: "Jane Smith", matchGrade: "C" },
  ]);
  const many = directoryPersonRefs(new Array(1_048_577).fill({ key: "k", line: "" }), FIRST);
  assert.deepEqual("key" in many && [many.key, many.size], ["limit.text.rows", 1_048_577]);
  const long = directoryPersonRefs([{ key: "k", line: "x".repeat(32 * 1024 * 1024 + 1) }], FIRST);
  assert.deepEqual("key" in long && long.key, "limit.content.held_text_chars");
});

test("a missing roster or chart is read as no rows, never an exception", () => {
  for (const d of [null, undefined, "text"] as unknown as CivicText[]) {
    assert.deepEqual(roster(d).rows, []);
    assert.deepEqual(chart(d).units, []);
    assert.equal(codeOf(detectStaffRoster(d, FIRST)), "no_text");
  }
});

// The staff directory's contact entries in its own shape: one per address, keyed by it, its line the address's own.
function contactEntries(t: string): DirectoryEntry[] {
  const out: DirectoryEntry[] = [];
  const seen = new Set<string>();
  for (const m of t.matchAll(/\b[A-Za-z0-9][A-Za-z0-9._%+-]*@((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,})\b/g)) {
    const a = m[0].toLowerCase();
    if (seen.has(a)) continue;
    seen.add(a);
    const s = t.lastIndexOf("\n", m.index) + 1;
    const e = t.indexOf("\n", m.index);
    out.push({
      key: a,
      line: t
        .slice(s, e < 0 ? t.length : e)
        .replace(/\s+/g, " ")
        .trim(),
    });
  }
  return out;
}
const refs = (e: DirectoryEntry[]) => {
  const r = directoryPersonRefs(e, FIRST);
  assert.ok(Array.isArray(r));
  return r;
};

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("a directory's references stay keyed by address, and a name is read only when exactly one name-shaped span remains, graded C", () => {
  for (const k of ["directory_nss", "directory_nsd", "directory_cro", "directory_benefits"]) {
    const ents = contactEntries(textOf(FW20.documents[k] as Parameters<typeof textOf>[0]));
    const r = refs(ents);
    assert.deepEqual(
      r.map((x) => x.contactKey),
      ents.map((e) => e.key),
      k,
    );
    for (const x of r) {
      if ("name" in x) {
        assert.equal(x.matchGrade, "C");
        assert.doesNotMatch(x.name, CONTACT);
      } else assert.ok(["no_line", "spans_several", "no_name_span", "may_be_surname_first"].includes(x.why));
    }
  }
  const nss = refs(contactEntries(textOf(FW20.documents.directory_nss as Parameters<typeof textOf>[0])));
  const moore = nss.find((r) => r.contactKey === "amoore@oaklandca.gov");
  assert.equal(moore && "name" in moore && moore.name, "Angela Moore");
  assert.deepEqual(refs([{ key: "a@x.example", line: "Jane Doe a@x.example John Roe b@x.example" }]), [
    { contactKey: "a@x.example", matchGrade: null, why: "spans_several" },
  ]);
  assert.deepEqual(refs([{ key: "a@x.example", line: "Analyst II Jane Doe a@x.example 510-555-0101" }]), [
    { contactKey: "a@x.example", name: "Jane Doe", matchGrade: "C" },
  ]);
  assert.deepEqual(refs([{ key: "a@x.example", line: "" }]), [
    { contactKey: "a@x.example", matchGrade: null, why: "no_line" },
  ]);
  assert.deepEqual(refs([{ key: "a@x.example", line: "Records Office" }]), [
    { contactKey: "a@x.example", matchGrade: null, why: "no_name_span" },
  ]);
});

// canon:ytteas — Every local fact the judgment needs comes from a jurisdiction profile, never from code
test("no place in code: local recognition follows the jurisdiction given, and an empty one recognizes nothing local", () => {
  for (const k of Object.keys(ALL)) {
    assert.notEqual(codeOf(detectStaffRoster(all(k), EMPTY)), "certain", `roster ${k}`);
    assert.notEqual(codeOf(detectOrgChart(all(k), EMPTY)), "certain", `chart ${k}`);
  }
  assert.ok(!rows(roster(doc("roster_committee"), EMPTY)).some((r) => r.unit));
  assert.deepEqual(
    cols(rosterColumns(["Full Name", "Organization"], EMPTY)).columns.map((x) => x.role),
    [null, null],
  );
  assert.deepEqual(cols(rosterColumns(["Name"], EMPTY)).columns[0], {
    index: 0,
    header: "Name",
    role: null,
    why: "no_header_words",
  });
  const harbor =
    "Register of Officers\nHarbourmaster Jane Doe\nWarden John Roe\nSelectperson Ann Lee\nClerk of Works Bob Ray\nWarden Cy Park\nWarden Di Moe";
  assert.equal(codeOf(detectStaffRoster(synth(harbor), HARBOR)), "certain");
  assert.equal(detectStaffRoster(synth(harbor), FIRST).match, false);
  assert.ok(rows(roster(synth(harbor), HARBOR)).some((r) => r.name === "Jane Doe" && r.title === "Harbourmaster"));
  assert.ok(!rows(roster(synth(harbor), FIRST)).some((r) => r.title === "Harbourmaster"));
  assert.deepEqual(
    cols(rosterColumns(["Officer", "Rank", "Payroll No.", "Telephone"], HARBOR)).columns.map((x) => x.role),
    ["name", "title", "employee_id", "contact"],
  );
  assert.deepEqual(
    cols(rosterColumns(["Officer", "Rank"], FIRST)).columns.map((x) => x.role),
    [null, null],
  );
  assert.equal(codeOf(detectStaffRoster(doc("roster_committee"), HARBOR)), "likely");
  assert.equal(codeOf(detectOrgChart(doc("chart_opd"), HARBOR)), "likely");
});

// canon:6dcx6m — Foundations: pure packages with no storage, no clock and no words
test("reading writes nothing into its inputs and gives the same reading twice", () => {
  for (const k of Object.keys(ALL)) {
    const d = freeze(all(k));
    const j = freeze(structuredClone(FIRST));
    assert.deepEqual(roster(d, j), roster(d, j), `roster ${k}`);
    assert.deepEqual(chart(d, j), chart(d, j), `chart ${k}`);
  }
  refs(freeze(contactEntries(textOf(FW20.documents.directory_nss as Parameters<typeof textOf>[0]))));
  rosterColumns(freeze(["Name", "Title"]), freeze(structuredClone(FIRST)));
});

test("a text with no lines is refused as no text, and a text over the held-text limit for its size", () => {
  assert.equal(codeOf(detectStaffRoster(doc("unread_pbd"), FIRST)), "no_text");
  assert.equal(codeOf(detectOrgChart(synth(""), FIRST)), "no_text");
  const huge = { text: "x".repeat(32 * 1024 * 1024 + 1) };
  const d = detectStaffRoster(huge, FIRST);
  assert.equal(!d.match && d.code, "over_limit");
  const r = readOrgChart(huge, FIRST);
  assert.equal("key" in r && r.key, "limit.content.held_text_chars");
  assert.equal(codeOf(detectOrgChart(synth("Records Division\nFiscal Section"), FIRST)), "below_floor");
});
