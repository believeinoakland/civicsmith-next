import re,subprocess,sys
R='/home/user/six-determinations-contracts/docs/engineering/slices/splits/contracts/'
def git(p): return subprocess.run(['git','show','f4b3c8fb3:docs/engineering/slices/splits/contracts/'+p],cwd=R,capture_output=True,text=True).stdout
L=git('slice-determinations.ts'); U=git('slice-success-records.ts')
def rep(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:90]); return t.replace(a,b)
def l(a,b):
    global L; L=rep(L,a,b)
def u(a,b):
    global U; U=rep(U,a,b)
import textwrap
def flow(s,pre): # refill
    return '\n'.join(textwrap.wrap(' '.join(s.split()),width=120,initial_indent=pre,subsequent_indent=pre,break_long_words=False,break_on_hyphens=False))
def doc(s):
    s=' '.join(s.split())
    x=textwrap.wrap(s+' @@',width=120,initial_indent='/** ',subsequent_indent=' *  ',break_long_words=False,break_on_hyphens=False)
    x='\n'.join(x).replace('@@','*/')
    return x
def refdoc(name,old,new,which='L'):
    """edit words in the doc comment just before item `name`, paragraph by paragraph refilled"""
    global L,U
    t=L if which=='L' else U
    m=re.search(r'\n/\*\*((?:(?!\*/).)*?)\*/\n((?:// canon:[^\n]*\n)*)(export (?:declare )?(?:const|type) '+name+r'\b)',t,re.S)
    assert m,name
    body=re.sub(r'\n \*  ?','\n',m[1]); body=body.replace('\n *\n','\n\n').replace('\n *','\n')
    paras=[]
    for p in re.split(r'\n\s*\n',body.strip()):
        parts=re.split(r'\n(?=- )',p.strip())
        paras.append([' '.join(q.split()) for q in parts])
    flat='\n\n'.join('\n'.join(p) for p in paras)
    assert flat.count(old)==1,(name,flat.count(old),flat)
    flat=flat.replace(old,new)
    out=[]
    ps=flat.split('\n\n')
    for i,p in enumerate(ps):
        if i: out.append(' *')
        for j,q in enumerate(p.split('\n')):
            first='/** ' if i==0 and j==0 else ' *  '
            last=i==len(ps)-1 and j==len(p.split('\n'))-1
            w=textwrap.wrap(q+(' @@' if last else ''),width=120,initial_indent=first,subsequent_indent=' *  '+('  ' if q.startswith('- ') else ''),break_long_words=False,break_on_hyphens=False)
            out+=w
    s='\n'.join(out).replace('@@','*/')
    t=t[:m.start()+1]+s+'\n'+m[2]+m[3]+t[m.end():]
    if which=='L': L=t
    else: U=t
def head(start,old,new):
    """edit a head paragraph starting with `start`"""
    global L
    m=re.search(r'(?m)^// '+re.escape(start)+r'.*\n(?:// (?!\|).*\n)*',L); assert m,start
    p=' '.join(x[3:] for x in m[0].strip().split('\n')); assert p.count(old)==1,(start,p)
    L=L[:m.start()]+flow(p.replace(old,new),'// ')+'\n'+L[m.end():]
# ---- V5, V10, V3, V4: heads
head('Rule: who sees a record.','who may act in it.','who may act in it. A cure is a record of the breach\'s project, and only who sees both its determinations sees it: to any other it is as none, on either\'s page too.')
head('Rule: what is withheld.','Where one thing is named it reads `null`; one of a list, and a row or a norm that names it, is left out whole.','Where one thing is named it reads `null`, a calculation by its id too; one of a list, a row that names it, and a norm of a determination are left out whole.')
# ---- V8, V9
head('Rule: a finding pinned.','Whoever else rests on a finding keeps the same (`FindingPin`).','Whoever else rests on a finding keeps the same (`FindingPin`). What falls by one row falls, though another says that it stands.')
l("""// | accepted | not in force,""","""// | accepted | that can't be told, or not since when | falls, `acceptance_unread`, while that is so |
// | accepted | not in force,""")
# ---- V1
head('Rule: how a determination stands.','It is worked out at each read from what it rests on, asks no caller and waits for nothing, and is stored nowhere.','It is worked out at each read, asks no caller and waits for nothing. A norm falls once `determine` would refuse it with the outcome found, and until a member looks, though it was put back: one that reads as it did counts as fallen where, since the last look, what such a refusal turns on (its force, whom it binds, the date of an event) was changed more than once, by the feeds of the norms, of whom they bind and of the record\'s cascades.')
l("a finding pinned fell, or `determine` would now refuse one of its norms with the outcome found (`norm_moved`); with every cause | `reevaluate`, once nothing leaves it so; and by itself, where a check is read again or the norm reads as it did |","a finding pinned fell, or a norm did (`norm_moved`); with every cause | `reevaluate`, once nothing leaves it so; and by itself, where a check or an acceptance can be read again |")
# ---- V7
head('Rule: where a breach is read.','to a new one that finds the breach too; under one that does not, they stay with the earlier one, where they can still be acted on.','to a new one that finds the breach too; under one that does not, they stay with the earlier one, where they can still be acted on, and go on to a third that finds it again.')
# ---- A3
head('Rule: one spelling.',"an office is the one the record reads in a corrected one's place.","an office is the one the record reads in a corrected one's place, at once, which `substrate/organisations` is to answer (`officeReadAs`) before this is built.")
# ---- items, V1
refdoc('DETERMINATIONS_PACKAGE','what the consumer noted,','what the consumer noted, but that a norm fell,')
refdoc('reevaluate','Each finding is pinned anew,','Each finding and norm is pinned anew,')
refdoc('reevaluate','So is a norm that leaves it undetermined: a member then supersedes it.','So is a norm that `determine` would refuse now, when a member supersedes it; one put back is not.')
refdoc('Unsettled',"the team's acceptance of it ended or began anew;","the team's acceptance of it ended or began anew, or can't be read;")
refdoc('Unsettled','not to bind the office or not to be told to.','not to bind the office or not to be told to; or was changed and changed back since.')
l('  | "acceptance_ended"\n  | "edition_w','  | "acceptance_ended"\n  | "acceptance_unread"\n  | "edition_w')
refdoc('FindingRefused','the refusal names it.',"the refusal names it. An acceptance that can't be read is `not_accepted`.")
# ---- V6
refdoc('DeterminationSeen',"What was recorded of its harm or its cures moves it never; what the call may not see does, and nothing says so.","What was recorded of its harm or its cures moves it never; a flag on it or on that harm does, and so does what the call may not see, of which nothing is said.")
refdoc('Stirred','or the record flagged something it cites.','or the record flagged something it, or its harm, cites.')
l('"piece_moved" | "figure_moved" | "finding_reopened">','"piece_moved" | "figure_moved" | "finding_reopened" | "flagged">')
refdoc('ConsequenceShown','whether what it comes from moved since;','what moved or was flagged under it since;')
# ---- V4
refdoc('Did',"both `null` where the call may not see them or they can't be read.","both `null` where they can't be read now. A row whose calculation the call may not see is left out whole.")
refdoc('FigureRead',"where from, its value and its grade, both `null` where the call may not see what it comes from, or that can no longer be read.","where from, its value and its grade, all `null` where the call may not see what it comes from, and the last two where that can no longer be read.")
l("readonly from: { readonly calculation: CalculationId } | { readonly fact: MoneyFactId };","readonly from: { readonly calculation: CalculationId } | { readonly fact: MoneyFactId } | null;")
# ---- V3
refdoc('ConsequenceShown','and whether something of it is withheld.','and whether something of it is withheld. The norm and its portion are `null` where the call may not see the norm.')
a=L.index('export type ConsequenceShown'); L=L[:a]+L[a:].replace("readonly norm: NormId;","readonly norm: NormId | null;",1)
# ---- V5, V10
m=re.search(r'/\*\* A cure as it is read:(?:.|\n)*?\*/\n',L)
L=L[:m.start()]+doc("A cure as it is read: the breach, by its determination and norm; the determination that a later act complied; who linked them, when, and why or `null`; when it was ended, with why, or `null`; whether it stands; and whether the norm, with its portion, is withheld, both then `null`. It stands while it was not ended, the curing determination, or the newest that took its place, is live and finds that its act complied with the norm, and the dates of the two acts don't say that it came before the breach.")+'\n'+L[m.end():]
l("readonly breach: DeterminationId | null;\n","readonly breach: DeterminationId;\n"); l("readonly by: DeterminationId | null;\n  readonly linkedBy","readonly by: DeterminationId;\n  readonly linkedBy")
refdoc('CureStands','for that norm.','for that norm that the call may see.')
refdoc('linkCure','and links the two.',"and links the two, in the breach's project; the other's they need not have joined.")
refdoc('cureOf',"It is seen by who sees the breach or the curing determination. ","")
refdoc('breachEnded','Takes the handle and a determination, and returns,',"Takes the handle, the call's context and a determination, and returns,")
refdoc('breachEnded','Internal: it applies no sight.',"Internal: it applies the call's sight to cures alone, so that one hidden from the caller shows nothing restored to them.")
l("""export declare const breachEnded: (
  determinations: Determinations,
""","""export declare const breachEnded: (
  determinations: Determinations,
  ctx: CallContext,
""")
# ---- V2
i=L.index('/** Whether a determination can carry a claim that the office broke a norm:')
L=L[:i].rstrip('\n')+'\n'+doc("Takes the handle and the id of a part of a harm or of a cure, and returns whether a case may state it as an outcome now, the determinations it is of and, for a part, the act of its latest statement; or `null` for none such. A part `stands` while nobody replaced it, its latest statement says that it is addressed, and its determination is live; a cure, while it stands and the determination of its breach is live. `stands` is `null` where one of those determinations rests on a held finding, as above, and nothing is asked of it. It answers at once. Internal: it applies no sight.")+"""
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export declare const outcomeStands: (
  determinations: Determinations,
  outcome: ConsequenceId | DeterminationActId,
) => {
  readonly of: readonly DeterminationId[];
  readonly statement: DeterminationActId | null;
  readonly stands: boolean | null;
} | null;

"""+L[i:]

def dropkey(name,k):
    global L
    m=re.search(r'((?:^// canon:[^\n]*\n)+)export (?:declare )?(?:const|type) '+name+r'\b',L,re.M); x=re.sub(r'// canon:'+k+r'[^\n]*\n','',m[1]); assert x!=m[1]
    L=L[:m.start(1)]+x+L[m.end(1):]
dropkey('expungeFromDeterminations','21ce86'); dropkey('breachEnded','kx7enk'); dropkey('judgeFinding','pqeqn9'); dropkey('BreachRestored','v2vz12'); dropkey('FindingPin','e2accy'); dropkey('judgeFinding','baeeyv'); dropkey('determinationsOnFindings','m6s7s4')
# ---- shorter, in what this unit wrote
head('Rule: acts that meet.','An act reads and judges, waiting for what must be waited for, and in the transaction that writes reads again, without waiting, all it rests on, and refuses by what it then finds. So of two acts on one thing the second is refused by what the first left, and none writes back words expunged meanwhile.','An act judges, waiting for what must be waited for, and in the transaction that writes reads all it rests on again and refuses by what it then finds. So of two acts on one thing the second is refused by what the first left, and none writes back words expunged meanwhile.')
head('Rule: the day of the act.','An act with no date asks the norm nothing, and both are undetermined for that reason. No other day ever stands in for it.','An act with no date asks the norm nothing: both are undetermined for that reason, and no other day stands in for it.')
refdoc('breachEnded','That one never says whether it means that the norm is kept now or that there was no breach: the member who ends the escalation says it, and for "no breach" asks nothing of what this returns.','Whether that one means that the norm is kept now or that there was no breach, the member who ends the escalation says; for "no breach" nothing here is asked.')
refdoc('judgeFinding','Whoever rests on a finding asks this and judges none of it again: `slice/filings` for a text. It is a promise, so whoever writes asks `findingStands` of the pin once more in the transaction.','For `slice/filings`, which judges none of it again. It is a promise, so whoever writes asks `findingStands` of the pin once more in the transaction.')
refdoc('determinationsOnFindings','of which nothing is asked, since that case may ask this in turn. For what a case states. It answers at once.','of which nothing is asked, since that case may ask this in turn. It answers at once.')
refdoc('consequenceOf',"returns the part as `consequencesOf` answers it, a replaced one too, or refuses. It answers at once.","returns the part, a replaced one too, or refuses. It answers at once.")
refdoc('determinationWhole',"answers it whole, as `readDetermination` does: a promise, since what is said of another team's work is one.","answers it as `readDetermination` does. It is a promise.")
refdoc('supersede',' A new one that finds the norm complied with doesn\'t say whether it is kept now or never was broken: whoever ends an escalation says that.','')
refdoc('supersede','The harm of a breach, what was said of it and its cures go on to the new one where it finds the breach too, and stay with the earlier where it does not (rule: where a breach is read).','The harm and the cures of a breach go on to the new one where it finds the breach too (rule: where a breach is read).')
refdoc('RowsMissing','The page says what was required and what was done of every norm judged, and a case that stated the determination without could not be prepared','A case that stated the determination without could not be prepared')
refdoc('DeterminationHeld',' Nothing in it has to be waited for.','')
refdoc('PersonNotNamed',' Nobody is recorded as harmed whom no document names.','')
refdoc('DeterminationsConsumer','As it runs it also goes through the determinations that stand, a batch at a time, so what a lost signal hid is found.','It also goes through the determinations that stand, a batch at a time, for what a lost signal hid.')
refdoc('FindingPin',' Whoever rests on a finding keeps it, and learns by it what became of that finding since.','')
refdoc('DeterminationsConsumer','It takes a bounded batch a firing, writes what it found before it moves its positions, wants no wake with nothing to read, and asks no AI and no outside host. A read never waits for it, but for a newer copy. What has waited longest goes first.','It takes a bounded batch a firing, the longest waiting first, writes what it found before it moves its positions, wants no wake with nothing to read, and asks no AI and no outside host. A read never waits for it, but for a newer copy.')
# ---- V12
keys={'Did':['rq3rct'],'Row':['rq3rct'],'QuestionNotOpen':['yh2xs7'],'Measure':['34yx72'],'UnitDiffers':['34yx72'],'ConsequenceShown':['34yx72'],'FigureRead':['5f7ksw'],'Extent':['5f7ksw','zxxqde'],'consequencesOf':['zxxqde','esbb23'],'BreachStands':['7tkt9r']}
title=dict(re.findall(r'// canon:(\w{6}) — (.*)',L))
for n,ks in keys.items():
    m=re.search(r'(?m)^export (?:declare )?(?:const|type) '+n+r'\b',L)
    L=L[:m.start()]+''.join(f'// canon:{k} — {title[k]}\n' for k in ks)+L[m.start():]
# ---- upper
def ud(n,a,b): refdoc(n,a,b,'U')
ud('OutcomeCarried',"since the day of the act behind it may not be known.","since the day of the act behind it may not be known. One that carries a cure the call may not see is not told.")
ud('NothingToCarry',"the harm's latest statement says that it is not addressed;","nobody has said of the harm that it is addressed, one that measures zero included, or the latest statement says that it is not;")
ud('NothingToCarry',"or does not find the breach any more.","or does not find the breach any more. So a harm or a cure is carried only while the team's judgment finds the breach: a case states no breach by a judgment that was replaced (`outcome_unsupported` of `slice/case-judging`). Once a new one finds the norm complied with, one that waits holds no more, and the better state is told by that judgment, or by a success record.")
ud('determinationsForCases',"until its case is known here to be published.","until its case is known here to be published: `determinationsOnFindings` and `outcomeStands` tell both, by themselves and without asking how a prepared case stands, and nothing else that may ask it is asked here.")
U=re.sub(r'(?s)(// Whether one that waits holds .*?)// kept nowhere\. A harm','\\1// kept nowhere. A harm',U)
open(R+'slice-determinations.ts','w').write(L); open(R+'slice-success-records.ts','w').write(U)
