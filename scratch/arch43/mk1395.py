# Writes the folds of item 1395 from the canon's present text, 1394 folded; stops where a place to change isn't found exactly once.
import json,subprocess,glob,os
S='/tmp/claude-0/s/010082416878/scratchpad/f/'
drafts={}
used={}
def text(k):
    if k in drafts: used[k]=drafts[k][1]; return drafts[k][0]
    used[k]='canon'
    r=subprocess.run(['node','tools/canon/cli/canon.mjs','show',k,'--full','--json'],cwd='/home/user/civicsmith-next',capture_output=True,text=True,env={**os.environ,'NODE_NO_WARNINGS':'1'})
    d=json.loads(r.stdout); d=d[0] if isinstance(d,list) else d
    assert d['key']==k; return d['body']
seen={}
DOC='docs/harvest/HARVEST-MAP.md'
class Fold:
    def __init__(s,name,what): s.name,s.what,s.ops=name,what,[]
    def edit(s,k,note,*reps,end=''):
        assert k not in seen
        b=text(k)
        for a,c in reps:
            assert b.count(a)==1,(k,b.count(a),a); b=b.replace(a,c)
        seen[k]=b=b+end
        s.ops+=[dict(op='edit',key=k,body=b,note=note+' (item 1395)'),dict(op='source',key=k,document=DOC,locator='§6 item 1395')]
    def link(s,a,b,rel='see'): s.ops.append(dict(op='link',src=a,rel=rel,dst=b))
    def write(s):
        p=S+'f1395/fold-'+s.name+'.json'
        json.dump(dict(reason='Harvest map §6 item 1395: '+s.what+", as built in the pull request of that item. Technical readings of sessions under Bob's delegation; none of it his words.",source=DOC+' §6 item 1395',ops=s.ops),open(p,'w'),ensure_ascii=False,indent=1)
        json.load(open(p)); print(p,len(s.ops))

f=Fold('tie','a figure of money is tied to an event that was recorded after it, and which package reads the chain of authority')
f.edit('w1n2k5','A figure read in before its event was recorded stayed without a day, and had to be read in again.',
 end="\n\nA member may tie a figure to an event that was recorded after it, where they see both. That is their word, and never what the source says. Every such act is kept, with who and when, and it can be taken back; so can an event that the figure was recorded with. Of a figure's events the one tied last comes first, and the first that has a day gives it; where that one was put off or canceled, there is no day, and no other event stands in for it. Where an event that comes before it was withdrawn as a mistake, whoever could see it reads that the day isn't known, though an older event has one, until an event with a day is tied anew or the withdrawn one is brought back. A tie to a withdrawn event can't be taken back until the event is brought back, but the figure can be tied to another meanwhile.")
f.link('w1n2k5','qd3qzv'); f.link('w1n2k5','0sqc31')
f.edit('j63jg6','Tying a figure to an event is a member\'s act alone.',
 ("attributes a payment to a contract;","attributes a payment to a contract; ties a figure to an event, or takes that back;"))
f.edit('ctghwy','The page of a figure ties it to an event, and says who did.',
 ("Record when it moved;","Record when it moved; Tie it to an event; Take a tie back;"),
 ("\n\nBeneath a figure that was read from a passage,",
  "\n- On a figure's own page, the events that it is tied to, with who tied it and when; each that it was parted from, with who did that; and, where the event that would give its day was withdrawn, put off or canceled, that this is why the day isn't known. Of one withdrawn that is told only to whoever could see it, with that the figure can be parted from it only once it is brought back, and can be tied to another now. It offers the events of those whom the figure names, or, where it names nobody, of whom the member chooses, and says where there are more than it lists.\n\nBeneath a figure that was read from a passage,"))
f.link('ctghwy','w1n2k5','meets')
f.edit('h4cjzp','The chain of authority is read by this package, since the contract of substrate/money is full.',
 ("what was committed and paid on a contract;","what was committed and paid on a contract; the chain of authority of a figure;"))
for k in ('1h5dck','fhgtbq','bh5774'): f.link('h4cjzp',k,'implements')
f.write()

f=Fold('went','where a member is told what went with an event that was withdrawn as recorded by mistake, and who is shown in Explore connections that something met a duty')
f.edit('jxgqrg',"The duty's own page says now which of its dates went with an event.",
 (" (Not built yet: the duty's own page doesn't say that an occurrence went so.)",
  " The duty's own page says so too, among the days that it shows, to whoever could see that the event was of the kind that sets the duty off and named the office. It gives the day of the withdrawal and the way to the event, whose page says by whom and why. It goes by the duty as it stands now, so a date that only an earlier version of the duty had isn't named."))
f.edit('43wr4h','A date that went with a withdrawn event was simply not there.',
 ("\n\nOf a power it says that nothing falls due under it,",
  "\n\nOf a date that went with an event that was withdrawn as a mistake it says that it went, with the day of the withdrawal and the way to the event. An old link to such a date says the same.\n\nOf a power it says that nothing falls due under it,"))
f.link('43wr4h','jxgqrg','meets')
f.edit('pex8b5',"A rule's page said nothing of a repeal that was withdrawn as a mistake.",
 ("\n\nOf whom it binds it shows who made it,",
  "\n\nIt must show too which of the events that the rule goes by was withdrawn as recorded by mistake, as far as the member could see it, and that by which a version was enacted is one of these. Where something had reversed or amended such an event, and was withdrawn so itself, it says that this counts for nothing, with who withdrew it, when and why. That is told to whoever could see both events and the link between them as it was withdrawn, and sees nothing else of the one withdrawn. It doesn't say that the rule is in force again.\n\nOf whom it binds it shows who made it,"))
f.link('pex8b5','qd3qzv','meets')
f.edit('nee22w','Explore connections tells of a match only to whoever reads the occurrence that it met.',
 (" (Not built yet: Explore connections still shows a match to whoever doesn't see the event that set the duty off.)",""))
f.write()

f=Fold('joined','to whom is told what was kept of an event before it was joined to another')
f.edit('8vc2p7','Whoever saw one of two joined events was told what had been kept of the other, which told them of a paper that they can\'t see.',
 end="\n\nWhere two events were joined into one, what a member kept by the id of one is told only to whoever knew the event by that id: before any joining, or by when it was kept. A paper added after the joining opens nothing that was kept before it. Once a paper is purged, what was known by it is told only to those whom it was limited to when its event last got a paper or was joined; what was known by an open one is told to everybody still. So it is with what was placed in a step, matched to a duty or linked to a power; with a calculation of whether a duty was met; with the events by which a rule or an adoption goes, or to which a figure is tied; with a project's progress; with an office's line and what is said of an office's act; with a hypothesis; and with the date of a plan's option, for which what counts is when its basis was last given.")
f.link('8vc2p7','hwv8dh'); f.link('p80hn5','8vc2p7')
f.edit('vh3ss6','Two events that stood in one stage and were joined since are one there, placed twice.',
 ("both stand, and whoever may see both sees the conflict.",
  "both stand, and whoever may see both sees the conflict. So one event may stand in a stage twice, where it was placed by the ids of two that were joined into one; each placing is told to whoever knew the event by its id, and nobody can place it again who is told of one. Whether a stage is late for the whole team goes by what is placed there openly, and a placing known by a limited paper alone doesn't become open once that paper is purged."))
f.edit('2pb6vf','A table names one event for everybody, and was shown to whoever saw the event that stands.',
 ("with the acts of such a kind that nobody linked to a power.",
  "with the acts of such a kind that are linked to none of the powers asked for, or, where every power was, to none that the member saw. An act that uses only another power is among these, and the table doesn't say so."),
 ("A machine never freezes one.",
  "Where two events were joined into one before the table was made, it names the one that stands, the same for everybody, and is shown only to whoever knew the event as its maker did. So it is too where it tells that an act used a power, of a line between somebody and an office, or of a due date counted from such a line. (Not built yet: this isn't asked of an event by which the rule behind a duty begins or ends.) A later joining or parting changes none of its rows. A machine never freezes one."))
f.link('2pb6vf','8vc2p7'); f.link('2pb6vf','m3nb22')
f.edit('hwv8dh','All of one side of a joining could be split off under a new id, and what had met a duty by the old one was read by nobody.',
 ("No AI parts events.","While two are joined, a member who is told of the joining can't split off as a new event all that they see of either of the two: they leave it as one event, choose other sources, or part the two. No AI parts events."))
f.edit('kf1hnz','That an event lies within a larger one was told to whoever saw the smaller alone.',
 ("the larger event it is within if any, and its attestations.",
  "the larger event it is within if any, and its attestations. The larger event is told only to whoever sees that one too."))
f.write()

f=Fold('figures','how often a day is looked up again in its paper, what is said of a figure that was read from another, what an objective makes of one that wasn\'t found, and that whoever took part is held against the words cited')
f.edit('s9p9w3','A date that was met or whose paper was lost is looked at daily too; and a figure read from one that wasn\'t found said nothing of it, and could settle what an office owed or meet an objective.',
 ("Civicsmith also looks again by itself from time to time.",
  "Civicsmith also looks again by itself once a day: at each date of an action that cites a passage, whatever became of the date, and at those of the options of a plan that isn't closed."),
 ("and holds wherever that can't be told now. Nothing is refused for it,",
  "and holds wherever that can't be told now. A date first put on an action while its paper can't be read takes over what the option that the action was started from keeps of the same passage and day. Whether the words cited for somebody who took part in an event have one of their names is asked each time the event's page is read, and isn't kept. Nothing is refused for it,"),
 ("(Not built yet: nothing of this is said beside a figure that was read from another figure, but in a case as said below; nor beside one in what Find lists, or one by which an objective is judged.)",
  "Of a figure that was read from another one it is said that the other, however many steps beneath, wasn't found, and never that this one wasn't. Where it can't be told of the other, nothing says so. (Not built yet: nothing of this is said beside a figure in what Find lists; nor is it said of the figure beneath in an export, or in a case but as said below.)"),
 ("a member may still set them against each other.",
  "a member may still set them against each other. Nor is an amount called higher or lower than what a duty states where either of the two wasn't found. All this goes too for a figure that was read from another whose amount or day wasn't found. Two amounts that Civicsmith set against each other before stay so until the figure is read again. (Not built yet: where the year of one of two such amounts wasn't found, that isn't said beside the two.)\n\nWhere an objective asks for an amount, no total meets or misses it that counts a figure whose amount, year or day wasn't found, its own or that of the figure it was read from; nor does one that would leave a figure out by a year or a day that wasn't found. It is undetermined until the figure is read in rightly."))
f.edit('8kxkt0','An objective was met by an amount that no paper gave.',
 end="\n\n**It must show,** beside a total that counts figures whose amount, year or day wasn't found in the words cited, how many they are, and that the total rests on what members entered. What is asked for is then neither met nor missed by that total.")
f.link('8kxkt0','s9p9w3','meets'); f.link('9dbf4x','s9p9w3')
f.write()

f=Fold('worked','where what was worked out is listed, whose a total from a money trail is, and what a choice between sources says of a figure that wasn\'t found')
f.edit('dk2vmd','A member chose between sources without being told that one of the figures wasn\'t in its paper.',
 end=" Beside each money figure it says what of it, or of the figure it was read from, wasn't found in the words cited. Such a figure can be chosen all the same.")
f.link('dk2vmd','s9p9w3')
f.edit('x6e7zq','What was worked out was listed nowhere but beneath the one thing it was worked out from.',
 ("\n\n**It must never show or do:**",
  "\n\n**It must show,** before anything is worked out: what was worked out already, the newest first, each leading to its own page. That is all that the member can see or, on a money trail, what was worked out from any of its figures. It doesn't say how many there are, or that one is withheld.\n\n**It must never show or do:**"))
f.edit('j5jjrt','A total from a money trail named no project.',
 ("as its focus and context.","as its focus and context. One worked out from a money trail is of the trail's project, unless the member takes no part in that; then it names none."))
f.write()

f=Fold('pages','what the Timeline and a project\'s page tell, and that the place a look names is one its document has')
f.edit('e9kx2j','The Timeline told two of one name apart nowhere, nor which of two linked events came first, nor what is recorded from a document already.',
 end="\n\n**It must show,** on the page of one event: what tells somebody named there from another of the same name, for the first twenty named; and, beneath each of these who took part, whether the words cited have none of their names, with those words, or that this can't be told. It says the same where a source is chosen for somebody who is added. It doesn't say whom the words mean.\n\nAt a link by which one event authorizes another it shows which of the two is the earlier by their dates, or that this is undetermined, in the same plain words whichever it is. Of one that was put off or canceled it says nothing of an order.\n\nOnce a passage is chosen to record an event from, it lists the events already recorded from that document that the member can see, twenty at most, and that there may be more or that they couldn't be read. It calls none of them the same.")
f.link('e9kx2j','s9p9w3','meets')
f.edit('e7r034','The project\'s page led neither to its acts beside a rule nor to what was worked out for it, and a closing said nothing of work still open.',
 ("\n\n**It must never show or do:**",
  "\n- The acts that the project set beside a rule, but for those replaced since, and what was worked out for it, each leading to its own page. It gives no outcome and no result there, since each would stand without its doubts.\n- Before an owner closes it, that an action, a plan or a milestone is still open, never how many, or that not all of them could be looked at. Once it is closed, what its measure of success still lacked then, or that it had none.\n\n**It must never show or do:**"))
f.edit('5fyehr','A look on a step could name a page that its document doesn\'t have.',
 end=" So is a place that a look on a step names, as the look is recorded, but there without the figure. Of a document that wasn't read yet any place is taken.")
f.write()
print(used)
old=[p for p in text('s9p9w3').split('\n\n') if p.startswith('A result that counts')][0]
print('1396 para untouched:',seen['s9p9w3'].count(old)==1)
k96={o['key'] for g in glob.glob(S+'f1396/fold-*.json') for o in json.load(open(g))['ops'] if o['op']=='edit'}
print('shared with 1396:',k96&set(seen))
