exec(open('/tmp/claude-0/s/952222146101/scratchpad/facts/roster-names/edit2.py').read().split("a0=open")[0])
import re
s=open('src/roster/lines.ts').read()
i=s.index("// Letters after a name, "); k=s.index("/** Whether a string opening with a name-shaped span may be a surname of several words and its given")
s=s[:i]+'''// Letters after a name, "Randy Mach, PE": two capitals, more without a vowel, or a word ending in a capital after a small
// letter, "PhD". Measured on the charts: 13 such lines, and none whose given name stands in capitals after a surname that
// doesn't. Any other word in capitals may be a name.
const CREDENTIAL = /^(?:\\p{Lu}{2}|[B-DF-HJ-NP-TV-XZ]{3,}|\\p{Lu}\\p{L}*\\p{Ll}\\p{Lu})$/u;

'''+s[k:]
open('src/roster/lines.ts','w').write(s)
s=open('src/roster/tables.ts').read()
i=s.index("      const opening = surnameFirst(rw, rest);"); k=s.index("    const [only] = names;")
s=s[:i]+'''      const opening = surnameFirst(rw, rest);
      const spans = nameSpans(rw, rest.slice(opening?.end ?? 0)).map((x) => x.text);
      if (opening) maybe++;
      else if (spans.length === 1 && isWordSetBefore(rw, rest)) {
        maybe++;
        return [];
      }
      return spans;
    });
'''+s[k:]
open('src/roster/tables.ts','w').write(s)
sub('contract.ts',[('''are no given name: two capitals, or more
   *  without a vowel. */''','''are no given name: two capitals, more
   *  without a vowel, or a word ending in a capital after a small letter. */''')])
sub('test/roster.test.ts',[
('''  // With no title the jurisdiction knows, the document's own name for itself bears the lines out.
''','''  // With no title the jurisdiction knows, the document's own name for itself bears the lines out, and so is no second
  // ground that would make it certain.
'''),
('''[...untitled].join''' if False else '''untitled].join("\\n")), j)), "certain");
''','''untitled].join("\\n")), j)), "likely");
'''),
('''// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("places, units and names listed with commas make no roster''','''// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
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
    assert.equal(codeOf(detectStaffRoster({ text: ["Staff Roster", ...lines].join("\\n") }, FIRST)), "likely");
  }
});

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("a heading that lists what a department does names the organization, and a lone name printed surname first does not", () => {
  const organization = (first: string) => {
    const text = `${first}\\nStaff Roster\\nBo Birch, Director`;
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
    "Fiscal Year 2023-2024",
    "Birch, Bo, 1234 Broadway, Apt 5",
    "Birch, Bo, 12 Alameda, Oakland",
    "Dan Elm Local 107 17-19",
  ];
  const p = roster({ text: lines.join("\\n") });
  const unread = [null, null, "BO BIRCH", "Fax", "Fiscal Year 2023-2024"];
  assert.deepEqual(
    p.unread.map((x) => x.line),
    unread,
  );
  assert.deepEqual(
    rows(p).map((x) => x.line),
    ["Birch, Bo", "Birch, Bo, Oakland", "Dan Elm Local 107 17-19"],
  );
  assert.deepEqual(
    chart({ text: lines.slice(0, 7).join("\\n") }).unread.map((x) => x.line),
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
test("places, units and names listed with commas make no roster'''),
('''  assert.equal(codeOf(d), "below_floor");
});
''','''  assert.equal(codeOf(d), "below_floor");
  // Nor does the document's name for itself make one of them.
  const cities = ["Oakland", "Berkeley", "Alameda", "Hayward", "Fremont"].map((x, i) => `${x}, California 9450${i}`);
  assert.equal(codeOf(detectStaffRoster(synth(["Roster of Member Cities", ...cities].join("\\n")), FIRST)), "below_floor");
});
'''),
])
