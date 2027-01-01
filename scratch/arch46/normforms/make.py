import json
D='/tmp/claude-0/s/273463517443/scratchpad/normforms/'
def body(f):
    found=[]
    def w(o):
        if isinstance(o,dict):
            if o.get('key') in('q74d9r','xcrk91') and 'body' in o: found.append(o['body'])
            [w(v) for v in o.values()]
        elif isinstance(o,list): [w(v) for v in o]
    w(json.load(open(D+f))); return found[0]
q=body('q.json'); x=body('x.json')
def rep(s,a,b):
    assert s.count(a)==1,(a,s.count(a)); return s.replace(a,b)
q2=rep(q,'2 `time`;','2 `time`, `norm-forms`;')
x2=rep(x,"The four thin packages register their kinds with it and write through it.","The four thin packages register their kinds with it and write through it. What a norm says stands beneath it in `substrate/norm-forms`, whose items it passes on.")
links="01g685 0vn2hx 2eqym1 4jshcw wwe1ne 7vq4xv aw6adz wxcd3j g518jn re06jy qtcrnm efsctg kmy17w gqk82v hn20wy mbtpr6 p5ng83 sar9ja tzbdcr q8750j rf0twj yqgj9c vnn0g9 wa4gnv yvha88 xhmky6 z0gcss z17m3g".split()
src=dict(document="docs/harvest/rulings/1418.md",locator="§6 item 1418")
n="A form that goes to it cites this; substrate/norms goes on implementing it too."
nt="The form of a target goes to it and cites this; the packages that implement it go on doing so."
ops=[dict(op="add",ref="f",kind="package",parent="prhh8k",standing="settled",title="`substrate/norm-forms`: what a norm says",
 why="Together with `substrate/norms` it passes the size that a contract is held to.",
 body="A norm's kind, issuer, held state, instrument, copy, period and basis, its portions and the force of each, its relations, overrides and known-through records, the target it carries, and the answer to whether it was in force, with its reason, in the one form in which every read tells them. It holds types alone. It keeps nothing, and never says that a norm is held or seen, or whether it was in force on a date: that is `substrate/norms`'s, which stands above it and passes its items on.",
 note="The new package beneath substrate/norms, whose contract would pass the size it is held to."),
 dict(op="source",key="@f",**src)]
ops+=[dict(op="link",src="@f",rel="implements",dst=k,note=nt if k=="re06jy" else n) for k in links]
ops+=[dict(op="edit",key="xcrk91",body=x2,note="Says that what a norm says stands in the package beneath, whose items it passes on."),dict(op="source",key="xcrk91",**src),
 dict(op="edit",key="q74d9r",body=q2,note="substrate/norm-forms stands at level 2: it rests on entities (level 0) and event-forms (level 1), and norms (level 4) rests on it."),dict(op="source",key="q74d9r",**src)]
fold=dict(reason="Harvest map §6 item 1418 (1 January 2027, a session, under Bob's delegation of technical questions, items 208, 243 and 528; none of it his words): substrate/norms is cut in two, since its contract would pass the size it is held to: the entry of the new package substrate/norm-forms beneath it, and the levels.",
 source="docs/harvest/HARVEST-MAP.md §6 item 1418",ops=ops,owes={k:[] for k in ["@f","xcrk91","q74d9r"]+links})
json.dump(fold,open(D+'fold.json','w'),ensure_ascii=False,indent=1)
json.dump({k:v for k,v in fold.items() if k!='owes'},open(D+'no-owes.json','w'),ensure_ascii=False,indent=1)
print(len(ops),len(links),len(fold['owes']))
