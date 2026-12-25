import re
def sub(p, prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/walk.ts',[("""/** How a text is read, once its form is known: a walk that begins anew each time; and where its rows stand, `null` for
 *  a text that doesn't nest and for one that has none. */
export type Reading = { readonly walk: () => Walk; readonly stand: Stand | null };
""","""/** What tells one table of a page from another: the names of its columns in any order, and the words that stand right
 *  before it or as its caption, `""` where there are none. */
export type TableTold = { readonly headings: string; readonly title: string };

/** Which table of a page the rows are of: all of its tables in their order, and that one of them. */
export type OfTables = { readonly tables: readonly TableTold[]; readonly read: TableTold };

/** How a text is read, once its form is known: a walk that begins anew each time; and where its rows stand, `null` for
 *  a text of one list alone and for one that has none. */
export type Reading = { readonly walk: () => Walk; readonly stand: Stand | OfTables | null };
""")])
sub('src/open.ts',[
("""          const walk = probe.chosen();
          if (walk === null) return isPage ? "no_rows" : "another_form";
          return { form: "table", walk, stand: null };
""","""          const reading = probe.chosen();
          if (reading === null) return isPage ? "no_rows" : "another_form";
          return { form: "table", ...reading };
"""),
("import type { Plan, Reading, Stand, Way }","import type { OfTables, Plan, Reading, Stand, TableTold, Way }"),
("""const stands = new WeakMap<RowsGiven["rows"], Stand>();""","""const stands = new WeakMap<RowsGiven["rows"], Stand | OfTables>();"""),
(""" *  there or the other has more. A key that both have is then no key in common. */""",""" *  there or the other has more; or in a table of a page that can't be shown to be the one read of the other. A key that
 *  both have is then no key in common. */"""),
("""  return a !== undefined && b !== undefined && (lacks(a, b.way) || lacks(b, a.way));
}
""","""  if (a === undefined || b === undefined) return false;
  if ("tables" in a) return "tables" in b && !isOneTable(a, b);
  return !("tables" in b) && (lacks(a, b.way) || lacks(b, a.way));
}

/** Whether the table read of one page is shown to be the one read of the other. Its headings show it where no other
 *  table has them; among several that have them, the words before it, and then its place among as many. Where its
 *  headings changed, its place among as many tables shows it, unless another table has the headings of either. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isOneTable(a: OfTables, b: OfTables): boolean {
  let [ofA, ofB] = [a.tables, b.tables];
  for (const by of ["headings", "title"] as const) {
    const [inA, inB] = [a.read[by], b.read[by]];
    const have = (tables: readonly TableTold[], told: string) => tables.filter((one) => one[by] === told);
    // No words before a table tell it from no other.
    if (inA === "" && inB === "") continue;
    if (inA === inB) [ofA, ofB] = [have(ofA, inA), have(ofB, inB)];
    else if ((inB !== "" && have(ofA, inB).length > 0) || (inA !== "" && have(ofB, inA).length > 0)) return false;
    else if (by === "headings") break;
  }
  return ofA.length === ofB.length && ofA.indexOf(a.read) === ofB.indexOf(b.read);
}
"""),
])
sub('src/table.ts',[
('import { attributesOf, Markup, type MarkupMeets } from "./markup.ts";\n','import { attributesOf, Markup, type MarkupMeets } from "./markup.ts";\nimport { numberOf } from "./numbers.ts";\n'),
('import { rowOver, type Walk } from','import { type Reading, rowOver, type TableTold, type Walk } from'),
("""/** What the first reading finds of a table: its rows, and which of them names its columns. */
type Found = { rows: number; keyed: number | null; headed: number | null };
""","""/** How many characters of the words before a table are looked at. */
const TITLE_KEPT = 1000;
/** Words in little room, the same for the same words in any reading. */
const digestOf = (words: string): string => {
  const { high, low } = numberOf(words, { high: 0, low: 0 });
  return `${high}.${low}`;
};

/** What the first reading finds of a table: its rows; which of them names its columns, and what those names come to; and
 *  the words before it. */
type Found = { rows: number; keyed: number | null; headed: number | null; headings: string; title: string };
"""),
("""  readonly #tables: Found[] = [];
""","""  readonly #tables: Found[] = [];
  /** The words being read, since something set them apart from those before; and the last such words since a table
   *  began or ended. */
  #words = "";
  #title = "";
"""),
("{ rows: 0, keyed: null, headed: null };","""{ rows: 0, keyed: null, headed: null, headings: "", title: "" };"""),
("""  protected wants(table: number): boolean {
    const { rows, keyed } = this.#found(table);""","""  override opened(name: string, written: string, at: number): void {
    if (APART.has(name) || name === "caption") this.#endWords();
    if (name === "table") {
      this.#found(this.met).title = this.#title;
      this.#title = "";
    }
    super.opened(name, written, at);
  }

  override closed(name: string, at: number): void {
    if (APART.has(name) || name === "caption") this.#endWords();
    if (name === "caption" && this.met > 0) this.#found(this.met - 1).title = this.#title;
    if (name === "table") this.#title = "";
    super.closed(name, at);
  }

  override text(text: string): void {
    super.text(text);
    if (this.#words.length < TITLE_KEPT) this.#words += text.slice(0, TITLE_KEPT);
  }

  #endWords(): void {
    const words = this.#words.replace(/\\s+/g, " ").trim();
    this.#words = "";
    if (words !== "") this.#title = digestOf(words);
  }

  protected wants(table: number): boolean {
    const { rows, keyed } = this.#found(table);"""),
("""      if (this.#key !== null && cells.some(({ text }) => text === this.#key)) found.keyed ??= found.rows;
      if (cells.length > 1 && cells.every(({ isHeader }) => isHeader)) found.headed ??= found.rows;
""","""      const before = headerOf(found);
      if (this.#key !== null && cells.some(({ text }) => text === this.#key)) found.keyed ??= found.rows;
      if (cells.length > 1 && cells.every(({ isHeader }) => isHeader)) found.headed ??= found.rows;
      if (found.rows === 0 || headerOf(found) !== before)
        found.headings = digestOf(JSON.stringify(cells.map(({ text }) => text ?? "").sort()));
"""),
("""  /** The walk over the rows of the longest table, among those whose header has the key where any has; `null` where the
   *  page has no table. */
  chosen(): (() => Walk) | null {""","""  /** The rows of the longest table, among those whose header has the key where any has, and which table that is; `null`
   *  where the page has no table. */
  chosen(): Reading | null {"""),
("""    for (const [table, { rows, keyed, headed }] of this.#tables.entries()) {
      const header = keyed ?? headed ?? 0;
""","""    for (const [table, found] of this.#tables.entries()) {
      const { rows, keyed } = found;
      const header = headerOf(found);
"""),
("""    return () => new TableRows(table, header, this.#key);
""","""    const tables: readonly TableTold[] = this.#tables.map(({ headings, title }) => ({ headings, title }));
    return {
      walk: () => new TableRows(table, header, this.#key),
      stand: { tables, read: tables[table] as TableTold },
    };
"""),
("""/** The first reading. */
""","""/** Which row names a table's columns: the first that has the key, or else that is all of headings, or else the first. */
const headerOf = ({ keyed, headed }: Found): number => keyed ?? headed ?? 0;

/** The first reading. */
"""),
])
sub('contract.ts',[(""" the other
 *  has too, while its rows were read from another place: the list was emptied, or another has more now. So what
 *  `openRows` answered is given here as it is, with its own `rows`.
""",""" the other
 *  has too, while its rows were read from another place: the list was emptied, or another has more now. Nor, of two web
 *  pages, where the table read of one can't be shown to be the one read of the other. It is shown by headings that no
 *  other table of either page has; where several have them, by the words before it or in its caption, or by its place
 *  among as many; and where its headings changed, by its place among as many tables, none of which has the headings of
 *  the other page's. So what `openRows` answered is given here as it is, with its own `rows`.
"""),
(""" `undetermined` says why the row
 *  was matched to no other: the key is missing, or stands on several rows of one version. A row is never matched by its
 *  place. */""",""" `undetermined` says why the row
 *  was matched to no other: the key is missing, on the row or in what the other version can be shown to have of the same
 *  list; or it stands on several rows of one version. A row is never matched by its place. */""")])
sub('CLAUDE.md',[("""though the record around it, or the other list, has the same keys.
""","""though the record around it, or the other list, has the same keys.
- **Which table of a page was read** (`isOneTable` of `src/open.ts`): the names of a table's columns tell it, in any order; then the words before it or its caption; then its place among as many. A table whose headings changed where it stands is the same, and its rows are compared. One that can't be shown to be the same shares no key, and its rows are `undetermined`.
""")])
sub('test/compare.test.ts',[("""  ["a list under another name",""","""  [
    "a web page's table that another outgrew",
    `${PERMITS}<table><tr><th>id<th>staff<tr><td>1<td>Ann</table>`,
    `${PERMITS}<table><tr><th>id<th>staff<tr><td>1<td>Ann<tr><td>2<td>Bo<tr><td>3<td>Cy</table>`,
    { undetermined: 5 },
  ],
  [
    "a table that a new one like it outgrew",
    `<h3>May</h3>${PERMITS}<h3>April</h3>${table("1", "Ash")}`,
    `<h3>June</h3>${table("1", "Yew", "2", "Box", "3", "Bay")}<h3>May</h3>${PERMITS}`,
    { undetermined: 5 },
  ],
  [
    "a table whose headings changed where it stands, beside another",
    `${PERMITS}<table><tr><th>id<th>staff<tr><td>1<td>Ann</table>`,
    `${PERMITS.replace("name", "street")}<table><tr><th>id<th>staff<tr><td>1<td>Bo</table>`,
    { changed: 2 },
  ],
  ["a list under another name","""),
("""const CSV =""","""const table = (...cells: readonly string[]): string =>
  `<table><tr><th>id<th>name${cells.map((cell, at) => `${at % 2 === 0 ? "<tr>" : ""}<td>${cell}`).join("")}</table>`;
const PERMITS = table("1", "Oak", "2", "Elm");
const CSV =""")])
