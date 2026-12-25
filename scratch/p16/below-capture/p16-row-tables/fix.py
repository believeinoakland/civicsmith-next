import re
B='/home/user/p16-row-tables/packages/found/row-changes/'
def sub(f,*prs):
    s=open(B+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(B+f,'w').write(s)
def between(f,start,end,new):
    s=open(B+f).read(); i=s.index(start); j=s.index(end,i); open(B+f,'w').write(s[:i]+new+s[j:])
between('src/open.ts','/** Whether the table read of one page is shown','function lacks(','''/** Whether the table read of one page is shown to be the one read of the other: by its words, all the same; by headings
 *  or words before it that no other table has, unless the other of the two tells of another table; or, where both have
 *  the same words before them or none, by the tables around it, which stand as they did. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isOneTable(a: OfTables, b: OfTables): boolean {
  if (a.read.words === b.read.words) return true;
  const isHeadedAlike = a.read.headings === b.read.headings;
  const isTitledAlike = a.read.title === b.read.title;
  if (isHeadedAlike && isTitledAlike) return isAmongTheSame(a, b, (one) => isToldAlike(one, a.read));
  if (isHeadedAlike) return isAlone("headings", a, b) && !isElsewhere("title", a, b) && !isElsewhere("title", b, a);
  if (!isTitledAlike) return false;
  const isTitleItsOwn = a.read.title !== "" && isAlone("title", a, b);
  if (isTitleItsOwn && !isElsewhere("headings", a, b) && !isElsewhere("headings", b, a)) return true;
  return isAmongTheSame(a, b, () => true);
}

const isToldAlike = (one: TableTold, other: TableTold): boolean =>
  one.headings === other.headings && one.title === other.title;

/** Whether no other table of either page has the headings, or the title, of the one read. */
const isAlone = (by: "headings" | "title", ...pages: readonly OfTables[]): boolean =>
  pages.every(({ tables, read }) => tables.every((one) => one === read || one[by] !== read[by]));

/** Whether another table of the later page has the headings, or the title, of the one read of the earlier, and is none
 *  that stood beside it there already; and so the other way about. */
const isElsewhere = (by: "headings" | "title", { tables, read }: OfTables, other: OfTables): boolean =>
  read[by] !== "" &&
  other.tables.some(
    (one) =>
      one !== other.read &&
      one[by] === read[by] &&
      !tables.some((before) => before !== read && isToldAlike(before, one)),
  );

/** Whether the two read stand at one place among as many tables, and each of the others is told alike on both pages.
 *  One that nothing tells from those read but its rows must have the same words too: otherwise it could be either. */
function isAmongTheSame(a: OfTables, b: OfTables, isCounted: (one: TableTold) => boolean): boolean {
  const [ofA, ofB] = [a.tables.filter(isCounted), b.tables.filter(isCounted)];
  return (
    ofA.length === ofB.length &&
    ofA.every((one, at) => {
      const other = ofB[at] as TableTold;
      if (one === a.read || other === b.read) return one === a.read && other === b.read;
      const isLikeThoseRead = isToldAlike(one, a.read) || isToldAlike(one, b.read);
      return isToldAlike(one, other) && (!isLikeThoseRead || one.words === other.words);
    })
  );
}

''')
sub('src/walk.ts',('''/** What tells one table of a page from another: the names of its columns in any order, and the words that stand right
 *  before it or as its caption, `""` where there are none. */
export type TableTold = { readonly headings: string; readonly title: string };''','''/** What tells one table of a page from another: the names of its columns in any order; the words that stand right
 *  before it or as its caption, `""` where there are none; and all that its cells say. */
export type TableTold = { readonly headings: string; readonly title: string; readonly words: string };'''))
sub('src/table.ts',
('''/** Words in little room, the same for the same words in any reading. */
const digestOf = (words: string): string => {
  const { high, low } = numberOf(words, { high: 0, low: 0 });
  return `${high}.${low}`;
};
''','''/** Words in little room, the same for the same words in any reading. */
const NOTHING: Pair = { high: 0, low: 0 };
const written = ({ high, low }: Pair): string => `${high}.${low}`;
const digestOf = (words: string): string => written(numberOf(words, NOTHING));
'''),
('import { numberOf } from','import { numberOf, type Pair } from'),
(''' names come to; and
 *  the words before it. */
type Found = { rows: number; keyed: number | null; headed: number | null; headings: string; title: string };''',''' names come to; the
 *  words before it; and what the words of all its rows so far come to. */
type Found = {
  rows: number;
  keyed: number | null;
  headed: number | null;
  headings: string;
  title: string;
  words: Pair;
};'''),
('headed: null, headings: "", title: "" };','headed: null, headings: "", title: "", words: NOTHING };'),
('''  protected wants(table: number): boolean {
    const { rows, keyed } = this.#found(table);
    return keyed === null && rows < HEADER_WITHIN;
  }

  protected row(table: number, cells: readonly Cell[] | null): void {
    const found = this.#found(table);
''','''  protected wants(): boolean {
    return true;
  }

  protected row(table: number, cells: readonly Cell[] | null, size: number): void {
    const found = this.#found(table);
    // The number of each row is made with that of the rows above it. A row over the bound is told by its size.
    found.words = numberOf(JSON.stringify(cells?.map(({ text }) => text) ?? size), found.words);
'''),
('this.#tables.map(({ headings, title }) => ({ headings, title }));','''this.#tables.map(({ headings, title, words }) => ({
      headings,
      title,
      words: written(words),
    }));'''))
between('contract.ts',' *  pages, where the table read of one',' *\n *  Each is read in one pass',''' *  pages, where the table read of one can't be shown to be the one read of the other. It is shown by its words, all the
 *  same; by headings that no other table of either page has; by the words right before it or in its caption, where no
 *  other table has them; or, where both have the same such words or none, by its place among as many tables with the
 *  same headings, the others of them unchanged, or, where its headings changed, among as many tables, the others with
 *  the headings and such words they had. It is not shown where its headings and those words both differ, nor where
 *  either stand now with a table that wasn't beside it before. So what `openRows` answered is given here as it is, with
 *  its own `rows`.
''')
sub('CLAUDE.md',('''the names of a table's columns tell it, in any order; then the words before it or its caption; then its place among as many. A table whose headings changed where it stands is the same, and its rows are compared.''','''the names of a table's columns tell it, in any order, or the words before it or its caption, where no other table has them and the other of the two doesn't tell of another table. Where those words are the same or none, its place tells it only while the tables around it stand as they did; one that has its headings too must have the same rows. So the first reading keeps a digest of each table's cells. A table whose headings changed is the same where its title or the tables around it show so, and its rows are compared.'''))
sub('test/compare.test.ts',
('const PERMITS = "<table>','''/** A table of a page: the words before it, its two columns, and its rows by their ids from 1. */
const table = (title: string, column: string, ...cells: readonly string[]): string =>
  `<h2>${title}</h2><table><tr><th>id<th>${column}${cells.map((one, at) => `<tr><td>${at + 1}<td>${one}`).join("")}</table>`;
const PERMITS = "<table>'''),
('''  ["a list under another name", ''','''  [
    "a table in whose place another stands, with other headings and another title",
    table("Permits", "name", "Oak", "Elm"),
    table("Staff", "person", "Ann", "Bo", "Cy"),
    { undetermined: 5 },
  ],
  [
    "a table whose headings changed under its title, beside one that keeps them and a new one",
    table("Open", "name", "Oak", "Elm") + table("Closed", "name", "Fir"),
    table("News", "item", "Fair") + table("Open", "street", "Oak", "Elm") + table("Closed", "name", "Fir"),
    { changed: 2 },
  ],
  [
    "a table taken away before another like it, which nothing else tells from it",
    table("", "name", "Oak", "Elm", "Fir") + table("", "name", "Ash", "Bay"),
    table("", "name", "Ash", "Bay") + table("", "name", "Yew"),
    { undetermined: 5 },
  ],
  ["a list under another name", '''))
