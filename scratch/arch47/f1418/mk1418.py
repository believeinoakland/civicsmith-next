import json,os
B=os.path.dirname(os.path.abspath(__file__))+'/'; F1399=B+'../../arch46/f1399/'
def body(k):
    return '\n'.join(l[4:] if l.startswith('  | ') else '' for l in open(B+'now/'+k+'.txt').read().split('\n') if l.startswith('  |')).strip()
def on1399(k):
    import glob
    hit=[o['body'] for f in glob.glob(F1399+'fold-*.json') for o in json.load(open(f))['ops'] if o['op']=='edit' and o['key']==k]
    assert len(hit)==1; return hit[0]
SRC='docs/harvest/HARVEST-MAP.md'
TAIL=" as built in the pull request of that item. Technical readings of sessions under Bob's delegation; none of it his words."
def rep(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:70]); return t.replace(a,b)
def fold(f,reason,owes,entries):
    ops=[]
    for k,t,note,links in entries:
        ops+= [{"op":"edit","key":k,"body":t,"note":note+" (item 1418)"},{"op":"source","key":k,"document":SRC,"locator":"§6 item 1418"}]
        ops+= [{"op":"link","src":k,"rel":"see","dst":d} for d in links]
    json.dump({"reason":"Harvest map §6 item 1418: "+reason+","+TAIL,"source":SRC+" §6 item 1418","owes":owes,"ops":ops},open(B+f,'w'),ensure_ascii=False,indent=1)

# ---- joined events (8vc2p7 stands on the text that item 1399 folds)
t=on1399('8vc2p7')
t=rep(t," (Not built yet: the Timeline itself names an event that was joined to another by the id that stands.)"," So does every answer that a page or the assistant gets. Files handed out, an export and a team's copy name it by the id that stands, and an id within a sentence that somebody, or an AI, wrote stays as it was written.")
t=rep(t,"by an office's line, or by the events by which a rule or an adoption goes: it is told only","by an office's line, by what was said of an office's act, by the event that one of its rows names, or by the events by which a rule or an adoption goes: it is told only")
t=rep(t,"still tell of such a paper; and so does an act joined to an event that the member sees.)","still tell of such a paper.)")
new="""To whoever saw nothing of an event any more as it was joined to another, since all that they had seen of it was withdrawn or removed before, the two are two still. By its own id it reads as it did, and nothing that was kept of it is told as the other's. That ends once what was withdrawn is brought back. Where the event kept is that one, its id opens the other for them from then on: what was kept by it before is withheld, and what was withdrawn of it, and an old act's number that it had, are told with the other. So there, and by a letter that says something of it, they may work the joining out.

What goes by the event kept stays undetermined to them all the same, as it was since the withdrawal, and names neither event: a duty that it had met, that was paid at it, whose law goes by it or that was measured by it isn't called overdue or met for that, nor is a stage overdue in which it stood; whether a rule was in force, or bound somebody, by an event so lost can't be told; and a rule's page doesn't say that no end is stated. A frozen table that has the event as a row is withheld from them, and so is a calculation that counts it. Where a calculation shows that the duty's rule wasn't met, the duty is overdue as before. A calculation made since, over a table frozen since, counts for them as for the others, for its row is an act that they read. All this is so of what was withdrawn, and not of what was removed.

(Not built yet: an office's line that begins or ends at such an event reads to them as one whose start or end isn't stated, so that somebody may be told as recorded in an office, with no end stated, though an end is; a duty measured by a calculation under a rule that was recorded only after the joining is undetermined to them, and could be met; one measured by a calculation withheld from them may read as overdue for a while, where its figures had changed and read as before again; what was laid before a norm for the one is told of the other; and a document that left the record with no day kept doesn't keep the two apart.)"""
i=t.index("\n\nOnce every paper by which a member knew an act"); t=t[:i]+"\n\n"+new+t[i:]
h=rep(body('hwv8dh'),"To anybody who sees nothing of one of the two, no joining is told, and a refusal doesn't say which of these is so.","To anybody who saw nothing of one of the two as they were joined, as where all that they had seen of it was withdrawn or gone by then, neither the joining nor the parting is told, and a refusal doesn't say which of these is so. Whoever is told has one id for each of the two, and parts them by it.")
fold('fold-joined.json',"by which id an event that was joined to another is told to each member, and what is told to whoever had lost sight of one of the two before",
 {"8vc2p7":[{"package":"substrate/organisations","asks":"Before any screen joins events: a line bounded by an event that was lost to the caller (eventLost) says that the bound is stated and can't be told, and not that none is stated, so that holderAt answers line_undetermined and names nobody as recorded in the office (resolveValidity)."},
            {"package":"substrate/analysis","asks":"Before any screen joins events: a calculation under a rule recorded only after two events were joined, at the event that the caller reads, says of a duty that it was met (restsOnWithdrawn asks eventLost as of when the rule was recorded)."},
            {"package":"slice/norm-answers","asks":"Before any screen joins events: what was laid before a norm for an event that is still another one to the caller isn't told of the one that it was joined to (knewPair asks knownBy with `as`)."}],
  "hwv8dh":[]},
 [('8vc2p7',t,"Answers named the id that stands, which told whoever knew only the other event that the two had been joined; and an event withdrawn or gone before the joining was told as the other. Written on the text of item 1399, whose \"not built\" on an act joined to an event that the member sees is met but for what is named here.",['qd3qzv','jxgqrg']),
  ('hwv8dh',h,"That two events were parted was told to who had read one of them alone; and who had seen no more of one than what was withdrawn before counted as having seen it.",['8vc2p7'])])

# ---- what wasn't found, and what orders two events
s=body('s9p9w3')
s=rep(s,"a figure of money with its year, or a figure typed into a calculation","a figure of money with its year, the limit of a target in a rule, or a figure typed into a calculation")
s=rep(s,"reads that it can't be told. Of a date of an action","reads that it can't be told, and of a limit recorded before nothing is said. Of a date of an action")
s=rep(s,"The unit isn't judged: 30 is found in \"30 days\", and a percentage is never told to be found.","The unit isn't judged: 30 is found in \"30 days\", and a percentage is never told to be found. Where the text may state a figure with a unit in another one, as \"1 hour\" for 60 minutes or \"9 of 10\" for 90%, it can't be told.")
s=rep(s,"(Not built yet: nothing of this is said beside a figure in what Find lists;","(Not built yet: that a target's limit wasn't found is told to the assistant alone, which is to call it its declarer's word. No page says it, nor does a calculation held against that limit, so a target may be called missed by it; that it can't be told is said nowhere; and the words for what a target measures, and for its period, aren't looked for. Nothing of this is said beside a figure in what Find lists;")
s=rep(s,"and it puts no documents in order. Where another document gives the same day, it is that document's.","and it puts no documents in order. Nor does it tell which of two events came first: that is undetermined, and a member may state it with a source. Where another document gives the same day, it is that document's. (Not built yet: where such a day lies before the breach, a later act still can't be linked as its cure, whatever a member has stated, and one linked already counts no more. A timeline still lists an event at such a day, and doesn't offer there to state the order.)")
o=rep(body('0sqc31'),"What was dated by it reads as having no date until a member says otherwise.","What was dated by it reads as having no date until a member says otherwise. Nor does its day, or the old day of a postponed event, tell that the event came before or after another: that is undetermined, and a member may state it with a source. (Not built yet: a postponed meeting whose new date is held still dates nothing until a member states that it was rescheduled.)")
v=rep(body('v51cs6'),"the target it carries, and the answer","the target it carries, whether the passage cited for that target's limit had the figure as the norm was declared, or that this can't be told, and the answer")
g=body('gkb9v6')+"\n\nWhat tells two payments apart for a detector counts among these, such as the events that they are tied to: who doesn't see that isn't shown the result, nor told that one is withheld. (Not built yet: where only words kept inside the team tell them apart, the assistant is shown the result.)"
fold('fold-found.json',"which figures and days that weren't found in the words cited are told as such, what tells no order of two events, and to whom a detector's result is shown",
 {"s9p9w3":[],"0sqc31":[],"v51cs6":[],"gkb9v6":[]},
 [('s9p9w3',s,"A limit typed for a target was never looked for in its passage, and \"before\" and \"after\" went by a day that the words cited don't give.",['tfvt4k']),
  ('0sqc31',o,"\"Before\" and \"after\" went by the day of a meeting that was canceled or put off. That a postponed meeting's new date counts \"whatever its status says\" isn't built, and the entry didn't say so.",['tfvt4k']),
  ('v51cs6',v,"A norm's read tells one thing more.",[]),
  ('gkb9v6',g,"A detector's result was shown to who saw both payments and not the events that told them apart, so it told that there is something they can't see.",[])])
# ---- a prohibition
p=body('tkkqcg')+"""

Nobody owes, on any day, what a prohibition forbids. So of one it is told only what set it off, with its day, and it is undetermined, since Civicsmith doesn't say whether it was kept; or discharged, where nothing is asked any more. It is never pending, met, met late or overdue, whatever a member matched to it or a calculation says; nothing is noticed of it as overdue, and no plan is told that it was kept. A change recorded before as met or overdue stays in the record, with the undetermined one recorded after it, and a table frozen before keeps its rows. (Not built yet: a page still lists its day as one on which it falls due; a calculation held against its own rule isn't shown beside it where that says whether the rule was met; where a member matched an event to it, Explore connections still says that it was met by that event; the assistant isn't told what the reason means; a phase of a plan can still be made to wait until it is met or overdue, which never comes; and a published case says of it who owes it and when it is due.)"""
fold('fold-prohibition.json',"how a prohibition stands, of which nobody is ever late",
 {"tkkqcg":[{"package":"substrate/obligations","asks":"An event matched to a prohibition isn't answered as what met it (metBy of src/neighbours.ts), and occurrences_of tells an AI what kept_untold means: that whether the prohibition was kept isn't judged, never that it was or wasn't met."},
            {"package":"ui/subjects","asks":"Beside a time that a prohibition gives, a calculation held against its own rule is shown, whatever it says (metBy of src/due-met.ts), and its day isn't called one on which it falls due."}]},
 [('tkkqcg',p,"A prohibition read \"Overdue\" for good once its day had passed, as though an office were late with what it must not do.",['5wvpvb'])])
for k,x in (('tkkqcg',p),('8vc2p7',t),('hwv8dh',h),('s9p9w3',s),('0sqc31',o),('v51cs6',v),('gkb9v6',g)): print(k,len(x))
