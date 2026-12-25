import re
def sub(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)>=1,(p,a); s=s.replace(a,b)
    # reflow doc comments holding an over-long line
    def fl(m):
        c=m.group(0)
        if all(len(l)<=120 for l in c.split('\n')) or not any(b in ' '.join(c.replace('\n *',' ').split()) for b in marks): return c
        paras=re.split(r'\n \*\n',c[4:-3]); out=[]
        for i,q in enumerate(paras):
            w=' '.join(re.sub(r'\n \* +',' ',q).replace('\n *','').split())
            w=w+(' */' if i==len(paras)-1 else '')
            line='/** ' if i==0 else ' *  '; first=True
            for t in re.sub(r' \*/$','\u00a0*/',w).split(' '):
                add=t if first else ' '+t
                if len(line+add)>120: out.append(line); line=' *  '+t
                else: line+=add
                first=False
            out.append(line)
            if i<len(paras)-1: out.append(' *')
        return '\n'.join(out).replace('\u00a0',' ')
    s=re.sub(r'^/\*\*(?:(?!\*/).)*\*/',fl,s,flags=re.S|re.M)
    open(p,'w').write(s)
marks=['stay out of the copy','leaves_locked','In the published scope an edition stands']
sub('packages/edge/words/src/words/programs.ts',[("because it is never copied out: {what}","because it isn't copied out: {what}")])
sub('packages/kernel/store/src/expunge.ts',[("DELETES_EDITIONS","REACHES_EDITIONS"),
("/** The grounds on which a document in a published edition may be destroyed, or an edition deleted whole; on any other\n *  what was published stands, and a later edition states the correction. */",
"/** The grounds that reach a published edition: a court's order, which may name a document in one or one whole, and that\n *  material is unlawful to hold, on which a document alone is destroyed. On any other what was published stands, and a\n *  later edition states the correction. */")])
sub('packages/slice/restore/contract.ts',[("a table whose class has become `never` is still read in the copies that carry its\n *  rows, by","a table whose class has become `never` or `leaves_locked` is still read in the copies\n *  that carry its rows, by")])
sub('packages/slice/export/contract.ts',[("one named only by rows that\n *  never leave does not travel, and one","one named only by rows that\n *  stay out of the copy does not travel, and one"),("of a table whose rows never leave is counted","of a table whose rows stay out of the copy is counted")])
sub('packages/app/plane/src/own.ts',[("The rest have tables whose rows never leave, or\n *  none. */","The rest have tables whose rows never leave, or\n *  leave only locked, or none. */")])
sub('packages/kernel/store/contract.ts',[])
