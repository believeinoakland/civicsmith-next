import re
p='docs/engineering/slices/port/owed/w7-operations-contracts.md'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r("Six flaws of this family were met and are mended in the words, for the code to follow:","Six flaws of this family on `main` were met and are mended in the words, for the code to follow. Each stands as a notice on `slice/operations`, which the pull request that brings its code closes:")
r("- An act can't be expunged whole:","- `n5ae0wmy8`: an act can't be expunged whole:")
r("- `standingWordsExpungedUnderHold` doesn't","- `npecr7ev7`: `standingWordsExpungedUnderHold` doesn't")
r("- Turns missed before","- `nka9vbk56`: turns missed before")
r("- An uptake of a proposal to watch","- `nhdkf31v4`, its first part: an uptake of a proposal to watch")
r("`standAsked` writes a line.","`standAsked` of `slice/operations` writes a line, so it comes with that package's landing.")
r("- A proposal made to the whole team","- `nhdkf31v4`, its second part: a proposal made to the whole team")
r("- A turn's outcome is noted","- `naj2pg6qt`: a turn's outcome is noted")
i=s.index("- **For Bob, to be raised in the viewer"); j=s.index("\n\n## For the canon")
s=s[:i]+"- **Asked of Bob:** `qnasf4bwr` on `1hmeec`, whether one member may remove all of a watch, a request or a sweep for good, and who is told. Decided while he is away, as for following a page (`qny0exanm`): any contributing member who sees it, and nobody is sent a notice; its history says that it was removed, by whom and on what ground. If he decides otherwise, `expungeStandingWords` of `{ whole }` is what changes."+s[j:]
open(p,'w').write(s)
