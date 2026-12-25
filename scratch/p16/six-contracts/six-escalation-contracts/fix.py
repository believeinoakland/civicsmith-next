import re,textwrap
F='/home/user/six-escalation-contracts/docs/engineering/slices/splits/contracts/slice-escalation.ts'
o=open(F).read()
# comments are matched with their line breaks loosened
def sub(a,b):
    global o
    parts=[re.escape(w) for w in a.split()]
    r=re.compile(r'(?:\s+(?:\*|//)?\s*)'.join(parts))
    m=r.findall(o); assert len(m)==1,(len(m),a[:70]); o=r.sub(lambda _:b,o)
# V3
sub("The answer then says that something is withheld (`withheld`), and not what or how many.",
 "The answer then says that something is withheld (`withheld`), and not what or how many. Of an action attached to nothing here, which only rests on a determination of the line, and of a cure, nothing is told: one that the call may not see is as none, and `withheld` says nothing of it.")
sub("each action resting on a determination of the line, when the first thing was sent under it and which of its dates passed;",
 "each action resting on a determination of the line that the call may see, when the first thing was sent under it and which of its dates passed;")
sub("each by the determination of the curing act. It weighs nothing,",
 "each by the determination of the curing act. That an action or a cure is out of the call's sight is told by nothing (rule: what is withheld). It weighs nothing,")
sub("the actions that seek evidence and rest on a determination of the line, which are never attached and meet no condition; whether anything is withheld; and how it read.",
 "the actions that seek evidence and rest on a determination of the line, which are never attached and meet no condition, one that the call may not see being left out with nothing to tell of it; whether anything is withheld; and how it read.")
# A1
sub("A decline of a stage is kept with what met the edge then. It stands while one of those facts still meets it: the proposal stays on the page with its age, and asks nobody any more. Once none does, as when an entry is taken back or a new round begins, the edge met anew is proposed anew.",
 "A decline of a stage answers the facts that met the edge then, as far as whoever declined could see, and no other. It stands while one of them still meets the edge, and until the stage is left. The proposal stays on the page with its age whatever was declined; it asks nobody any more once every fact that meets the edge is answered by a decline, and asks anew at the next that is not, such as a further reply.")
sub("open; and each decline that stands (rule: a proposal declined). */",
 "open; and each decline that stands, with those of the facts it answers that still meet the edge (`of`; rule: a proposal declined). */")
sub("readonly declined: readonly Declined[];\n};","readonly declined: readonly (Declined & { readonly of: readonly MetBy[] })[];\n};")
sub("one To-do for each open escalation with a stage proposed that no standing decline answers. With its code it gives the escalation, each such stage, what met it and since which day.",
 "one To-do for each open escalation with a stage proposed on a fact that no decline answers (rule: a proposal declined). With its code it gives the escalation, each such stage, each such fact and since which day.")
sub("or by itself once nothing meets the edge or the escalation isn't open. */","or by itself once no such fact meets the edge or the escalation isn't open. */")
# V7, V1
sub("and what is dated less exactly goes by the last day it may fall on. An office is the one the record reads in a corrected one's place.",
 "what is dated less exactly goes by the last day it may fall on, and nothing that happened by a day later than the one it was recorded on. An office is the one the record reads in a corrected one's place; in a published record alone it is the one so read when the escalation was opened.")
sub("those that still meets it, never before the day the stage was entered, `null` where that can't be told, and how many days ago,",
 "those that still meets it (rule: days and offices), never before the day the stage was entered nor after today, `null` where that can't be told, and how many days ago,")
sub("with the name the record has for the office: no word that a member wrote is in it,",
 "with the label that `substrate/entities` holds for the office, the one read when the escalation was opened: a label is never changed, so that no correction made since alters a sentence. No word that a member wrote is in it,")
sub("and where an attached action could go out and no longer can, or the reverse (`actionsChangedAfter` of `slice/action`). Nothing else moves it, since what moves voids a held check for good. */",
 "and where the attaching of an action came to be public or is so no longer (`actionsChangedAfter` of `slice/action`). Nothing else changes what `read` gives, and nothing else moves it, since what moves voids a held check for good. */")
# V8
sub("each marked with its project; the secret behind `EscalationSeen`, and what a litigation hold's check answered of an expunging, never do.",
 "each marked with its project, an expunging with what a litigation hold's check answered of it, so that a copy put back still tells of one that went on under a hold; the secret behind `EscalationSeen` never does.")
# V9
sub("An escalation's bundle type, with those states and the moves of that rule.","An escalation's bundle type, with the four states of `EscalationState` and the moves between them (rule: how an escalation stands).")
sub("/** One of those changed since the member read it. Nothing is written: they read it again. */",
 "/** Something that `EscalationSeen` stands for changed since the member read the escalation: its stage, its state, the evaluation in force or, for `evaluateResponse`, the replies that wait; or, for an act that ends it, what its ending asks. Nothing is written: they read it again. */")
# V5
sub("or `undetermined`, where neither says, the line can't be placed on that day, or no profile gave the office. A line is one of oversight to the office that acted, and not to its body, and reads `null` where the call may not see it. */",
 "or `undetermined`, where neither says, the line can't be placed on that day, or no profile gave the office. A line is one of oversight to the office that acted, and not to its body. Where the call may not see it, it reads `null`, and the answer says that something is withheld; `undetermined` with `null` and nothing withheld is that no line says. */")
sub("and the offices the record says oversee the one that acted, each with its line. It chooses none. */",
 "the offices the record says oversee the one that acted, each with its line, but for a line that the call may not see; and whether anything is withheld. It chooses none. */")
sub("readonly overseers: readonly { readonly office: EntityId; readonly line: LineId }[];",
 "readonly overseers: readonly { readonly office: EntityId; readonly line: LineId }[];\n    readonly withheld: boolean;")
# V6
sub("or one is not a norm that the last determination of the line finds broken. */","or one is not a norm that the escalation pursues (rule: the norms pursued). */")
# V2, V4
sub("over the parts read under any determination of the line, as the call sees them, with nothing recorded reading as that.",
 "over the parts read under the determination the escalation was opened on or any that took its place since, as the call sees them, with nothing recorded reading as that. Harm of a breach that only an earlier one found isn't asked for: it isn't pursued here.")
sub("Of one ended as restored it is what showed it then, `determination` being `null` where the call may not see that one. */",
 "Of one ended as restored, it is what showed it then, whatever became of that since; a cure by a determination that the call may not see, or that is held no more, reads as none here too, and nothing says which. */")
sub("readonly determination: DeterminationId | null;\n    } | null;","readonly determination: DeterminationId;\n    } | null;")
sub("(`breachEnded` of `slice/determinations`, on the member's own context),","(`breachEnded` of `slice/determinations`, given the determination it was opened on and the member's own context),")
W=dict(width=120,break_long_words=False,break_on_hyphens=False)
def doc(m):
    t=m.group(0)
    if all(len(l)<=120 for l in t.split('\n')): return t
    paras=[[]]
    for l in t[3:-2].split('\n'):
        l=re.sub(r'^ \*','',l).strip()
        if not l: paras.append([])
        else: paras[-1].append(l)
    paras=[' '.join(p) for p in paras if p]; r=[]
    for k,p in enumerate(paras):
        if k==len(paras)-1: p+=' */'
        if k: r.append(' *')
        r+=textwrap.wrap(p,initial_indent='/** ' if k==0 else ' *  ',subsequent_indent=' *  ',**W)
    return '\n'.join(r)
o=re.sub(r'^/\*\*.*?\*/',doc,o,flags=re.M|re.S)
h,s,rest=o.partition('\nimport type'); ps=[]
for p in h.split('\n//\n'):
    L=p.strip('\n').split('\n')
    if any(l.startswith('// |') for l in L) or all(len(l)<=120 for l in L): ps.append('\n'.join(L)); continue
    ps.append('\n'.join(textwrap.wrap(' '.join(re.sub('^// ?','',l) for l in L),initial_indent='// ',subsequent_indent='// ',**W)))
o='\n//\n'.join(ps)+'\n'+s+rest
open(F,'w').write(o)
