import textwrap
P='packages/found/row-changes/'
def sub(f,*prs):
    s=open(P+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(P+f,'w').write(s)
sub('src/walk.ts',(""" *  `null` and what a name leads to as that name; and whether it is one record, and no element of a list. */
export type Stand = { readonly way: readonly (string | null)[]; readonly isAlone: boolean };""",""" *  `null` and what a name leads to as that name; whether it is one record, and no element of a list; and whether
 *  anything stands in the text at the end of a way. */
export type Way = readonly (string | null)[];
export type Stand = { readonly way: Way; readonly isAlone: boolean; readonly has: (way: Way) => boolean };"""))
sub('src/places.ts',("/** The place that has the most of","""/** Whether a way leads to a place, once the places are settled. */
export function leads<P extends Branch<P>>(place: P, way: readonly (string | null)[]): boolean {
  let at: P | null = place;
  for (const step of way) at = at === null ? null : step === null ? at.items : placeUnder(at, step);
  return at !== null;
}

/** The place that has the most of"""))
sub('src/json.ts',("import { type Branch, mostOf","import { type Branch, leads, mostOf"),
("      stand: { way: [...wayTo(best), null], isAlone: single && best === this.#root },","""      stand: {
        way: [...wayTo(best), null],
        isAlone: single && best === this.#root,
        has: (way) => leads(this.#root, way),
      },"""))
sub('src/xml.ts',("import { type Branch, mostOf","import { type Branch, leads, mostOf"),
("      stand: rows === null ? null : { way: [root.name, ...wayTo(rows)], isAlone: rows.elements === 1 },","""      stand: rows && {
        way: [root.name, ...wayTo(rows)],
        isAlone: rows.elements === 1,
        has: ([name, ...way]) => name === root.name && leads(root, way),
      },"""))
s=open(P+'src/open.ts').read()
i=s.index("/** Whether the rows of one version stand within"); j=s.index("\n}",i)+2
s=s[:i]+"""/** Whether the rows of one version stand nowhere in the other: within what that one gives as its only row, which is then
 *  no row of theirs but what was around them; or in a list that is empty there, so that another was read. A key that both
 *  have is then no key in common. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function areApart(one: RowsGiven, other: RowsGiven): boolean {
  const [a, b] = [stands.get(one.rows), stands.get(other.rows)];
  return a !== undefined && b !== undefined && (lacks(a, b.way) || lacks(b, a.way));
}

function lacks({ way, isAlone, has }: Stand, rows: Way): boolean {
  const isWithin = typeof rows[way.length] === "string" && way.every((step, at) => step === rows[at]);
  return (isAlone && isWithin) || (!has(rows) && has(rows.slice(0, -1)));
}"""+s[j:]
s=s.replace("Reading, Stand }","Reading, Stand, Way }"); open(P+'src/open.ts','w').write(s)
sub('src/compare.ts',('import { isAround }','import { areApart }'),
("  first: RowsGiven,\n  second: RowsGiven,","  before: RowsGiven,\n  after: RowsGiven,"),
("""  const before = isAround(first, second) ? NOTHING : first;
  const after = isAround(second, first) ? NOTHING : second;
""",""),
("/** A version that lists nothing. */\nconst NOTHING: RowsGiven = { rows: async function* () {} };\n\n",""),
("  const earlier = await numbered(before, false, shelved, standing, seed);","""  // Rows of lists apart have no key in common, so the keys of the earlier come to other numbers.
  const other = areApart(before, after) ? { high: seed.low, low: ~seed.high >>> 0 } : seed;
  const earlier = await numbered(before, false, shelved, standing, seed, other);"""),
("numbered(after, true, shelved, standing, seed)","numbered(after, true, shelved, standing, seed, seed)"),
("  seed: Pair,\n): Promise<number | RowOver>","  seed: Pair,\n  ofKeys: Pair,\n): Promise<number | RowOver>"),
("numberOf(row.key, seed)","numberOf(row.key, ofKeys)"),
("where the versions have no key in common, or one","where the versions have no key in common, their lists are apart, or one"))
s=open(P+'contract.ts').read()
a=s.index(" A version whose\n"); b=s.index("with its own `rows`.",a)+len("with its own `rows`.")
s=s[:a]+" Nor does a key stand in both where the rows of one stand within the only row of the other, or in a list or element that is empty in the other: that one's list was emptied. So what `openRows` answered is given here as it is, with its own `rows`."+s[b:]
i=s.index("A row is matched by its key alone,"); j=s.index("with its own `rows`.",i)+len("with its own `rows`.")
k=s.rfind('\n',0,i)+1
s=s[:k]+'\n'.join(textwrap.wrap(s[i:j].replace('\n *  ',' '),width=120,initial_indent=' *  ',subsequent_indent=' *  ',break_on_hyphens=False,break_long_words=False))+s[j:]
open(P+'contract.ts','w').write(s)
s=open(P+'CLAUDE.md').read()
i=s.index("- **A record around the other's"); j=s.index('\n',i)
s=s[:i]+"- **Lists apart have no key in common.** `openRows` keeps where its rows stand (`Stand` of `src/walk.ts`), by the `rows` it answered. Where the rows of one version stand within the only row of the other, or in what is empty there, `areApart` of `src/open.ts` says so, and `compareRows` lets no key of theirs match. So an emptied list is told as `undetermined` whatever its name, though the record around it, or another list, has the same keys."+s[j:]
open(P+'CLAUDE.md','w').write(s)
s=open(P+'test/compare.test.ts').read()
s=s.replace("""    '{"id":1,"permits":[]}',
    { undetermined: 2 },""","""    '{"id":1,"permits":[]}',
    { undetermined: 3 },""").replace("""<permit id="2"/></permits></office>',
    { undetermined: 2 },
  ],""","""<permit id="2"/></permits></office>',
    { undetermined: 3 },
  ],
  [
    "an emptied list beside another that has its keys",
    '{"permits":[{"id":1},{"id":2}],"staff":[{"id":1}]}',
    '{"permits":[],"staff":[{"id":1}]}',
    { undetermined: 3 },
  ],
  ["a list under another name", '{"permits":[{"id":1},{"id":2}]}', '{"licenses":[{"id":1}]}', { removed: 1 }],""")
open(P+'test/compare.test.ts','w').write(s)
