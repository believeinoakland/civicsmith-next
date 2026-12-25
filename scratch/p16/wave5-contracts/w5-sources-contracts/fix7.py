S='/tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-sources-contracts/'
q=open(S+'page2.md').read()
def r(a,b,n=1):
    global q
    assert q.count(a)==n,(a[:80],q.count(a)); q=q.replace(a,b)
for k,v in {"@IB":"69,300","@SB":"89,800","@PB":"23,300","@I":"66,903","@S |":"87,383 |","@P":"22,064","@Q1":"`qmxtm1q7x`, option 1","@Q3":"`q945n7yqb`"}.items(): r(k,v)
r("`inbox` 64 (67), `sources` 86 (88), `source-parts` 20 (21).","`inbox` 67 (69), `sources` 87 (90, at the line where it would be cut again), `source-parts` 22 (23).")
r("a file still waiting in the inbox stays behind unless it is pulled first, and in every","a file still waiting in the inbox stays behind unless it is pulled first (asked of Bob, `qkrdzdmzv`), and in every")
r("and three jobs before this family lands, below, with `kernel/store`'s and that of `found/part-locks`","and three jobs before this family lands, below, with `kernel/store`'s and that of `found/part-locks`, which takes the comment of `kernel/credentials` with it")
r("6. `found/part-locks`, then `intake/source-parts`","6. `found/part-locks` with the comment of `kernel/credentials`, then `intake/source-parts`")
q=q.replace("@@STORE@@",open(S+'store-words.ts').read().strip())
import re
assert '@@' not in q and not re.search(r'@Q|@I|@S\b',q)
open('/home/user/w5-sources-contracts/docs/engineering/slices/port/owed/w5-sources-contracts.md','w').write(q)
