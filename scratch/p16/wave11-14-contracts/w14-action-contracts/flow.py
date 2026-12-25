import re,textwrap
p='docs/engineering/slices/splits/contracts/slice-project-stances.ts'
s=open(p).read()
for st in ("/** Answers how far a project's thinking was opened","/** Takes the handle, a project, an act or a thing the record holds, and the withheld"):
    i=s.index(st); j=s.index("*/",i)+2
    t=" ".join(l.strip().lstrip("*").strip() if k else l for k,l in enumerate(s[i:j].split("\n")))
    s=s[:i]+"\n".join(textwrap.wrap(t,119,subsequent_indent=" *  ",break_long_words=False,break_on_hyphens=False))+s[j:]
open(p,'w').write(s)
p='docs/engineering/slices/port/owed/w14-action-contracts.md'
s=open(p).read()
i=s.index("- `slice/project-stances`, with its code and before"); j=s.index("\n",i)
s=s[:i]+"""- `slice/project-stances`, with its code and before this family's: `tellsOfSource`, and `OpenedReader` which fills it, take as `what` the id of any act, of its own packages or of one above, or of a thing the record holds (`string`, as `judgeThinking` of `slice/case-signing` takes it). Its paper says so since this unit; before, it had `ActId | Id<string>`, by which none of `slice/determinations`, `slice/action-keeping`, `slice/filings`, `slice/plans` and `slice/escalation` could ask it of their own acts. The contract of `slice/projects` on `main` still has that type: the flaw `ndqwb1yt1` stands on its `OpenedReader` until `slice/project-stances` takes the paper; `faults-now.md` has no row of it yet."""+s[j:]
s=s.replace("`tellsOfSource` (as asked above)","`tellsOfSource` (as its paper now has it)")
open(p,'w').write(s)
