import re
p="docs/engineering/slices/port/owed/p16-refusal-facts.md"
t=open(p).read()
a="- (`ne9r878gq`) `substrate/judgments`"
assert t.count(a)==1
t=t.replace(a,"- (`n2hg4t53r`) `substrate/interest-checks`: `TextMalformed` (which text), `VocabularyUnknown` (which word of the condition).\n"+a)
open(p,'w').write(t)
rows=[]
n=0
for l in open("/tmp/claude-0/s/952222146101/scratchpad/refusal-facts/p16-refusal-facts/below3.txt"):
    m=re.match(r'  [0-9a-z]+  ([a-z]+/[a-z-]+)(:|, which the unit)(.*)',l)
    if not m or m[1]=='kernel/ops': continue
    f=re.findall(r'(n[0-9a-z]{8}) \(([^)]*\)?[^)]*)\)',m[3]); f=re.findall(r'\b(n[0-9a-z]{8}) \(',m[3]); n+=len(f)
    rows.append(f"  - `{m[1]}`: "+", ".join(f"`{x}`" for x in f))
d=open("/tmp/claude-0/s/952222146101/scratchpad/refusal-facts/p16-refusal-facts/description.md").read()
i=d.index("- **Lands past the rest,**"); j=d.index("🤖")
d=d[:i]+f"""- **Lands past {n} others,** each read. All stand on packages that these three only use, and this branch opens no code there. Three kinds:
  - eleven on refusals whose details never arrive (`nnht6tt7j`, `nc9mbjwqb`, `ndq3mkvfv`, `n1wwcd62w`, `n2hg4t53r`, `ne9r878gq`, `nppthsxwd`, `njvk2213z`, `nsara9n7a`, `nv3n4x2k5`, `nbkrbrtgg`): they wait for this field, and each package fills it at its own next job;
  - other flaws of one package's own acts (many are rows of `faults-now.md`), none about how a refusal is passed on or said;
  - changed requirements that those packages cite (copies, deleting, holds, telephone numbers, reading), which nothing here touches.

  By package:
"""+"\n".join(rows)+"\n\n"+d[j:]
d=d.replace("`ne9r878gq` (substrate/judgments), `npp","`ne9r878gq` (substrate/judgments), `npp").replace("(substrate/ties).\n","(substrate/ties). `n2hg4t53r` (substrate/interest-checks) was raised by another session for the same flaw.\n",1)
d=d.replace("- A second blind check","- The first run of the three failed on `ui/shell` `test/session.test.ts`, which ended after 27 minutes without naming a case, on a machine loaded by other work. Alone it passed 15 of 15, and then the whole command passed; the load is taken as the cause, not looked into further.\n- Main was merged in twice more, without conflicts; both times it had changed `edge/words`, and `pnpm check packages/edge/words` passed after each.\n- The needs, dry-run and one-item paths of `ui/shell` go through the tested reader and have no test of their own.\n- A second blind check")
d=d.replace("After the merge of main all three","After the first merge of main all three")
assert "FILL IN" not in d
open("/tmp/claude-0/s/952222146101/scratchpad/refusal-facts/p16-refusal-facts/description.md",'w').write(d); print(n)
