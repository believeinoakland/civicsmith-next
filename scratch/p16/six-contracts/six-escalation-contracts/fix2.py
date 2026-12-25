import re
src=open('/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-escalation-contracts/fix.py').read()
a=src.index('# V3\n'); b=src.index('W=dict')
new='''
sub("and nothing that happened by a day later than the one it was recorded on.","and nothing that happened counts as later than the day it was recorded.")
sub("with the label that `substrate/entities` holds for the office, the one read when the escalation was opened: a label is never changed, so that no correction made since alters a sentence.",
 "with the office's label in `substrate/entities`, of the office so read when the escalation was opened (rule: days and offices): no act changes a label, and a correction made since alters no sentence.")
sub("each marked with its project, an expunging with what a litigation hold's check answered of it, so that a copy put back still tells of one that went on under a hold; the secret behind `EscalationSeen` never does.",
 "each marked with its project, an expunging with what a litigation hold's check answered, by which a copy put back still tells of it; the secret behind `EscalationSeen` never does.")
'''
exec(src[:a]+new+src[b:])
p='/home/user/six-escalation-contracts/docs/engineering/slices/port/owed/six-escalation-contracts.md'
t=open(p).read()
def r(x,y):
    global t
    assert t.count(x)==1,(t.count(x),x[:60]); t=t.replace(x,y)
r("40 stand word for word; 25 are changed in their words or citations alone, and 12 in their code too","39 stand word for word; 24 are changed in their words or citations alone, and 14 in their code too")
r("F4 is in \"what is withheld\"; F6 in","F4 is in \"what is withheld\", with what is told of an action attached to nothing, and of a cure: nothing; F6 in")
r("It tells nothing beyond what could change what `read` gives, since what moves voids a held check for good.",
 "It tells nothing beyond what could change what `read` gives, since what moves voids a held check for good. The office stands in a sentence by its label as the record read it when the escalation was opened, since no feed tells of an office corrected later; no act changes a label.")
r("  - C8: the item asks","  - T3, **otherwise than the design,** which let a decline stand while any one of its facts still met the edge: whoever declined to go back on a mere acknowledgment would then have silenced the office's real denial for good, which is the fault of `n8hfsx3v3` once more. So a decline answers the facts it was made on and no other: `EdgeShown.declined` gives them (`of`), and the item asks of each fact that none answers.\n  - F3, **otherwise than the design,** which let an attachment name only a norm that the last determination found broken: `8fq4m4` asks for \"a norm the escalation pursues\", and that is one rule here (`NormNotPursued`).\n  - F6: `since` is never after today: what happened counts by the last day it may fall on, and never as later than the day it was recorded.\n  - C8: the item asks")
r("`OfficeStanding.by`; `EscalationAct.withheld`.","`OfficeStanding.by`, with `withheld` in what `beforeAttaching` answers; `EscalationAct.withheld`.")
r("so nothing tells of one; a norm kept","so nothing tells of one, on the page of an escalation ended by it too; a norm kept")
r("None of the tables is a source's,","What a hold's check answered of an expunging leaves with a copy, since the feed must still give it once the copy is put back. None of the tables is a source's,")
r("evaluations, with the replies each judged; declines of a stage, with what met it;","evaluations, with the replies each judged; declines of a stage, with each fact that met it as the member saw it;")
r("Not exported: the salt of `seen`, what a hold's check answered.","The office as read when an escalation was opened stands in its row, for the published record. An expunging keeps what the hold's check answered. Not exported: the salt of `seen` alone.")
r("The consequences on the page are `consequencesOf` of each determination of the line that reads harm, joined:","The consequences on the page are `consequencesOf` of each determination from the one the escalation was opened on to the last, joined, so that they agree with `breachEnded`, which is given the one it was opened on:")
r("- A decline of a stage stands while one of the facts it was made on still meets the edge, as the design has it. *Tradeoff:* a further reply that comes meanwhile is shown on the page as waiting, and raises no new To-do.",
 "- A decline of a stage answers the facts it was made on alone. *Tradeoff:* whoever declined is asked again at each further reply or sending, a mere acknowledgment too.")
r("- What is dated less exactly counts by the last day it may fall on.","- What is dated less exactly counts by the last day it may fall on, or by the day it was recorded where that is earlier.")
r("- In a published record each act names the office, and no norm.","- A published record names the office as the record read it when the escalation was opened, though an administrator corrected it since. *Tradeoff:* the record of actions can give the office by an earlier label than the rest of the case. Otherwise a held check would stay good over a changed record, or `substrate/organisations` would have to tell each correction.\n- A norm that the last determination finds complied with may still be named in an attachment at the last stage. *Tradeoff:* an office may be asked to act on a rule kept again, by a member who says why.\n- Of an escalation ended by a cure that the call may not see, the page shows nothing as restoring that norm, as it does where the curing determination is held no more. *Tradeoff:* that reader learns from the ending's own reason alone what restored it.\n- In a published record each act names the office, and no norm.")
r("one ended after the escalation ended, one in a project the member can't see;","one ended after the escalation ended, one in a project the member can't see, before and after the end; harm that only a determination before the opening found;")
r("two replies of which one is judged, then the other.","two replies of which one is judged, then the other; one declined, then the other arriving.")
open(p,'w').write(t)
