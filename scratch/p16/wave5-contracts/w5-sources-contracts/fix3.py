S='/tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-sources-contracts/'
exec(open(S+'fix1.py').read().split('# ---------------- inbox')[0])
import textwrap
f=F('tpl/sources.ts')
f.sp("// What is put back is seen by nobody","// Rule: a consent in doubt.","""// What is put back is seen by nobody who couldn't have seen it where it came from: while that rests on something still closed, only by those who recorded it or are named to read it. What was expunged here, or cut back for a paid result, stays so, whichever part is opened later (rule "a copy put back" of `intake/inbox`).
//
// What it says against showing a source counts at once. A consent or a public citation counts as far as it did where it came from: each part says of each whether it opened its detail when the parts were made, judged on everything held, seen by the part's member or not, and with no withdrawal waiting. So what spoke against it counts though it is still closed, or stayed out. One that opened nothing then, or that came through a later copy in a part still closed, opens nothing until a member records it here anew.

""")
f.w("Whoever sees the consent is asked, though they may not see the withdrawal or its source, since else nobody might be.","Whoever sees the consent is asked, whether or not they see the withdrawal, since else nobody might be.")
f.w("and each question put to the source (`askConsent`) about what they see, so that it is answered still; and neither","and each question put to the source (`askConsent`) about what they see; and neither")
f.save()
f=F('tpl/parts.ts')
f.w("That others may have parts still closed, and that something may have stayed out, is so of every complete copy, and is told of no one (rule: the states of a copy's parts).","Whether others have parts still closed, and whether anything stayed out, is told to nobody (rule: the states of a copy's parts).")
f.w("and as often again by chance, one time in two that the last page of a making was given out, so that a new making tells nobody that something was expunged","and by chance too, one time in two that the last page of a making is first given out, so that a new making tells nobody that something was expunged")
f.save()
f=F('store-words.ts')
f.w("but nothing comes back of what was expunged there, or in what an earlier part said.","but nothing comes back that was expunged there, or that another part says was expunged.")
# rewrap
import re
def rw(m):
    ws=' '.join(l.strip().lstrip('*').strip() for l in m.group(1).split('\n'))
    ls=textwrap.wrap('/** '+ws+' */',120,subsequent_indent=' *  ',break_long_words=False,break_on_hyphens=False)
    return '\n'.join(ls)+'\n'
f.t=re.sub(r'/\*\* ([\s\S]*?) \*/\n',rw,f.t)
f.save()
p=S+'changes.mjs'; t=open(p).read()
def r(a,b):
    global t
    assert t.count(a)==1,(a,t.count(a)); t=t.replace(a,b)
r(", since the question may be in a part still closed; and one of",", as the question may be in a part still closed; and one of")
r("That the bytes came untold as well (`arrivalsUntold` of `intake/capture`) is no part of it, nor of `restsOf`: a case would tell its readers of a document they may not see; `withdrawalsWaiting` and `sameGiver` count it.","That the bytes came untold as well (`arrivalsUntold` of `intake/capture`) is no part of it, nor of `restsOf`, since a case would tell of a document its readers may not see; `withdrawalsWaiting` and `sameGiver` count it.")
r(" and whoever gave its bytes where they came untold (`arrivalsUntold` of `intake/capture`). A document"," and whoever gave its bytes untold (`arrivalsUntold` of `intake/capture`). A document")
r("Whoever gave its bytes where they came untold (`arrivalsUntold` of `intake/capture`), as in an archive limited to projects, stands behind it too.","Whoever gave its bytes untold (`arrivalsUntold` of `intake/capture`), as in a limited archive, stands behind it too, and one that came so frees none.")
open(p,'w').write(t)
