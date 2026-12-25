import re
def sub(f,*prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
sub('src/walk.ts',
("""/** How a text is read, once it is known: its form, and a walk that begins anew each time. */
export type Plan = { readonly form: RowForm; readonly walk: () => Walk };
""","""/** Where the rows of a text that nests stand: the way to one of them from the outermost, an element of a list as
 *  `null` and what a name leads to as that name; and whether it is one record, and no element of a list. */
export type Stand = { readonly way: readonly (string | null)[]; readonly isAlone: boolean };

/** How a text is read, once its form is known: a walk that begins anew each time; and where its rows stand, `null` for
 *  a text that doesn't nest and for one that has none. */
export type Reading = { readonly walk: () => Walk; readonly stand: Stand | null };
export type Plan = Reading & { readonly form: RowForm };
"""))
sub('src/places.ts',("""/** The place that has the most of""","""/** The way to a place from the outermost, that one's own name left out. */
export function wayTo<P extends Branch<P> & { readonly name: string }>(place: P): (string | null)[] {
  const { up } = place;
  if (up === null) return [];
  return [...wayTo(up), place === up.items ? null : place.name];
}

/** The place that has the most of"""))
sub('src/json.ts',
("import { type Branch, mostOf, namesRows, Places, placesOf, placeUnder, settled } from","import { type Branch, mostOf, namesRows, Places, placesOf, placeUnder, settled, wayTo } from"),
("import { rowOver, type Walk } from","import { type Reading, rowOver, type Walk } from"),
("  /** The walk over the rows, or `null`","  /** The walk over the rows and where they stand, or `null`"),
("chosen(): (() => Walk) | null {","chosen(): Reading | null {"),
("    return () => new JsonRows(this.#root, how, this.#key);","""    return {
      walk: () => new JsonRows(this.#root, how, this.#key),
      stand: { way: [...wayTo(best), null], isAlone: single && best === this.#root },
    };"""))
s=open('src/xml.ts').read()
sub('src/xml.ts',
("import { type Branch, mostOf, namesRows, Places, placesOf, placeUnder, settled } from","import { type Branch, mostOf, namesRows, Places, placesOf, placeUnder, settled, wayTo } from"),
("import { rowOver, type Walk } from","import { type Reading, rowOver, type Walk } from"),
("  /** The walk over the rows, or `null`","  /** The walk over the rows and where they stand, or `null`"),
("chosen(): (() => Walk) | null {","chosen(): Reading | null {"),
("    const walkOf = (rows: Place | null) => () => new XmlRows(rows, root, this.#key);","""    const walkOf = (rows: Place | null): Reading => ({
      walk: () => new XmlRows(rows, root, this.#key),
      stand: rows === null ? null : { way: [root.name, ...wayTo(rows)], isAlone: rows.most === 1 },
    });"""))
sub('src/open.ts',
('import type { Plan } from "./walk.ts";','import type { Plan, Reading, Stand } from "./walk.ts";'),
('const planned = (form: Plan["form"], walk: Plan["walk"] | null): Tried => (walk === null ? "no_rows" : { form, walk });',
'''const planned = (form: Plan["form"], reading: Reading | null): Tried =>
  reading === null ? "no_rows" : { form, ...reading };

const stands = new WeakMap<RowsGiven["rows"], Stand>();

/** Whether the rows of one version stand within what the other gives as its only row. Then that is no row of theirs but
 *  what was around them, and the other lists nothing. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function isAround(one: RowsGiven, rows: RowsGiven): boolean {
  const [around, within] = [stands.get(one.rows), stands.get(rows.rows)];
  if (around?.isAlone !== true || within === undefined) return false;
  const next = within.way[around.way.length];
  return typeof next === "string" && around.way.every((step, at) => step === within.way[at]);
}'''),
("import type { NoRows, RowOver, RowsOpened,","import type { NoRows, RowOver, RowsGiven, RowsOpened,"),
("    const { form, walk } = tried;\n    const known = encoding;\n    return { ok: true, form, rows: () => rowsOf(text, known, walk) };",
"""    const { form, walk, stand } = tried;
    const known = encoding;
    const rows = () => rowsOf(text, known, walk);
    if (stand !== null) stands.set(rows, stand);
    return { ok: true, form, rows };"""),
("          return walk === null && !isPage ? \"another_form\" : planned(\"table\", walk);",
 "          if (walk === null) return isPage ? \"no_rows\" : \"another_form\";\n          return { form: \"table\", walk, stand: null };"))
s=open('src/plain.ts').read()
s=re.sub(r'(\{ form: "(?:records|parted|columns|lines)", walk: \(\) => new \w+\([^)]*\)) \}',r'\1, stand: null }',s)
assert s.count('stand: null')==4; open('src/plain.ts','w').write(s)
sub('src/compare.ts',
('import { newSeed,','import { newSeed,'),
('import { type Mark, Shelved }','import { isAround } from "./open.ts";\nimport { type Mark, Shelved }'),
("""export async function compareRows(
  before: RowsGiven,
  after: RowsGiven,
""","""export async function compareRows(
  first: RowsGiven,
  second: RowsGiven,
"""),
("""  const shelved = new Shelved(shelf);
""","""  const before = isAround(first, second) ? NOTHING : first;
  const after = isAround(second, first) ? NOTHING : second;
  const shelved = new Shelved(shelf);
"""),
("const sizeOf = (row","/** A version that lists nothing. */\nconst NOTHING: RowsGiven = { rows: async function* () {} };\n\nconst sizeOf = (row"))
sub('contract.ts',
(""" *  it holds none. In a text of lines nothing but its words tells a row, and each has its words as its key. */""",
""" *  it holds none. In a text of lines nothing but its words tells a row, and each has its words as its key.
 *
 *  A text that lists nothing has rows, and none of them: a feed with no entry, a table with a header alone, or a list
 *  that is empty and is named as rows are (`rows`, `records`, `results`, `result`, `entries`, `features`, `data`,
 *  `value`), or by whatever name where no record has the key. Any other record with an empty list in it is a row. */"""),
(""" *  as `null`. `undetermined` says why""",""" *  as `null`, and an undetermined one has every field, `null` on the side of the version it isn't in. A field that holds
 *  nothing reads as one that isn't there, and a number as the text of its digits. `undetermined` says why"""),
("""/** What a comparison answers: how many rows differ and how, over all of them; the page asked for, empty where none was;
 *  and the place to read on from, `null` at the end. */""","""/** What a comparison answers: how many rows differ and how, over all of them; the page asked for, empty where none was;
 *  and the place to read on from, `null` at the end. A page ends before its limit, and has a place to read on from, where
 *  its rows would be longer together than `ROW_CHARS_MAX`. */"""),
("""or no row of one has the key that the other's have, no row is told as gone
 *  or added: all of them are `undetermined`, since an outage looks the same. Two versions that list nothing differ in
 *  nothing.
 *
 *  Each is read in one pass, whatever its length, by three numbers""","""or no key stands in both, no row is told as gone
 *  or added: all of them are `undetermined`, since an outage looks the same. Two versions that list nothing differ in
 *  nothing. A version whose only row is the record that the other's rows stand within lists nothing beside it, so what
 *  \x60openRows\x60 answered is given here as it is, with its own \x60rows\x60.
 *
 *  Each is read in one pass, whatever its length, and once more as far as the last row of a page asked for: by three numbers"""))
sub('test/compare.test.ts',("""  [
    "a feed that lists nothing",""","""  [
    "an emptied list in a record that has the key of one of its rows",
    '{"id":1,"permits":[{"id":1},{"id":2}]}',
    '{"id":1,"permits":[]}',
    { undetermined: 2 },
  ],
  [
    "the same of XML, filled again",
    '<office id="1"><permits/></office>',
    '<office id="1"><permits><permit id="1"/><permit id="2"/></permits></office>',
    { undetermined: 2 },
  ],
  [
    "a record that has an empty list",
    '{"id":1,"status":"open","permits":[]}',
    '{"id":1,"status":"shut","permits":[]}',
    { changed: 1 },
  ],
  [
    "a feed that lists nothing","""))
