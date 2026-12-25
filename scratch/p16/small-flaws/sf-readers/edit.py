def sub(f,prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
sub('src/roster/lines.ts',[
('''/** Whether the whole string, trimmed and a trailing comma or semicolon aside, is one name-shaped span. */
export function isName(rw: RosterWords, s: string): boolean {
  const t = String(s)
    .trim()
    .replace(/[,;]+$/, "")
    .trim();
  return !!t && rw.nameWhole.test(t) && cut(rw, t) === t;
}
''','''/** The one name-shaped span a whole string is, trimmed and without the comma or semicolon that set off what stood after
 *  it, or null. A comma inside the name, before its suffix, stays. */
export function wholeName(rw: RosterWords, s: string): string | null {
  const t = String(s)
    .trim()
    .replace(/[,;]+$/, "")
    .trim();
  return !!t && rw.nameWhole.test(t) && cut(rw, t) === t ? t : null;
}

/** Whether the whole string is one name-shaped span, as `wholeName` reads it. */
export const isName = (rw: RosterWords, s: string): boolean => wholeName(rw, s) !== null;
'''),
('''  const SUFFIX = `(?:,?\\\\s+${languagePiece(j, "name_suffixes")})`;
''','''  const suffixes = languagePiece(j, "name_suffixes");
  const SUFFIX = `(?:,?\\\\s+${suffixes})`;
  // A suffix is never taken for one more word of the name, which would leave its full stop behind.
  const NEXT = `(?!${suffixes}(?![\\\\p{L}\\\\p{N}]))${WORD}`;
'''),
('(?:${NICK}\\\\s+)?${WORD}){1,3}','(?:${NICK}\\\\s+)?${NEXT}){1,3}'),
])
sub('src/roster/staff-roster.ts',[
('''first word. Measured on an agenda: 21 of its 22 lines opening with a name-shaped span carry one; no row of the three
// rosters. Names listed together are split at a comma, an ampersand, a slash, a semicolon or the language's "and".
''','''first word. Measured on an agenda: 21 of its 22 lines opening with a name-shaped span carry one; no row of the three
// rosters. Names listed together are split at a comma, an ampersand, a slash, a semicolon or the language's "and", but
// not at the comma before a name's suffix.
'''),
('`\\\\s*(?:,|&|','`\\\\s*(?:,(?!\\\\s*${languagePiece(j, "name_suffixes")}\\\\b)|&|'),
('''    if (isName(rw, rest) && contiguous''','''    const name = wholeName(rw, rest);
    if (name && contiguous'''),
('''            name: rest,
''','''            name,
'''),
('''  titleSpans,
  withoutContacts,
} from "./lines.ts";''','''  titleSpans,
  wholeName,
  withoutContacts,
} from "./lines.ts";'''),
])
sub('src/roster/org-chart.ts',[
('''      const rest = removeSpans(text, ts);
''','''      const name = wholeName(rw, removeSpans(text, ts));
'''),
('''ts.length === 1 && isName(rw, rest)''','''ts.length === 1 && name'''),
('''name: rest, offset''','''name, offset'''),
('''  titleSpans,
  withoutContacts,
''','''  titleSpans,
  wholeName,
  withoutContacts,
'''),
])
sub('test/roster.test.ts',[
('''// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
test("the measured charts match,''','''// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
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
  const text = lines.join("\\n");
  const j = heldJurisdiction("test-port-ellery");
  const p = roster(synth(text), j);
  const row = (line: number, r: object) => {
    const offset = text.indexOf(`${lines[line]}`);
    return { ...r, source: { kind: "doc-para", ref: `o${offset}`, offset } };
  };
  const title = "Harbour Master";
  assert.deepEqual(p.rows, [
    row(0, { name: "Bo Birch", title }),
    row(1, { name: "Bo Birch, Jr.", title }),
    row(2, { name: "Bo Birch Jr.", title }),
    row(3, { name: "Bo Birch, Jr.", title }),
    row(3, { name: "Ann Alder", title }),
    { name: "Bo Birch, Jr.", source: { kind: "doc-para", ref: "o0", offset: 0 } },
    row(5, { line: "Cy Cedar, Clerk", why: "name_not_divided" }),
    row(6, { line: "Ann Alder, PhD, Clerk", why: "name_not_divided" }),
  ]);
  assert.deepEqual([p.divided, p.whole], [6, 2]);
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
test("the measured charts match,'''),
])
