import re
page=open('docs/engineering/slices/port/owed/p16-refusal-facts.md').read()
D='/tmp/claude-0/s/952222146101/scratchpad/refusal-facts/p16-refusal-facts/notices/'
subj={'intake/acquisition':'PlaceOutside','slice/content':'PlaceOutside','slice/registers':'StatementMalformed','substrate/analysis':'TextMalformed','substrate/judgments':'NotAJudgment','substrate/money':'TextMalformed','substrate/norms':'DetailRefused','substrate/obligations':'TextMalformed','substrate/organisations':'TextMalformed','substrate/ties':'TextMalformed'}
for p,s in subj.items():
    line=re.search(r'^- `'+re.escape(p)+r'`.*?: (.*)$',page,re.M).group(1)
    open(D+p.replace('/','-')+'.md','w').write(f'''What goes wrong: the contract promises that a refusal names or carries a detail (which text, which field, what limit), and an op's caller doesn't get it: the code gives it under a name that `kernel/ops` drops, or doesn't give it. The refusals: {line}

What it breaks: ktanx7: "A refusal names what is wrong and why, in the member's own terms." The member reads that something is malformed, and not what.

How sure: seen in the code, not run.

Who mends it and when: this package's own next job. A refusal has a place for such details once the pull request of claude/p16-refusal-facts is in (it closes nhn74j751 on `kernel/ops`): `facts` of `RefusedWhy` (`RefusalFact`), and `outside` for what a passage lies outside. The names that have words and how to choose between a code and a value: docs/engineering/slices/port/owed/p16-refusal-facts.md, "Owed by others". One notice for the package: it stands on {s} and covers every refusal named above.
''')
    print(p,s)
