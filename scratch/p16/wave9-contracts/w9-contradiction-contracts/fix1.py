import re,textwrap
D='/home/user/w9-contradiction-contracts/docs/engineering/slices/splits/contracts/'
def rd(f): return open(D+f).read()
def doc(paras):
    out=[]
    for i,p in enumerate(paras):
        if p is None: out.append(' *'); continue
        b=p.startswith('- '); first=' *  ' if out else '/** '
        out+=textwrap.wrap(' '.join(p.split()),120,initial_indent=first,subsequent_indent=' *    ' if b else ' *  ',break_long_words=False,break_on_hyphens=False)
    if len(out[-1])>117:
        a,b=out[-1].rsplit(' ',1); out[-1]=a; out.append(' *  '+b)
    return '\n'.join(out)+' */'
def paras(d):
    b=d[4:-3]; L=[re.sub(r'^ \*  ?','',l) if i else l for i,l in enumerate(b.split('\n'))]
    r=[];cur=None
    for l in L:
        if l.strip() in('','*'): r.append(None);cur=None;continue
        if l.lstrip().startswith('- ') or cur is None: r.append(l.strip());cur=True
        else: r[-1]+=' '+l.strip()
    return r
def comment_at(t,name):
    m=re.search(r'^export (?:declare )?(?:const|type) '+name+r'\b',t,re.M); s=t.rfind('/** ',0,m.start()); e=t.index(' */',s)+3
    return s,e
def edit(t,name,*pairs):
    s,e=comment_at(t,name); ps=paras(t[s:e])
    for f,g in pairs:
        n=0
        for i,p in enumerate(ps):
            if p and f in p: n+=p.count(f); ps[i]=p.replace(f,g)
        assert n==1,(name,f,n)
    return t[:s]+doc(ps)+t[e:]
def put(t,name,ps): s,e=comment_at(t,name); return t[:s]+doc(ps)+t[e:]
def once(t,f,g): assert t.count(f)==1,(f,t.count(f)); return t.replace(f,g)

t=rd('slice-contradiction.ts')
s=t.index('// Each row is written here'); e=t.index('/** What a candidate asks of the team.'); t=t[:s]+t[e:]
t=put(t,'CandidateState',[
"Where a candidate stands, worked out at each reading from what was done on it: what each state is; in brackets, the mark it then puts on its sides (`SideMark`); and what brings and ends it. An act marked * is kept for `slice/contradiction-acts` (`keepAct`, `takenUpAs`), and told in the same commit (`contradictionsChangedAfter`).",
"- `open` (`in_tension` for a duty, `plurality`, `lead`): no act decides it. Raised *; `reopened` *; or its question set aside or divided, with no older act standing. Until any act below.",
"- `explained` (`explained`): a member said how the two differ (`said_to_differ` *), and nothing shows some respect, or what showed it was withdrawn, expunged or reopened. The mark is softer, and a duty stays. Until that is shown. One said where the two stood ends too as another act * decides, or it is reopened * or taken up *. One that its question concluded, which may be a lead's, ends otherwise only as that question is reopened, set aside or divided.",
"- `taken_up` (as `open`, and nothing for a lead): its question is at work. `taken_up` *, or that question reopened. Until that is concluded, set aside or divided.",
"- `resolved` (`qualified`; `stale`, on the wrong side alone; `held_irreconcilable`; or nothing): with its kind. `said_to_differ` *, every respect shown or of two projects' conclusions; `one_said_wrong` *; or `resolved_by_question` *. Until `reopened` *, or its question is.",
"- `dismissed` (nothing): a lead alone, which a member set down. `dismissed` *. Until `reopened` *.",
None,
"`said_to_conflict` * and `no_difference_found` * make a duty, until `reopened` *. A deciding act undoes the one before it, and `reopened` the latest that stands, bringing back none undone before; what a question concluded, only that question undoes.",
None,
"What decides, in this order: the question, while it is open or concluded; the latest act. A question set aside or divided decides nothing, so a duty waits again. One the call may not see is passed over: to that call the candidate stands as if nobody had taken it up.",
None,
"That a side is no longer held as it was compared changes none of this, and nothing else that happens to a side does, but that a candidate a side of which was expunged or purged is removed: a duty leaves only by a member's act that resolves it. Where the team has moved on from a side, that act is one step (`sayOneIsWrong` of `slice/contradiction-acts`). `CandidateShown` says which sides are held.",
])
t=edit(t,'CandidateShown',(", as the table before `Weight` says, so that a screen says so first. It is so only of one that a run over a hidden project judged, answered only to those who see that project.",", so that a screen says so first."))
s,e=comment_at(t,'CandidateShown'); ps=paras(t[s:e])+[None,"One that a run over a hidden project judged is answered only to those who see that project, until one of these opens it: any act of a member that `candidateHistory` keeps, an expunging of its words, a recommendation set aside and its being taken up among them; or `askToResolve`. Reading it opens nothing, nor does a member's judgment or word that finds it there and writes nothing, a respect recommended, or asking for one. A recommendation of such a run's is opened by a member's taking a respect from it, and by nothing else."]
t=t[:s]+doc(ps)+t[e:]
t=edit(t,'CandidatesHold',("What the table before `Weight` doesn't have is a defect and throws.","What `CandidateState` has no way for is a defect and throws."))
t=edit(t,'keepAct',("by the table before `Weight`, and never given","by `CandidateState`, and never given"))
t=edit(t,'CONTRADICTION_PACKAGE',("and what projects asked and answered, all only added to.","and what projects asked and answered, all only added to; and which questions are still to be handed back."))
t=edit(t,'CONTRADICTION_READINGS',("What is kept of a candidate goes with a copy of either kind,","What is kept of a candidate, and which questions are still to be handed back, go with a copy of either kind,"))
t=edit(t,'startContradiction',("The question that a candidate so removed was taken up as is handed back (`questionsToHandBack`).","The question it was taken up as is to be handed back from the turn that hears of it, whether or not the removal waits (`questionsToHandBack`)."))
s=t.index('/** Takes the hold and a side, and returns the questions that state it'); e=t.index('/** The words quoted are not in that side'); t=t[:s]+t[e:]
t=put(t,'questionsToHandBack',["Takes the hold and a limit, and returns the questions to be handed back by `handBack` of `slice/citing`, since a side of the candidate each was taken up as was expunged or purged, so that nobody is answered it again: listed though the candidate's removal waits for a litigation hold, and until noted, so that a turn which was stopped loses none. Until then nobody can conclude it. Internal: it applies no sight."])
t=put(t,'noteHandedBack',["Takes the hold, the open transaction in which a question was handed back, or was found to be held no longer, and the question, and notes it."])
open(D+'slice-contradiction.ts','w').write(t)

u=rd('slice-contradiction-acts.ts')
u=once(u,"ArgumentsMalformed | NotASession | CapabilityMissing | RecommendationUnknown,\n","ArgumentsMalformed | NotASession | CapabilityMissing | RecommendationUnknown | TextMalformed,\n")
u=edit(u,'startContradictionActs',("It hands back each question whose candidate was removed (`questionsToHandBack` of `slice/contradiction`), noting it in the same transaction, and drops what was explored for it.","It hands back each question that `questionsToHandBack` of `slice/contradiction` lists, and drops what was explored for it, noting it in the same transaction; one that `handBack` doesn't know, since it was purged, is noted all the same."))
u=edit(u,'CONTRADICTION_ACTS_PACKAGE',("and which questions explored a respect.","and which questions explored a respect, for which question. What names a question goes with a purge of that question, whichever of the two it is."))
u=edit(u,'NotAContradiction',("or not both sides, or that candidate was removed; all answer alike. The question of one removed is concluded as any other, by `concludeQuestion` of `slice/citing`, once it is handed back.","or not both sides, or what a side is of was expunged or purged; all answer alike. The question of the last is handed back soon after, whether or not a litigation hold keeps what is left of the candidate, and then concluded as any other, by `concludeQuestion` of `slice/citing`."))
open(D+'slice-contradiction-acts.ts','w').write(u)
