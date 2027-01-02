import re,sys
T='/tmp/claude-0/s/003111130468/scratchpad/mwYoC/'
rx=re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',re.S)
def claude(m):
    a,b=m.group(1),m.group(2)
    if a.startswith('| `power.ts`'):
        return a.rstrip(' |\n')+"; `power-freeze.ts`, making a table of the acts that used an office's powers |\n"
    return a+re.sub(r'(?m)^(4[4-7])\.',lambda k:str(int(k[1])+1)+'.',b)
def screens(m):
    a,b=m.group(1),m.group(2)
    if a.startswith('**Built'):
        return "**Built:** 5a, 5b, and 5c with its gate (points 1 to 3 below, and of 6 the tables' own columns and codes); of 5d its first steps ([`like-cases-duties.md`](like-cases-duties.md)). 5e isn't built, nor the table of a duty's acts.\n"
    return b.split('\n')[0]+'\n'+''.join(l+'\n' for l in a.rstrip('\n').split('\n')[1:])+'\n'.join(b.split('\n')[1:])
for n,f,p in (('out.CLAUDE.md',claude,'packages/ui/subjects/CLAUDE.md'),('out.like-cases-screens.md',screens,'docs/engineering/slices/port/owed/like-cases-screens.md')):
    t=rx.sub(f,open(T+n).read()); assert '<<<<' not in t; open(p,'w').write(t)
