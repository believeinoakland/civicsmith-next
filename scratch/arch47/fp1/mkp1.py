# Makes the folds of P1. Each place replaced has to be found once, or this stops. Run again after any entry changed:
# put `canon show <key> --full` into now/ first. NUMBER is the ruling's.
import json,os,glob
B=os.path.dirname(os.path.abspath(__file__))+'/'; NUMBER='1428'
def body(k):
    return '\n'.join(l[4:] if l.startswith('  | ') else '' for l in open(B+'now/'+k+'.txt').read().split('\n') if l.startswith('  |')).strip()
def drafted(folder,k):
    hit=[o['body'] for f in glob.glob(B+folder+'/fold-*.json') for o in json.load(open(f))['ops'] if o['op']=='edit' and o['key']==k and 'body' in o]
    assert len(hit)==1,(k,len(hit)); return hit[0]
on1418=body # 1418 is folded (c5r12jbnh, c2rh878wp, cpc4r7jfm): now/ has the canon's text of 2 January 2027, 13:08 UTC
on1411=lambda k: drafted('../../arch46/f1411',k)
SRC='docs/harvest/HARVEST-MAP.md'
TAIL=" as built in the pull request of that item. Technical readings of sessions under Bob's delegation; none of it his words."
def rep(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:80]); return t.replace(a,b)
def fold(f,reason,owes,entries):
    ops=[]
    for k,t,note,links in entries:
        ops+= [{"op":"edit","key":k,"body":t,"note":note+" (item "+NUMBER+")"},{"op":"source","key":k,"document":SRC,"locator":"§6 item "+NUMBER}]
        ops+= [{"op":"link","src":k,"rel":"see","dst":d} for d in links]
        print(f,k,len(t))
    json.dump({"reason":"Harvest map §6 item "+NUMBER+": "+reason+","+TAIL,"source":SRC+" §6 item "+NUMBER,"owes":owes,"ops":ops},open(B+f,'w'),ensure_ascii=False,indent=1)

# ---- a paper that not everybody sees, and one that is gone
v=on1418('8vc2p7')
v=rep(v," what was laid before a norm for the one is told of the other;","")
v=rep(v," (Not built yet: preparing a case, and approving a letter that cites the determination, still tell of such a paper.)"," So it is in a case, in a letter and in what they are asked to do.")
new="""A case goes by what its whole project sees of an act, whichever owner prepares it. Where nothing that all of them see attests the act any more, the case says of it what it would say if nothing did: no outcome, no harm and no cure, and that what showed it was removed for good. An owner who sees a hidden paper on it gets the same case, and reads the rest on the act's own page. To an owner who never knew the act the case waits for one who did, before and after alike; where no owner knew it, until the rule is taken out. A letter goes by what whoever approves it sees: one who knew the act until its papers went has its sentences checked as if nothing attested it, and one who never knew it reads that it is withheld.

Whether a rule was in force or bound an office goes by the papers by which the event behind that was known when it was recorded. So neither a joining nor a later paper takes the answer away, unless the record gives the event another day by it, or calls it off: then it isn't known.

(Not built yet: once somebody who sees a hidden paper makes a later determination of an act whose other papers are gone, and rests it on a finding of a case that is held, a case with a harm or a cure of that act says to the others that it waits for a publication.)"""
i=v.index("\n\nIn one place a statement goes before this"); v=v[:i]+"\n\n"+new+v[i:]
c=body('vs0tsj')+"""

A day that the words cited for it were found not to give puts no act before another: it makes no cure, and takes none away. An order that a member stated, with a source, holds beside such a day.

Whoever was told of a cure, or of a harm, until the papers of its act were removed for good goes on being told of it, and that they went."""
l=rep(body('7tkt9r'),"Where the statement says of no cure, a member who may see such a one is told of it before they approve the letter or take the packet out, and it stops nothing.","Where the statement says of no cure, a member who may see such a one is told of it before they approve the letter or take the packet out, and it stops nothing. So they are told of one that they see and that stands no more, as once its document is gone, the order of the days can't be told or how the later act stood is undetermined, where nothing shows that it didn't put the breach right. Now and then that is a cure that was none.")
fold('fold-sight.json',"what a case, a letter and a docket tell of an act that only a paper out of somebody's sight shows still, and of a cure whose papers are gone",
 {"8vc2p7":[],"vs0tsj":[],"7tkt9r":[]},
 [('8vc2p7',v,"Whether a case waited, and whether a letter was refused, told that somebody sees a paper on the act still; and so did what was laid before a norm for an event that was joined to another.",['vs0tsj']),
  ('vs0tsj',c,"A cure fell out of a case without a word once the paper of its act was removed, and an act read as no cure by a day that no paper gives.",['s9p9w3']),
  ('7tkt9r',l,"A letter could say that a rule was broken, and its approver wasn't told of a cure whose document was gone.",[])])

# ---- the docket
a=rep(body('ar00xf')," (Not built yet: nobody is told that an entry on the docket is no longer true once the record bears the outcome out again.)","")
i=a.index("\n\nWhoever takes back or says anew a word on a paper")
a=a[:i]+"""

Where the docket's last entry on an outcome, or on an act, says otherwise than the newest edition, and the record bears the edition out again, the entry is what is untrue. Each owner who can be told so has a To-do that names it, and Docket and Project show it: they take the entry back with a reason, or add one that says so. It ends by either, by a newer edition, or once the outcome is open again. It is told only where what the whole project sees bears the edition out too; an owner who sees more reads nothing of it, since two owners could else undo each other's entries without end. Nothing on the docket changes by itself. An act that is withdrawn again after a newer edition states it is owed a word anew. (Not built yet: the same of an entry on a calculation, or on another team's work.)"""+a[i:]
d=rep(body('8p0q9n'),"anything the case would have had to disclose at signing; and responses","anything the case would have had to disclose at signing; an entry that the team's record no longer bears out, until an owner has taken it back or added one that says so; and responses")
r=body('8ja28f')+" An owner who signs the entry of a response that was listed before and taken back is told whether that entry said that it contests the edition, where this one says otherwise."
k=body('bpbtr1')+"""

**It must show:**
- To an owner: an entry that the team's record no longer bears out, with the ways to take it back or to add one that says so.
- To an owner who signs a response anew: what its earlier entry said otherwise of contesting.
- In a response's history, the entry that took its listing back."""
fold('fold-docket.json',"what the owners are told of an entry on a docket that is no longer true, and of a response listed anew",
 {"ar00xf":[],"8p0q9n":[],"8ja28f":[],"bpbtr1":[]},
 [('ar00xf',a,"An entry that says that the team doesn't stand by an outcome stayed in public once the record bore the outcome out again, and nobody was told.",['5zc3q9']),
  ('8p0q9n',d,"One task more for the owners of a published case.",[]),
  ('8ja28f',r,"A response listed anew could say nothing of contesting where its earlier entry did, and nobody was told.",[]),
  ('bpbtr1',k,"The entry said nothing of what the page must show.",['ar00xf'])])

# ---- what is said, and what bears it out
s=on1418('s9p9w3')
s=rep(s,"nor is it said of the figure beneath in an export, or in a case but as said below.)","nor is it said of the figure beneath in a case but as said below; nor of either beside the two sides of a contradiction from which a member begins a determination.)")
s=rep(s,"and is what a member entered. No sentence of fact can rest on that amount there.","and is what a member entered. Of an amount that was read from another figure, where that one wasn't found, it says that. No sentence of fact can rest on either amount there.")
s=rep(s," (Not built yet: where such a day lies before the breach, a later act still can't be linked as its cure, whatever a member has stated, and one linked already counts no more. A timeline"," (Not built yet: a timeline")
s=rep(s,"(Not built yet: where the year of one of two such amounts wasn't found, that isn't said beside the two.)","Two amounts stay a pair where the year or day of one wasn't found, its own or that of the figure it was read from, since nothing says that they are of different years; that is kept beside the pair, and how many there are is counted. (Not built yet: no page shows that, and it isn't said beside two amounts that a member set against each other.)")
x=rep(body('x4f8n3'),"one at a time for each sentence, and what to do.","one at a time for each sentence, and what to do. So they are of a finding's claim, of the title, and of what is said of a contradiction or a calculation: the first word for which it is refused.")
g=rep(body('33kt9c'),"A letter begun from the record states what is still open as a question.","A letter begun from the record states what is still open as a question. What bears out a sentence that cites a determination is, among others, the documents' own words that were laid for it and stand, as far as whoever asks sees them: so the sum that a contract states may be told, and not one that only a question of the rule's list names.")
p=body('n32n8k')+""" In an English letter it is found by a list of phrasings, such as "the council should never" or "the board must not". What stands in quotation marks is no position of the team's. The list can point out a rule that the member tells in their own words, and they say so."""
fold('fold-words.json',"which word a claim or a title is refused for, what bears out a sentence of a letter, whether the figure beneath an amount was found, and which sentences read as a policy position",
 {"s9p9w3":[{"package":"ui/matter","asks":"Beside each side of a contradiction from which a determination is begun (sideShown of src/making-from.ts), say that an amount, or the figure it rests on, wasn't found in the words cited for it, as ui/document does."},
            {"package":"slice/contradiction","asks":"Tell of an amount on a side that a member set that its year or day wasn't found, its own or that of the figure it rests on (SideShown; its contract has five bytes left, so shorten it first)."}],
  "x4f8n3":[],"33kt9c":[],"n32n8k":[]},
 [('s9p9w3',s,"A conflict that rests on a figure that wasn't found was told as if nothing were to be said of it, and two payments of a doubtful year paired without a word of that. Written on the text of item 1418, whose \"not built\" on a cure and such a day is met.",['vs0tsj']),
  ('x4f8n3',x,"A claim and a title were refused with no word of what was missing.",[]),
  ('33kt9c',g,"The true sum in a letter was refused just like a false one.",[]),
  ('n32n8k',p,"\"The town should never\" wasn't pointed out.",[])])

# ---- how a published case reads
o=rep(body('s4een1'),"two offices of one name read alike in public, and nothing there says so.","two offices of one name read alike in public, and nothing there says so. A case's owners are told so before they prepare it and before they sign: that the team's registry has another office of this name, and that the case gives no published number of this one. It holds nothing back. (Not built yet: no page records a published number of an office, so an owner who is told can't add one.)")
e=rep(body('78563s'),"quoted with their location;","quoted with their location, and each one by which a rule was judged named by its page, with the exact place for a checker beneath it;")
u=rep(body('bas156'),"by the address that the case gives of it, and the day on which the team took it in;","by the address that the case gives of it, and when the team took it in, within a sentence by the day, by UTC, which it says;")
u=rep(u,"\n\n**It must never show or do:**","""
- Each day written out, within a sentence too, such as September 3, 2026; the signed text holds it as 2026-09-03, and so does the page where it names an event that a finding rests on.
- A passage by which a rule was judged by its page, with the exact place beneath it.
- Of a paper for which no day counts, that no day is given here as its own, and never that it has none.
- Beside an amount in a contradiction, that it, or the figure it rests on, wasn't found in the words cited for it.

**It must never show or do:**""")
w=rep(body('1xppq4'),"- What is marked as fact and what as opinion, in every part a member writes.","""- To an owner alone: what keeps a rule out, with the way to the paper, the rule or the act where it is seen to; and that the office judged has another of its name.
- What may be cited, each by what it is of: a calculation by its question, a search by its words, or that it has none here, and why.
- What is marked as fact and what as opinion, in every part a member writes.""")
q=rep(on1418('tkkqcg')," (Not built yet: a phase of a plan can still be made to wait until it is met or overdue, which never comes; and a published case says of it who owes it and when it is due.)"," No page offers one for a phase of a plan to wait for. A published case that cites one by a day says that the act is forbidden to the office, and what set that off: the day, or the event, with that it was canceled or put off. It never says that somebody owes it or that it was due. Of an event that the project's own papers don't tell, it says no more than that there is one.")
z=body('xpbt1b')+"""

Where the law or the order behind a prohibition ended first, the case says that the act was forbidden no more. Of a duty that has no day it says that none is given, and why that may be.

Where a member said that an exception held with a duty, or with a prohibition, excused it, a case that cites it says so beside it: that a member of the team says it, with the exception's words and the document it is cited from, or that no document of the case shows the exception. The day on which a duty was due stays. Where something that not everyone in the project may see tells otherwise whether it was excused, the case says that a record not shown is in conflict. A case prepared before is void once a member matches the exception, or takes that back. (Not built yet: that the match moved to another exception, or was taken back where the law had ended first, is found only once the case is judged again; and where a review copy covers a duty, since nobody has looked its document through, the reader is told that no day could be determined, or that it never fell due.)"""
fold('fold-case.json',"how days, places and papers read in a published case, what it says of a prohibition and of an exception, and what its owners read as they prepare it",
 {"s4een1":[],"78563s":[],"bas156":[],"1xppq4":[],"tkkqcg":[],
  "xpbt1b":[{"package":"ui/published","asks":"Where a review copy covers a duty, don't say that no day could be determined, or that it never fell due (due-none in restsOn of src/findings.ts): the day is covered."}]},
 [('s4een1',o,"Two offices of one name read alike in public, and the owners weren't told as they signed.",[]),
  ('78563s',e,"A program's numbers stood in a reader's sentence.",[]),
  ('bas156',u,"A page said of a paper that it gives no day, though nobody had pointed at one, and an evening in California read as the next day.",[]),
  ('1xppq4',w,"Two searches or calculations couldn't be told apart as one was picked.",[]),
  ('tkkqcg',q,"A case said of a prohibition that an office owed it, and on what day it was due. Written on the text of item 1418.",[]),
  ('xpbt1b',z,"A case said that an office owed something, or was forbidden it, where a member had said that an exception excused it.",['qv9g37'])])

# ---- e-mail addresses. fold-mail.json stands on the canon of 2 January 2027. into-1411.json is never folded: its three bodies
# take the place of f1411's own, since P1 is folded before them.
REASON="where a person's email address is looked for as something leaves the team, and that one written with signs that show nothing is found"
NAMED="An email address at the web domain of an office or an organization that the profile of the team's place names counts as its own; of any other a member says so."
DOCS="An email address printed in a document isn't looked for, and stays in sight in the copy that is published until a member covers it, also where the document wasn't public; the page on which a member looks through it says that it isn't looked for."
SIGNS="One written with signs that show nothing, such as a soft hyphen, or as a web address writes it, is found in what goes out, in a document too. As a source is taken in it isn't found, and may so stand in the record."
b=body('vkn739')
b=rep(b,"A phone number or a street address in them holds the case back","A phone number, a street address or an email address in them holds the case back")
b=rep(b,"One written in a form that Civicsmith doesn't know isn't found.","One written in a form that Civicsmith doesn't know isn't found. "+SIGNS)
b=rep(b,"Printed in a document that wasn't public and that a published case or its docket carries, each is covered","Printed in a document that wasn't public and that a published case or its docket carries, a home address and a phone number are each covered")
b=rep(b,"In the words that the team writes for an entry, one is shown to the owner who signs, and holds nothing back.","In the words that the team writes for an entry, one is shown to the owner who signs, an email address too, and holds nothing back.")
b=rep(b,"a phone number or a street address in the draft's words is covered","a phone number, a street address or an email address in the draft's words, and in the case's own words and members' accounts within its evidence, is covered")
b+="\n\n"+NAMED+" (Not built yet: "+DOCS[0].lower()+DOCS[1:-1]+".)"
h=rep(body('vdyj3p'),"The case's own words never give a person's home address or phone number, also","The case's own words never give a person's home address, phone number or email address, also")
h+="\n\n(Not built yet: "+DOCS[0].lower()+DOCS[1:-1]+".)"
t=rep(body('2scjq0'),"That the document was public says nothing of a name that somebody gave its file.","In a case and a docket entry it is the same with an email address. That the document was public says nothing of a name that somebody gave its file.")
t=rep(t,"so an office's is left out there too.","so an office's is left out there too. An email address in such a name isn't looked for there.")
NOTES=("An email address went out in a case's own words, in a draft and in a docket entry with no word of it.","The case's own words gave an email address unasked.","A file's name with somebody's email address in it was given.")
fold('fold-mail.json',REASON,{"vkn739":[],"vdyj3p":[],"2scjq0":[]},
 [('vkn739',b,NOTES[0],[]),('vdyj3p',h,NOTES[1],[]),('2scjq0',t,NOTES[2],[])])
b=on1411('vkn739')
b=rep(b,"The case's own words never give a home address or a phone number. In the team's own words for a docket entry one is shown to the owner who signs, and holds nothing back. An email address isn't looked for in what is published.","The case's own words never give a home address, a phone number or an email address. In the team's own words for a docket entry one is shown to the owner who signs, and holds nothing back. "+DOCS+" "+SIGNS)
b=rep(b,"and the address of a place that is nobody's home are not personal, and may be published.","and the address of a place that is nobody's home are not personal, and may be published. "+NAMED)
h=rep(on1411('vdyj3p'),"An email address is neither looked for nor covered.",DOCS)
t=rep(on1411('2scjq0'),"An email address isn't looked for.)","In the file of a letter or a packet an email address in such a name isn't looked for, and is given.)")
fold('into-1411.json',REASON,{"vkn739":[],"vdyj3p":[],"2scjq0":[]},
 [('vkn739',b,NOTES[0],[]),('vdyj3p',h,NOTES[1],[]),('2scjq0',t,NOTES[2],[])])
