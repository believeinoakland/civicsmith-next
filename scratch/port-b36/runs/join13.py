# joins the descriptions of units 7, 2, 1 and the split into p19/b13-joint/pr.md, and their ids
import re,os
S='/tmp/claude-0/s/003111130468/scratchpad/p19/'
foot="🤖 Generated with [Claude Code]"
def part(f,title):
    t=open(S+f).read().split(foot)[0].rstrip(); t=t.split('\n',1)[1] if t.startswith('#') else t
    return f"\n# {title}\n"+re.sub(r'(?m)^## ','### ',t)+"\n"
out="""# Like cases and what a government is held to, the ground: whom a norm binds, which acts a duty covers, what an office's own documents say of an act, and how uses of a policy are counted

Units 9a, 7, 2 and 1 of [like cases](docs/engineering/slices/port/owed/like-cases.md) and [held to](docs/engineering/slices/port/owed/held-to.md) (items 1211 to 1214; Bob's item 954), and the split of `substrate/datasets` that unit 3 needs (item 1220). They lie low in the tiers and rest on each other, so they land together and the suites above run once. Each contract was read blind on paper before its code, and each unit's code by somebody other than its writer; the readers' own mends were read by the coordinator.
"""
out+=part('b13-binding/pr.md','Unit 7 (item 1212): the two records')
out+=part('b13-condition/pr.md','Unit 2 (item 1213): which acts a duty covers')
out+=part('b13-office-acts/pr.md',"Unit 1 (item 1214): what an office's documents say of an act")
out+=part('b13-subjects/pr.md','The screens of units 7 and 2, in ui/subjects')
out+=part('b13-use-counts/pr.md','Unit 9a (item 1211): the counting')
out+="""
# The split (item 1220): `substrate/dataset-forms`

Nineteen types of `substrate/datasets` moved word for word beneath it, and it passes them on: no user changes a line, no table or code moves. Its contract was 88,769 bytes and would have passed 102,000 with unit 3; shortening alone saved 1,615. *Tradeoff:* a third contract to look in, and a column that changes is changed in the forms and told in datasets. The drawing: `docs/engineering/slices/splits/dataset-forms.md`. The canon's entry `xwr9r5` stands. No notice is closed by it.
"""
out+="\n"+foot+"(https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG\n"
os.makedirs(S+'b13-joint',exist_ok=True); open(S+'b13-joint/pr.md','w').write(out)
ids=[]
for u in ('binding','condition','office-acts','subjects'):
    f=S+f'b13-{u}/ids.txt'
    if os.path.exists(f): ids+=re.findall(r'\bn[0-9a-z]{8}\b',open(f).read())
open(S+'b13-joint/ids.txt','w').write(','.join(dict.fromkeys(ids))); print(len(out),ids)
