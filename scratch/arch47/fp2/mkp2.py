# Makes the folds of P2. Each place replaced has to be found once, or this stops. Run again after any entry changed: put
# `canon show <key> --full` into now/ first. It stands on the texts after 1418's, P1's and 1411's folds. NUMBER is the ruling's.
import json,os,glob
B=os.path.dirname(os.path.abspath(__file__))+'/'; NUMBER='1430'
# By claude/br-p2-joint 43eefc049d. NAMES_SAID: whether open.md, 1 is mended (that the two acts and the lawyer's page say that a
# source named in somebody's own words goes in). False writes it as not built and has the fold ask it of edge/words; set it to
# True once it stands on P2's head, and run this again.
NAMES_SAID=True
def body(k):
    return '\n'.join(l[4:] if l.startswith('  | ') else '' for l in open(B+'now/'+k+'.txt').read().split('\n') if l.startswith('  |')).strip()
def drafted(pattern,k):
    hit=[o['body'] for f in glob.glob(B+pattern) for o in json.load(open(f))['ops'] if o['op']=='edit' and o['key']==k and 'body' in o]
    assert len(hit)==1,(k,len(hit)); return hit[0]
onP1=lambda k: drafted('../fp1/fold-*.json',k)
on1411into=lambda k: drafted('../fp1/into-1411.json',k)
on1411=lambda k: drafted('../../arch46/f1411/fold-*.json',k)
SRC='docs/harvest/HARVEST-MAP.md'
TAIL=" as built in the pull request of that item. "
SESS="Technical readings of sessions under Bob's delegation; none of it his words."
def rep(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:80]); return t.replace(a,b)
def fold(f,reason,tail,entries,owes={}):
    ops=[]
    for k,t,note,links in entries:
        ops+= [{"op":"edit","key":k,"body":t,"note":note+" (item "+NUMBER+")"},{"op":"source","key":k,"document":SRC,"locator":"§6 item "+NUMBER}]
        ops+= [{"op":"link","src":k,"rel":"see","dst":d} for d in links]
        print(f,k,len(t))
    json.dump({"reason":"Harvest map §6 item "+NUMBER+": "+reason+","+TAIL+tail,"source":SRC+" §6 item "+NUMBER,"owes":{k:owes.get(k,[]) for k,*_ in entries},"ops":ops},open(B+f,'w'),ensure_ascii=False,indent=1)

# ---- a hold's locked copies, taken out for a lawyer
h=rep(body('5qbxm3')," (Not built yet: that a lawyer may read it.)","")
h=rep(h,"say that the thing bears on it. Then it goes out of sight, and a locked copy stays.","say that the thing bears on it. Then it goes out of sight, and a locked copy stays. What they answer of a thing is heard for ten minutes, and what they answer of a whole project for one, for everything in it.")
i=h.index("\n\nFor a court or a lawyer, two members together")
h=h[:i]+"""

For a court or a lawyer, two members together take such locked copies out. Whoever placed the hold asks, with a reason. Where they are no active member any more, can't see the hold, or are the only administrator, a member who was told of its dispute asks, and else any member who may act on what the hold is on. Another member, an administrator, agrees, with their password. An asking that nobody agreed to ends after 14 days. Once a day has passed since the agreement, whoever asked, and nobody else, can download a locked file for the lawyer, for seven days. It has every locked copy made from the day on which the hold was placed until the agreement, for whichever hold it was kept. The passphrase that opens it is made in the browser of whoever agreed and shown there once, and Civicsmith never gets it. Whoever asked, whoever placed the hold and every administrator are told at the asking, the agreement, each download and a stop, and each of them can stop it. An administrator who may not see the hold reads who asked and why, and that it is for a legal dispute, and not which. So does whoever placed the hold or asked and can't see it any more. It goes on only while whoever asked is an active member who sees the hold, and whoever agreed an administrator; the hold's release ends it. In a copy of the team that was put back since, only copies made from then on are there, and the file says so.

One person may have two accounts. So where nobody else would notice, every member is told too. Only an administrator counts as somebody who would: one who has been an administrator without a break since 30 days before the asking. Whoever placed the hold is told of each step and can stop it, but doesn't count by that, since an administrator can make a link by which another takes over a plain member's account. Where fewer than two count, or nobody but the two whose acts they were, every other member is told from the agreement on that a file for a lawyer is being made, from when to when it can be downloaded, and that it was stopped, if it was. They read that an administrator agreed, and not who asked or agreed, why, for which dispute, or that it was downloaded; but where the team has one administrator, anybody can tell who agreed, and in a team of few who asked. Each who is told so can stop it, one time for a hold, since one member could else keep from a lawyer for good what a court asks for. The name of whoever stops it is told to those who are told of each step, and to the others only that it was stopped. Nothing keeps whoever is behind both acts from deactivating plain members before the file can be downloaded, or from keeping them out by such a link, so that none is left to stop it: who is put out is told nothing of the file, and notices only that they can't sign in.

What came from a person, or may tell who a source is, stays out of the file, and stays kept, locked: whatever names a source or something received by its id, a document that a person gave, and what was made from it. A source that somebody only named in their own words, as in a note, isn't found, and goes in, and no member is told of it. (Not built yet: that the page of the hold and the file say so.) Of a document for which nothing kept shows that no person gave it, what tells how it came stays out too. Inside the file the lawyer finds how many things stayed out, and nothing of what they are; of how many documents in it nobody recorded who gave them; that some things aren't in it that Civicsmith doesn't give out or can't read as they are kept; that what a project itself wrote of a source can be handed over by no member, so that a court may have to be told; and which files are gone, too large or in another part. Outside the file nobody is told how much there is, or whether anything stayed out: whoever asks and whoever agrees read only that the file may leave such things out. Who may see the hold can gather from a second part that there is much. Neither of the two sees on a screen what is in the file. The record keeps who asked, when and why, who agreed, who stopped it, and of each download the fingerprint of the file, which a member reads to the lawyer before telling the passphrase, since a file can be changed on its way. Why it was asked for can be removed for good; as confidential, only once the hold is released.

With each download of that file, every member who may see something of a source that stayed out, was a member just before it went, and wasn't told before, is told that a file was made for a lawyer, whoever asked and whoever agreed like any other. Each may hand what they may see of it to the lawyer themselves, in a locked file of their own, which they make with their password while the other can be downloaded, and can download from a day later on, for seven days. Nobody but that member is told that they were told, or made one, and they alone can stop it, but that stopping the other file, or releasing the hold, ends it. Once the other file's time is over, nobody else can end it but by the release. It has what they see as they download it, of what went while they were a member. What a project itself wrote of a source, and what no longer shows who could see it, is in nobody's.

A discarded message from the doorbell was every member's to see. So where one was cleared, or removed by a member, while the hold stood, every member who was one just before is told, and may hand it over. A member may know that there is a legal dispute, and nothing confidential of it. Whoever may not see the hold isn't told which dispute it is, what it is about, who placed the hold, when or why, or how much is locked, nor, but for those who are told of each step, who asked for the file or agreed to it. So their own file doesn't say on which day such a message went, since that would tell that the hold stood then; nor does it stop while whoever asked or agreed can't take part, since that would tell who they were. Whoever remembers when such a message went can still tell that a hold stood then.

Nobody opens a locked copy in Civicsmith in any other way."""
if NAMES_SAID: h=rep(h," (Not built yet: that the page of the hold and the file say so.)"," Whoever asks and whoever agrees read so before, and the lawyer in the file. (Not built yet: whoever removes something is asked whether it tells who a source is, and what they say does stays out.)")
s7=rep(body('7vkb7r'),"Of a hold that was released it still shows","Where its locked copies were asked for, it shows who asked, when and why, who agreed, who stopped it, and each download with the fingerprint of its file, and until when it stands so. Before either of the two acts it says that the file can be downloaded only a day after the agreement, that it may leave out a source's own records, that a source named only in somebody's own words may be named in it, and that a document which a person gave goes in where nobody recorded that; and never how much there is, or that there is nothing. It tells how the file, its fingerprint and the passphrase are brought to the lawyer, in the order that is safe. An administrator who may not see the hold reads the request by itself, and that they can't see which hold it is for. On the page of every hold each member finds their own files for a lawyer, which nobody else is shown or told of; and, where every member is told that a file for a lawyer is being made, from when to when it can be downloaded, and not who asked, why or for which dispute. Of a hold that was released it still shows")
s7=rep(s7,"Ask that the locked copies be taken out for a lawyer, with a reason (not built yet); Agree to that, as an administrator, with a password (not built yet);","Ask that the locked copies be taken out for a lawyer, with a reason; Agree to that, as an administrator who didn't ask, with a password; Stop that, as an administrator, or as whoever asked or placed the hold, or one time, as any member where every member is told of it; Download the file, as whoever asked, from a day after the agreement; Remove for good why it was asked for, with a ground and a password; Make a file of one's own for the lawyer, with a password, download it from a day later, and stop it;")
y=rep(body('y830vm'),"when whoever placed the hold asks, seeing none of them (not built yet);","when whoever placed the hold, or another member in their stead, asks, seeing none of them, or stop that;")
w=rep(body('0ww3af'),"are taken out for a lawyer (not built yet);","are taken out for a lawyer;\n- making a locked file of one's own for that lawyer, of what one may see of a source;")
m=rep(body('m99y27'),"in a locked file, where a litigation hold kept it (not built yet).","in a locked file of their own, where a litigation hold kept it after it was removed.")
dk=body('84qp3v')+" When a file is made for a lawyer, every member who was one just before the knock went is told because of such a copy, and may hand it over, as the rule on holds says."
l5=rep(body('5md28d'),"No screen, search, count or AI shows it, and no copy of the team carries it.","No screen, search, count or AI shows it, and no copy of the team carries it. A lawyer may be given it to read, in the file that two members take out together, or in that of a member who may see the source it came from.")
e=rep(body('yeq2a5'),"It has whoever placed the hold and every administrator told at each step.","It has whoever placed the hold and every administrator told at each step; and where no other administrator of long standing would notice, every member told that a file is being made, each of whom can stop it one time.")
e=rep(e,"who agreed, each download, and who stopped it.","who agreed, each download with the fingerprint of the file, and who stopped it.")
e=rep(e,"and makes for each who asks a locked file of their own, of what they may see.","and makes for each who asks a locked file of their own, of what they may see; of that it keeps, for that member alone, what they did.")
g=rep(body('91ph0h'),"Of a file that isn't whole it shows nothing.","Before it asks, it says what it can't protect against, first that whoever had the file before the lawyer could have changed the page itself, and how the lawyer compares the file's fingerprint, worked out by their own device, with the one that a member reads to them from Civicsmith. Of a file that isn't whole it shows nothing; of a file in it that was damaged in storage it says so, and shows the rest.")
fold('fold-hold.json',"how two members take a litigation hold's locked copies out for a lawyer, and how a member who may see a source hands their part over",
 "What was ruled is Bob's: items 1363, 1366 and 1424 (\"As recommended.\", \"As a newsroom does\", \"As recommended.\") and 1431 (\"Team members can know if there's a legal dispute, so long as no confidential information is exposed.\"). How it is built is the sessions', under Bob's delegation of technical questions, items 208 and 243.",
 [('5qbxm3',h,"Two members can take the copies out now; before, nobody could through Civicsmith. Every member is told where nobody else would notice, and nothing is told or given to who wasn't a member as it went.",['m99y27','84qp3v','0ww3af']),
  ('7vkb7r',s7,"The two acts weren't built, and the page said nothing of a stop, a download or a member's own file.",[]),
  ('y830vm',y,"By item 1424 an administrator can stop it too.",[]),
  ('0ww3af',w,"Two acts that ask for the password are built.",[]),
  ('m99y27',m,"A member's own file for a lawyer is built.",[]),
  ('84qp3v',dk,"By item 1431 every member may know of such a copy, though it tells them that there is a legal dispute.",[]),
  ('5md28d',l5,"Nobody read such a copy before; a lawyer may now.",[]),
  ('yeq2a5',e,"The fingerprint of each download, and what is kept of a member's own file, are new.",[]),
  ('91ph0h',g,"What the page says before it asks for the passphrase is new.",[])],
 {} if NAMES_SAID else {'5qbxm3':[{"package":"edge/words","asks":"Say that a source whom somebody only named in their own words, as in a note, isn't found and goes into the lawyer's file: in `counts.stayed_out` of src/words/lawyer-page.ts, `screen.hold.take-may-leave` of src/words/taking-screens.ts and `agree_to_locked_copies` of src/words/locked-copies.ts."}]})

# ---- a letter and a packet
v=on1411into('vkn739')
v=rep(v,"Before a letter is approved, its writer is shown each one that was found in it, and leaves it in or takes it out. A packet goes whole.","Whoever approves a letter is shown, each time, each one that was found in its words, in a stake printed with it, and in the name or web address by which its file calls a document, as far as they may see it. Nothing is chosen for them: they leave it in, or take it out, out of the words by changing the letter; a document whose name they take out is called \"a document\". It is asked of an office's street address and phone number too. What a document sent along says itself isn't looked through, and the page says so. A packet goes whole.")
v=rep(v," A letter and a packet leave out a document's name or web address that holds a home address or a phone number, and a letter's writer isn't shown the others in it.)",")")
t=on1411into('2scjq0')
t=rep(t,"Before a letter is approved its writer is shown each home address, phone number and email address found in it, in such a name too, and leaves it in or takes it out. A packet goes whole.","Whoever approves a letter is shown each home address, phone number and email address found in it, in such a name too, and leaves it in or takes it out. One whose name they took out, or weren't asked about as it is called now, the file calls \"a document\", and the page says which. A packet goes whole.")
t=rep(t,"(Not built yet: a letter and a packet still leave such a name or web address out, an office's too, and the member reads above the file which documents it doesn't call by their names. A case","(Not built yet: a case")
t=rep(t," In the file of a letter or a packet an email address in such a name isn't looked for, and is given.)",")")
z=rep(on1411('zs1b3b'),"a letter's writer is shown that, and may take it out. (Not built yet: such a name or address is still left out there, unless it was itself public.)","whoever approves a letter is shown that, and may take it out.")
r=body('wg6dga')+"""

A document that lists private persons with such a fact, and isn't known to have been public, is no exhibit of a letter or a filing, and the letter isn't approved while it is one. It is known by the heading of a table that the approver sees declared from the document, or by what a member said of a photo. A heading is a guess. So where it alone tells of such a list, and no value beneath it names a race, a sex or the like, whoever approves may say that the document lists nobody. Where values do, and the whole table surely holds figures by groups, they may say that these are figures, and no list of people. Each is asked at each approval, with why, and kept with their name. Any other counts as a list, and its figures go in the letter's own words. Each owner of the project who sees what tells of such a list has a To-do on an approved letter that carries one, unless an approver said so of all that this owner sees there. A list whose values are codes or ages may so go out on a named member's word. Nothing tells of a table that the approver may not see. A packet for the team's lawyer carries its documents whole. (Not built yet: the headings of tables aren't read for this, so only a photo that a member marked is known. Any other such list can go out; whoever approves reads that Civicsmith doesn't look for one in a table, and not to send one along unless it was public.)"""
ls=rep(on1411('6mfsp9'),"No finding rests on it alone, and a standard beside it isn't counted as other evidence.","No finding rests on it alone, and a standard beside it isn't counted as other evidence. Nor is it an exhibit of a letter or a filing; a packet for the team's lawyer carries it whole.")
fk=rep(body('k53axc'),"how a sentence stands to what it cites","how a sentence stands to what it cites, whether a document reads as a list of people by race and the like")
pk=rep(body('1x7a5m'),"What a packet must disclose, its stamp, Civicsmith's own statement in it and whether a member's words accuse, it asks of `slice/filings`.","What a packet must disclose, its stamp, Civicsmith's own statement in it, and whether its words say a small number of people, it asks of `slice/filing-facts`; whether a member's words accuse, of `slice/filings`.")
q=rep(body('rh116q')," (Not built yet: a list sent whole as an exhibit of a letter, and a packet's own words, aren't looked at.)"," So is a number in a document that is sent along.")
q=rep(q,"It holds nothing back, and where no owner sees the count nobody is told.\n","""It holds nothing back, and where no owner sees the count nobody is told.

It is the same with what the team says itself in a packet for its lawyer: why it was made, a theory and its remedy, and a briefing. Nothing there says what a number counts, so each from one to nine is held to everything that the packet is about, and one that counts something else is refused too. It is asked of whoever makes the packet, and again of whoever takes its file out, by what each of them sees. One who doesn't see the count makes it or takes it out, and is told nothing. Each owner of the project who does see it has a To-do, until the next version, until somebody has taken the file out, or until they say that it is done; they can't take that file out themselves. The packet's documents go whole.
""")
o=rep(body('wh5t51'),"unless they say that an office or an official broke a rule.","unless they say that an office or an official broke a rule. In an English letter a sentence that only asks somebody for something, as \"We ask ...\" or \"Please ...\", is no statement of fact either, and nothing has to bear it out.")
a=rep(body('v0sc9r'),"Whoever approves an English letter is asked about each statement of fact with a figure","Whoever approves an English letter is asked about each statement of fact, and each sentence that only asks for something, with a figure")
x=rep(body('xqks2a'),"- On approval, the in-band stamp line.","""- With the letter, before it is approved: what stands in the way; each address, phone number and email address that was found in it, and whether it stays; and each exhibit that reads as a list of people, by what, and whether it is none, with why. Nothing is chosen for the member.
- Beside an approval: which documents the file calls only "a document", and which exhibits were said to be no lists of people, by whom and why.
- On approval, the in-band stamp line.""")
fold('fold-letter.json',"what whoever approves a letter is shown of addresses, phone numbers and email addresses in it and of an exhibit that lists people, and what a packet's own words may say",
 "That a letter and a packet aren't published is Bob's, item 1405. "+SESS.replace("none of it","nothing else of it"),
 [('vkn739',v,"A letter's approver wasn't shown such a detail, and a document's name that held one was left out unasked. Written on the text of items 1402, 1405 and 1411.",[]),
  ('2scjq0',t,"The file of a letter or a packet left such a name out, whoever it was of. Written on the text of item 1411.",[]),
  ('zs1b3b',z,"As of a document's name with an address in it. Written on the text of item 1411.",[]),
  ('wg6dga',r,"A list of people by race that nobody knew to have been public could go out whole with a letter.",['6mfsp9']),
  ('6mfsp9',ls,"It said nothing of a letter's exhibit. Written on the text of item 1411.",[]),
  ('k53axc',fk,"The package judges one thing more.",[]),
  ('1x7a5m',pk,"Most of this it asks of the package that was split off since, and one thing more.",[]),
  ('rh116q',q,"A packet's own words could say a small number that a letter may not.",[]),
  ('wh5t51',o,"\"We ask that ...\" was told as a fact that nothing bears out.",[]),
  ('v0sc9r',a,"A figure in such a sentence is asked about all the same.",[]),
  ('xqks2a',x,"The entry said nothing of what the page asks before an approval.",['vkn739','wg6dga'])])

# ---- whose a paper is
c=rep(onP1('vs0tsj'),"that the office wrote, sent or signed it. It is dated after the act.","that the office wrote, sent or signed it. Words of it that hold nothing but a day don't tell that, nor do words found to name neither the office nor whoever held it on the day the document was made, as far as papers open to the whole team tell who did. One word of a name is enough, and where it can't be told, the words count. What another paper says of the document doesn't tell it. It is dated after the act.")
k=rep(onP1('s9p9w3'),"is asked each time the event's page is read, and isn't kept.","is asked each time the event's page is read, and isn't kept. Whether the words cited for the office that wrote, sent or signed a document name that office or whoever held it then is asked in the same way each time a cure by that document is read.")
fold('fold-cure.json',"by which words a document is an office's own, where it shows an act undone",SESS,
 [('vs0tsj',c,"A paper counted as the office's own by words that gave a day alone, or named somebody else. Written on the text of item 1428.",[]),
  ('s9p9w3',k,"The same question is asked of one more thing. Written on the text of item 1428.",[])])

# ---- two screens
n=rep(body('cyhzyr'),"- To whoever sees no more of the act than what was withdrawn as recorded by mistake:","""- A question in which this member may agree to a paper, standing open, with a word that another member's look is wanted; and of a rule that is withheld from them nothing of it.
- Where the act's event was withdrawn for its reader: that it was, with the way to the event; in place of an outcome or a day, that it isn't told since the event was withdrawn; and that no escalation can be opened, declined or ended since then. It reads alike whether or not something else is hidden.
- Where what put the breach right can't be linked, since the record doesn't tell whose the document is or which of two acts came first: what to record, and the way to the office's timeline.
- To whoever sees no more of the act than what was withdrawn as recorded by mistake:""")
p=rep(body('pp80yv'),"it tells that something is withheld, and no outcome, reading or history.","it tells that something is withheld, or, where the act's event was withdrawn for them, that it was; and no outcome, reading or history.")
d=rep(body('a91wgz'),"- The links it carries grouped,","""- Of what cites it, questions alone, with a word that an act in Matter, a case or a letter may rest on it too.
- After a removal that a litigation hold stopped, the holds that the reader may see on the projects the document is limited to, by who placed each, and never that there are others.
- The links it carries grouped,""")
fold('fold-screens.json',"what the pages of an act and of a document say of a withdrawn event, of a paper that waits for a second look, and of a hold",SESS,
 [('cyhzyr',n,"Of an act whose event was withdrawn the page said \"withheld\", and a question that waited for a member stood folded.",[]),
  ('pp80yv',p,"As on Matter.",[]),
  ('a91wgz',d,"The page listed questions as if nothing else could rest on the document, and named no hold where one stopped a removal.",[])])
