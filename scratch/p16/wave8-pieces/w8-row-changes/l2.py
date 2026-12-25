import textwrap
def sub(f,a,b):
    s=open(f).read(); assert s.count(a)==1,a; open(f,'w').write(s.replace(a,b))
sub('packages/found/row-changes/src/xml.ts','isAlone: rows.most === 1','isAlone: rows.elements === 1')
f='packages/found/row-changes/contract.ts'
def reflow(start,end):
    s=open(f).read(); i=s.index(start); j=s.index(end,i)+len(end)
    t=s[i:j].replace('\n *  ',' ')
    k=s.rfind('\n',0,i)+1; lead=s[k:i]
    w=textwrap.wrap(t,width=120,initial_indent=lead,subsequent_indent=' *  ',break_on_hyphens=False,break_long_words=False)
    open(f,'w').write(s[:k]+'\n'.join(w)+s[j:])
reflow('One row that differs between two','matched by its place. */')
reflow('What a comparison answers:','`ROW_CHARS_MAX`. */')
reflow('A row is matched by its key alone','with its own `rows`.')
s=open(f).read(); s=s.replace("""and once more as far as the last row of a page asked for: by three numbers that stand for each row, so what it costs grows with
 *  the rows and never with their square.""","""and once more, as far as its last row, for a page. It is compared by three numbers that stand for each row, so what it costs grows with the rows and never with their square."""); open(f,'w').write(s)
reflow('Each is read in one pass','keeps nothing. */')
sub('packages/found/row-changes/CLAUDE.md','- **A field that holds nothing**',"""- **A record around the other's rows is no row.** `openRows` keeps where its rows stand (`Stand` of `src/walk.ts`), by the `rows` it answered; where the only row of one version is what the other's rows stand within, `isAround` of `src/open.ts` says so, and `compareRows` takes it to list nothing. So an emptied list under any name is told as `undetermined`, though the record around it has the key.
- **A field that holds nothing**""")
