import textwrap
P='packages/found/row-changes/'
def sub(f,*prs):
    s=open(P+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(P+f,'w').write(s)
sub('src/walk.ts',("""whether it is one record, and no element of a list; and whether
 *  anything stands in the text at the end of a way. */""","""whether it is one record, and no element of a list; and whether
 *  the text has the list or element that a way to a row leads through last, while its own rows are others. */"""),
("readonly has: (way: Way) => boolean","readonly passesBy: (way: Way) => boolean"))
sub('src/places.ts',("/** Whether a way leads to a place, once","/** The place that a way leads to, once"),
("export function leads<P extends Branch<P>>(place: P, way: readonly (string | null)[]): boolean {","export function placeAt<P extends Branch<P>>(place: P, way: readonly (string | null)[]): P | null {"),
("  return at !== null;","  return at;"))
sub('src/json.ts',("type Branch, leads, mostOf, namesRows, Places, placesOf","type Branch, mostOf, namesRows, Places, placeAt, placesOf"),
("        has: (way) => leads(this.#root, way),","""        passesBy: (way) => {
          const list = placeAt(this.#root, way.slice(0, -1));
          return list !== null && list !== best;
        },"""))
sub('src/xml.ts',("type Branch, leads, mostOf, namesRows, Places, placesOf","type Branch, mostOf, namesRows, Places, placeAt, placesOf"),
("        has: ([name, ...way]) => name === root.name && leads(root, way),","""        passesBy: ([name, ...way]) =>
          name === root.name && placeAt(root, way.slice(0, -1)) !== null && placeAt(root, way) !== rows,"""))
sub('src/open.ts',(""" no row of theirs but what was around them; or in a list that is empty there, so that another was read. A key that both
 *  have is then no key in common. */""",""" no row of theirs but what was around them; or in a list that it has too, but passed by for another, since it is empty
 *  there or the other has more. A key that both have is then no key in common. */"""),
("{ way, isAlone, has }: Stand","{ way, isAlone, passesBy }: Stand"),
("(!has(rows) && has(rows.slice(0, -1)))","passesBy(rows)"))
s=open(P+'contract.ts').read()
i=s.index("A row is matched by its key alone,"); e="with its own `rows`."; j=s.index("own `rows`.",i)+len("own `rows`.")
t=s[i:j].replace('\n *  ',' ')
a="or in a list or element that is in the other too and holds none there: that list was emptied."
assert a in t
t=t.replace(a,"or in a list or element that the other has too, while its rows were read from another place: the list was emptied, or another has more now.")
k=s.rfind('\n',0,i)+1
s=s[:k]+'\n'.join(textwrap.wrap(t,width=120,initial_indent=' *  ',subsequent_indent=' *  ',break_on_hyphens=False,break_long_words=False))+s[j:]
open(P+'contract.ts','w').write(s)
sub('CLAUDE.md',("or in what is empty there, `areApart`","or in a list that is there too but wasn't the one read, `areApart`"),
("So an emptied list is told as `undetermined` whatever its name, though the record around it, or another list, has the same keys.","So a list that was emptied, or that another outgrew, is told as `undetermined` whatever its name, though the record around it, or the other list, has the same keys."))
sub('test/compare.test.ts',("""  ["a list under another name",""","""  [
    "a list that another beside it outgrew",
    '{"permits":[{"id":1},{"id":2}],"staff":[{"id":1}]}',
    '{"permits":[{"id":1},{"id":2}],"staff":[{"id":1},{"id":2},{"id":3}]}',
    { undetermined: 5 },
  ],
  [
    "the same of XML",
    '<l><permit id="1"/><permit id="2"/><staff id="1"/></l>',
    '<l><permit id="1"/><permit id="2"/><staff id="1"/><staff id="2"/><staff id="3"/></l>',
    { undetermined: 5 },
  ],
  ["a list under another name","""))
