def sub(p, prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/open.ts',[("    // No words before a table tell it from no other.\n","    // Two tables with no words before them are told by neither.\n")])
sub('src/table.ts',[
("""    if (this.#words.length < TITLE_KEPT) this.#words += text.slice(0, TITLE_KEPT);
""","""    // However the text is cut, the words come to the same.
    if (this.#words.length < TITLE_KEPT) this.#words += text.slice(0, TITLE_KEPT - this.#words.length);
"""),
("""if (name === "caption" && this.met > 0) this""","""if (name === "caption" && this.met > 0 && this.#title !== "") this"""),
])
sub('contract.ts',[("""that no
 *  other table of either page has; where several have them, by the words before it or in its caption, or by its place
 *  among as many; and where its headings changed, by its place among as many tables, none of which has the headings of
 *  the other page's. So""","""that no
 *  other table of either page has; where several have them, by the words right before it or in its caption, or, where
 *  those don't tell, by its place among as many; and where its headings changed, by its place among as many tables,
 *  while neither page has a table with the headings of the one read of the other. So"""),
("""the key is missing, on the row or in what the other version can be shown to have of the same
 *  list; or it stands on several rows of one version.""","""the key is missing, on the row itself or because the two versions can't be shown to have a key
 *  in common (`compareRows`); or it stands on several rows of one version.""")])
sub('test/compare.test.ts',[("""  [
    "a table that a new one like it outgrew",
    `<h3>May</h3>${PERMITS}<h3>April</h3>${table("1", "Ash")}`,
    `<h3>June</h3>${table("1", "Yew", "2", "Box", "3", "Bay")}<h3>May</h3>${PERMITS}`,
    { undetermined: 5 },
  ],
""",""),
("""const table = (...cells: readonly string[]): string =>
  `<table><tr><th>id<th>name${cells.map((cell, at) => `${at % 2 === 0 ? "<tr>" : ""}<td>${cell}`).join("")}</table>`;
const PERMITS = table("1", "Oak", "2", "Elm");
""","""const PERMITS = "<table><tr><th>id<th>name<tr><td>1<td>Oak<tr><td>2<td>Elm</table>";
""")])
