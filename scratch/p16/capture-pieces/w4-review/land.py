import re
d='/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-review/description.md'
def sub(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(s.count(a),a)
        s=s.replace(a,b)
    open(p,'w').write(s)
s=open(d).read()
i=s.index("- **A signed account, or a match's reason"); j=s.index("## Left open")
s=s[:i].rstrip()+"\n\n"+s[j:]
open(d,'w').write(s)
sub(d,[("65,131 bytes","65,313 bytes"),
("passed on the last commit: five test files over the real packages beneath it, 86 seconds.","passed over the last code, with the branches of `intake/capture` and `intake/gathering` merged in: the test files run over the real packages beneath it. After it only the layout of one test file changed. It hasn't run over today's `main`."),
("## Left open\n\n","""## Left open

- A signed account, or a match's reason, that is a paid result's address and nothing more stays whole when that address is cut back. The coordinator decided it, and Bob is asked: `qy0j95h3k`, on `pv4be6`. Until he answers, the comment of `cutReviewed` ("a reason or other words kept here") says more than the code does; it follows his answer.
"""),
("- `n1stn6078` (","- `nckq250j3` (`fleet/browser`, `Load`): asks for the instant an archive took each load, for `intake/fetch` to read. This package renders nothing.\n- `n1stn6078` ("),
("- `nsw2rrypj` (`intake/fetch`, `archiveFolder`): the first known fault.","- `nk12mkxt0` (`intake/capture`, `setDocumentEdge`): the second known fault; it closes only with that mend.\n- `nsw2rrypj` (`intake/fetch`, `archiveFolder`): the first known fault."),
("Nothing waits for it.\n","Nothing waits for it.\n\n`qy0j95h3k`, on `pv4be6`: does a signed note that is only a paid result's address stay whole when the address is cut back? The code follows the coordinator's decision, that it does.\n"),
])
sub('docs/engineering/slices/port/owed/w4-review.md',[("and asks Bob; the comment","and asks Bob (`qy0j95h3k`); the comment")])
