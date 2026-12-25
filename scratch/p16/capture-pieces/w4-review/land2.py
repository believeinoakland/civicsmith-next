d='/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-review/'
def sub(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(s.count(a),a)
        s=s.replace(a,b)
    open(p,'w').write(s)
s=open(d+'description.md').read()
i=s.index("- A signed account, or a match's reason"); j=s.index("- No act takes a mistaken")
s=s[:i]+"""- A signed account that is a paid result's address and nothing more stays whole when that address is cut back. The coordinator decided it, and Bob is asked: `qy0j95h3k`, on `pv4be6`. Until he answers, the comment of `cutReviewed` ("a reason or other words kept here") says more than the code does; it follows his answer.
"""+s[j:]
k=s.index("## Left open")
s=s[:k]+"""- **To settle before the merge: a match's reason that is a paid result's address and nothing more stays whole when the address is cut back** (`cutReviewed`). The coordinator's word to this unit was that it stays, but `qy0j95h3k` tells Bob that it is cut, "as your rule already says" (`pv4be6`). By the question, the code lets that promise fail. Either the reason is cut, for which the record must be able to change the reason on the edge `matches_posted`, or the question's text is put right.

"""+s[k:]
s=s.replace("The code follows the coordinator's decision, that it does.","The code follows the coordinator's decision, that it does. What it says of a match's reason isn't what the code does (Known faults).")
open(d+'description.md','w').write(s)
sub('docs/engineering/slices/port/owed/w4-review.md',[("and asks Bob (`qy0j95h3k`); the comment","and asks Bob (`qy0j95h3k`), whose text says, though, that a match's reason is cut: the code or that text is to be put right before the merge; the comment")])
