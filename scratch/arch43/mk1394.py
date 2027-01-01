import json,subprocess
S="/tmp/claude-0/s/010082416878/scratchpad/f/"
OLD={}
for f in "accuse2 case rest withdrawn cure b2".split():
    for o in json.load(open(f"{S}f1392/fold-{f}.json"))['ops']:
        if o['op']=='edit' and 'body' in o: OLD[o['key']]=o['body']
        if o.get('ref')=='event': OLD['EVENT']=o['body']
        if o.get('ref')=='office': OLD['OFFICE']=o['body']
SRC="docs/harvest/HARVEST-MAP.md"; LOC="§6 item 1394"
def cur(k):
    if k in OLD: return OLD[k]
    d=json.loads(subprocess.run(["node","tools/canon/cli/canon.mjs","show",k,"--json"],capture_output=True,text=True).stdout)
    return [e for e in d if e['key']==k][0]['body']
def src(k): return {"op":"source","key":k,"document":SRC,"locator":LOC}
def edit(k,note,*reps,key=None):
    b=cur(k)
    for a,c in reps:
        if a is None: b=b.rstrip()+c
        else:
            assert b.count(a)==1,(k,a,b.count(a)); b=b.replace(a,c)
    k=key or k
    return [{"op":"edit","key":k,"body":b,"note":note+" (item 1394)"},src(k)]
def see(a,b,note=None): return {"op":"link","src":a,"rel":"see","dst":b}
TAIL=", as built in the pull request of that item. Technical readings of sessions under Bob's delegation; none of it his words."
def out(name,what,ops):
    json.dump({"reason":"Harvest map §6 item 1394: "+what+TAIL,"source":SRC+" "+LOC,"ops":ops},open(f"{S}f1394/{name}.json","w"),ensure_ascii=False,indent=1)

# ---- figures
out("fold-figures","a figure typed into a calculation is held against the passage cited for it, what a case and a letter make of one that wasn't found, and a duty matched to a payment whose amount wasn't found",
 edit("s9p9w3","A figure typed into a calculation was shown beside its passage as if the passage said so, and a duty was met by a payment whose amount wasn't in its paper. What a case says of such figures is built, and isn't called unbuilt any more.",
  ("or a figure of money with its year, the text","a figure of money with its year, or a figure typed into a calculation, as an input, as a threshold's value or as what a workbook's cells are tied to, with its period where one is given, the text"),
  ("or that can't be told. Of a date of an action","or that can't be told. Of a figure it is asked once, as the figure is entered; one typed into a calculation before this was asked reads that it can't be told. Of a date of an action"),
  ("and of a year only where the passage says another. (Not built yet: nothing of this is said beside a figure that was read from another figure, one in what Find lists, one by which an objective is judged, or one that a calculation in a case counts.)",
   "and of a year only where the passage says another. The unit isn't judged: 30 is found in \"30 days\", and a percentage is never told to be found. (Not built yet: nothing of this is said beside a figure that was read from another figure, but in a case as said below; nor beside one in what Find lists, or one by which an objective is judged.)"),
  ("No sentence of fact can rest on that amount there.","""No sentence of fact can rest on that amount there.

A case says the same beneath each figure that a calculation in it lists, of its amount and of its year or day: that what wasn't found is what a member entered, and, where it can't be told, that it isn't known. It does so of a figure that was read from another one too, where both give the same. Of a row of a table it says nothing, and of each input it lists the first hundred figures alone.

A result that counts a figure which wasn't found as entered, itself or through another calculation, is no fact that the record shows. The calculation's own page says so, and so does a harm, a success or a row of a determination whose figure comes from it; a list of calculations doesn't. The calculation may be published, with that said beside it. No sentence of fact and no claim in a case, and no sentence of fact in a letter, can rest on it. A letter begun from the record gives no amount of a harm that wasn't found, or that rests on one that wasn't: it says whom the harm reached. A sentence that says only that a member entered the amount, or that it wasn't found in the words cited, is the team's own word, and may stand. An input left out because another state of the same figure counts is no part of the result. (Not built yet: a claim that gives a count under a hundred from such a result isn't refused, and the owner is told of it.)"""),
  ("An amount or a limit that its passage was found","""A duty matched to a payment whose amount its passage was found not to have, or that was read from such a figure, is not due yet until it is due, and undetermined after that, with that reason, unless a calculation shows that it was met in time. Nothing calls it late meanwhile. Where the payment itself is still to come, the duty stands as without it. Where it can't be told whether the passage has the amount, the payment counts. Civicsmith doesn't compare the sum paid with the sum owed.

An amount or a limit that its passage was found"""),
 )+[see("rqr2w3","s9p9w3"),see("s9p9w3","kqg8pf")])

# ---- told
new={"op":"add","ref":"told","parent":"9q422r","kind":"rule","standing":"settled",
 "title":"The other owners of the project are told once of a withdrawal, as news",
 "body":"When an owner withdraws an edition, or several, every other owner of the project is told once, as news: who withdrew which editions, when, and the reason published. Nothing is asked of them, and the news goes once a later edition is published. That an edition was deleted on a court's order isn't told to them in this way; the signed docket entry says it."}
out("fold-told","who is told of a published outcome that is over, of a withdrawal, of a litigation hold, of a paper that waits for a second member, and of a document that was removed for good; and what a letter of thanks says once a cure can't be told",
 edit("ar00xf","Nobody was told that an edition states an outcome which the team itself stands by no longer.",
  (None,"""

So it is where the newest edition that stands states an outcome that the team stands by no longer: a breach that the evidence doesn't show any more, a cure whose link was ended or that doesn't show the breach put right any more, a harm since said not to be addressed, a success that only the team's own acts show, or a harm or a success that was replaced. The docket owes a word of it. The owners read which outcome it is, by the words of the published edition, why it is over, and where the act is, and that they can say so on the docket, publish a next edition or withdraw. Until they do, nothing in public says it. Where the record doesn't keep since when it is over, the edition's own day is given.

Nothing is told to be over while it can't be told how the rule comes out, nor because a paper is gone for good or an event was withdrawn as a mistake. An owner who can't see all that an outcome rests on reads that it is over, and not why. Where it holds again only by a paper that they can't see, they go on reading that it is over. Where an owner can't see one of the edition's outcomes at all, they read of that one alone that it couldn't be looked for, whether it is over or not, and are told of the others."""))
 +[new,src("@told"),see("@told","4b2epr"),see("@told","evhzgm"),see("@told","kmjrr7")]
 +edit("zvg7vw","What was told of a hold didn't say which hold it was.",
  (None," What whoever placed a hold and the administrators read about it, or about a threat that a hold is still to be placed for, gives its project and the name of the action or the case, where they may see these. To anybody else of them it says neither. Of several holds that one removal reached, the first that they may see gives the name."))
 +edit("d5kpaf","The address of a document that was removed for good read as one that never was, also to whoever had seen the document.",
  ("A gap in history with no tombstone remains a violation.","""A gap in history with no tombstone remains a violation.

Whoever could see a document that was removed for good is told so at its address, and in a question that cites a passage of it: who removed it, when, and on which kind of ground. They aren't told the reason, the order or a hold there. To anybody else it reads as an id that never was. A passage taken back from a question before, and a question about the document itself, don't say that it was removed."""))
 +edit("g7b99s","The day was asked only as the word was given, so a word stood whose paper turned out to be younger; and nobody was told that a word waits for them.",
  ("is refused. Where whoever says it brought","is refused. That is asked again whenever the word is agreed to, read or used. So where the paper's own day is given later, or is changed, a word whose day can't be counts for nothing and says so, and counts again once the day is put right. A paper whose own day is known only by its month or year makes no word fall for that. An edition already published isn't changed. Where whoever says it brought"),
  ("and a second member has looked at the paper and agrees. Where an office","and a second member has looked at the paper and agrees. Each member who may agree is asked to, until one does, the word is taken back, or its day can't be. Where an office"))
 +edit("kcwkwe","A letter of thanks said that the office had only promised, once the event behind the cure was withdrawn, which was untrue of the office.",
  (None," Where the record can't tell any more whether a cure put the act right, and nothing else shows what the thanks are for, nothing is said of what they are for, and never that the fix was only promised. A letter already sent stays as it was.")))

# ---- case
num={"op":"add","ref":"number","parent":"vw8xk2","kind":"rule","standing":"settled",
 "title":"The number of a thing before a month is no day",
 "body":"In \"Resolution 14 of December 2026\" the 14 is the resolution's number. Where a number before a month belongs to a resolution, a section, an item, a page or the like, it gives no day; the month and its year stand. So it is in documents, and in the sentences of a case, in Civicsmith and in the checker that anybody can run.\n\nIt is told by a list of words, held for English alone so far. A name that isn't on the list still gives a day, as in \"Bus 3 May 2026\". And \"Order 14 December 2026\" gives none, though somebody may have meant the date."}
out("fold-case","what the owners read of an outcome that a case leaves out, by which reading an undoing has its day, a copy that nobody vouched for, which word of a sentence is refused, the number of a thing that is no day, and what a document with no title is called",
 edit("c4q48b","The owner read one sentence that joined seven causes, and nobody else read any. And a copy that no member vouched for no longer keeps an undoing out.",
  ("and the owner is told.","""and the owner is told. That no member has vouched for the team's copy of that document keeps nothing out: the case says how the copy came in, and an owner who may vouch for it is told that they can.

Of each outcome carried to an edition and left out of it, the owners read the one cause to see to first, what to do, and where the act or the document is. Any other cause is told once that one is seen to. An owner who may not see what the cause rests on reads only that the case, as it stands, can't state it. Where the record alone shows that no case could state it, whoever may see the outcome reads the cause beside the act too."""))
 +edit("vs0tsj","A day first read from a line that doesn't give it kept an undoing out of every case, though another reading gave it.",
  ("never as \"followed\".","never as \"followed\". Where members read its day from several places, the one whose words give that day and no other is taken as the document is linked. A cure linked before by words that don't give the day goes by another reading of the same document that does, where the event that shows whose the document is rests on it. Civicsmith takes no day that nobody entered."))
 +edit("x4f8n3","The refusal didn't say which word it was for; and a true day was refused where the document writes it in an older form.",
  (None,"""

An owner is told which word, name, number or day stands in nothing that the case gives for the sentence, one at a time for each sentence, and what to do. It is said alike whether or not the team holds a paper that has the word. Nobody outside the team is told which word it is.

The day that a document gives of itself bears out a sentence however the document writes it, such as "this 14th day of December, 2026", where the case states that day of a document by which a rule was judged or an act is shown undone. A day that a machine alone read bears out none.

What is asked shows nothing that happened: the questions that a determination leaves open, and those of a rule's list, bear out no fact and no opinion in a case. A sentence given as a question may ask them again. The words of the rule that such a question quotes still bear a sentence out."""))
 +edit("1g7jyk","Words that the rule doesn't have were refused only by the checks, and not named.",
  ("changes no outcome. Where the case doesn't tell","changes no outcome. Words said to be open that don't stand in the norm as the case gives it are refused as they are entered, and named. Where the draft doesn't give the norm's whole words yet, the checks tell it before anybody signs. Where the case doesn't tell"))
 +[num,src("@number"),see("@number","s9p9w3"),see("@number","x4f8n3"),{"op":"link","src":"@number","rel":"because","dst":"8ghvb1"}]
 +edit("bas156","Several documents with no title read alike on the page.",
  ("- Each unresolved record contradiction,","- A document with no title by the address that the case gives of it, and the day on which the team took it in; where the case gives no address, that it has no title.\n- Each unresolved record contradiction,")))

# ---- docket
out("fold-docket","what a public docket entry says of the file it carries and of a filing made as contesting, how that file is saved, and a better copy on a filing",
 edit("8z96g9","An entry said nothing of what kind of file a reader would download.",
  ("with its origin. Checks","with its origin. An entry that carries a file says what kind of file it is, as read in the bytes of the very file that goes, and never by its name; where the bytes don't tell, its page says that the entry doesn't say. Where the file can't be read just then, the entry isn't prepared, and the owner is told to try again. The size isn't given. Checks"))
 +edit("8ja28f","The docket didn't say that the team had filed a response or a statement as contesting the edition.",
  (None," Where the member who filed a response or a statement said that it contests the edition, its public entry says that the team filed it so. That is the team's word, and not Civicsmith's judgement. Of a reaction elsewhere nothing of it is said in public."))
 +edit("3tzrdt","A reader saved a docket's file by a name that said nothing of what it is.",
  (None," So the file that a docket entry carries is saved by the case, the entry's number and the ending of the kind that was read in its bytes, and with no ending where the entry gives no kind. It is only downloaded, and never shown in the page."))
 +edit("yq4kcs","A wrong redacted copy on a filing couldn't be put right by a better one.",
  (None," On a filing that may rest on a redacted copy, a better one of the same original can take the place of the one chosen before, as long as everybody who sees the filing can see that copy, and no entry of the filing is being signed or stands. Of a response only what its sender sent can stand there. An entry already signed keeps the copy that it was signed with."))
 +[see("8z96g9","hwqetm"),see("3tzrdt","8z96g9")])

# ---- the entry that item 1392 adds: its key is known only once that is folded
k="KEY-OF-THE-EVENT-ENTRY-OF-1392"
out("fold-event","what a member who withdrew an event reads of an outcome that goes by it",
 edit("EVENT","Whether an outcome can be carried into a case no longer tells of a paper that the member can't see.",
  ("(Not built yet: whether an outcome can be carried into a case, and a determination of the act made since, can still tell them that a paper which they can't see holds the event.)",
   "A harm addressed or a cure that goes by the event reads to them as one that doesn't hold, and they can't carry it into a case, whether or not a paper that they can't see still holds the event. One carried only since the withdrawal isn't told them. What a case itself states goes by the whole record, the same for whoever prepares it. (Not built yet: a determination of the act made since can still tell them that a paper which they can't see holds the event.)"),key=k)+[see(k,"c4q48b")])

# ---- what goes because a document went; a case that only another project's paper moved
out("fold-hold","what is removed because a document was goes the way that the document went, for a text that quotes several things too, and a case's owners hear of no movement that only another project's paper made",
 edit("5qbxm3","Words made from a document could stay locked after it was destroyed, or stay in a letter while a hold covered the letter; and the evidence in a reviewers' copy went with no locked copy.",
  ("What is removed because a document was goes the way that the document went.","What is removed because a document was goes the way that the document went, whatever hold covers the text that it stands in. So do an AI's words made from it, members' notes on a re-evaluation, and a passage of it in a letter, sent or not. A letter, a prepared case, or the evidence drawn into a draft's copy for reviewers may quote several things that went. It is destroyed where any of them is known to have been, and else locked as one that was locked. Where it can't be told how they went, nothing is destroyed for it while a hold stands, and a locked copy stays. A document that only stands behind what is quoted, as the original of a redacted copy, destroys no such text."))
 +edit("5md28d","The evidence of a reviewers' copy is locked and destroyed as a prepared case's text is.",
  ("The locked text of a prepared case goes for good too, once anything that it quotes is destroyed.","The locked text of a prepared case goes for good too, once anything that it quotes is destroyed, and so does the locked evidence of a draft's copy for reviewers; each is looked at once a day for it. Where nothing tells which thing it quotes went, or on what ground, it stays until the last hold has ended."))
 +edit("4v8k5m","Two things still told every owner that a finding had moved though only another project's paper did it.",
  (None," Nor is a cause told where a member looked again at what only such a paper did, or where a connection that the project's own papers don't have was moved by a further paper that the case doesn't carry and that not all the project may see. The case is judged again, and stands where it comes out alike.")))

# ---- what a member asked, in a letter
out("fold-doubt","what a member asked bears out no statement of fact in a letter",
 edit("33kt9c","In a letter a question could show as a fact what it only asks; in a case it couldn't.",
  (None,"""

What a member asked shows nothing that happened. The question of a finding or a calculation, a calculation's terms, what a determination still waits on, a note beside a rule whose outcome isn't known, and why the size of a harm isn't known bear out no statement of fact. So "Were 90,000 permits given?" doesn't show that 90,000 permits were given, and such a sentence is pointed out as in nothing that it cites. A sentence that isn't stated as fact, such as a question, may say it again. A letter begun from the record states what is still open as a question."""))
 +[see("33kt9c","3f3twv"),see("33kt9c","wh5t51"),see("x4f8n3","3f3twv")])

# ---- names and addresses outside the team; a session's decision, until Bob answers
name={"op":"add","ref":"name","parent":"vsa5rk","kind":"rule","standing":"provisional",
 "title":"A document's name or web address in which a street address or a telephone number stands isn't given outside the team, unless it was itself public",
 "body":"""A file can be called "Complaint 412 Elm Street.pdf", and a web address can hold the same. In a case, a docket entry, a letter and a counsel packet, a file's name or a document's web address in which a street address or a telephone number stands isn't given, unless that name or address was itself public. That the document was public says nothing of a name that somebody gave its file.

Of such a web address, a case and a docket entry give the site alone, and say that the rest isn't given, and why. So it is of the address of its copy in a public archive, which holds the same. It is given whole where a member says that anybody can get the document there. In a case an address that the draft names as an office's stands. Where somebody typed in their own words where a docket's document came from, that stays, and the owner who signs is told what was found in it.

The file of a letter or of a packet gives the document's web address in place of its name where that may stand, else "a document", or in a packet its id, and says nothing of what was left out. Above it the member reads which documents it doesn't call by their names, and why, and can describe one in their own words. A letter has no place to say that an address is an office's, so an office's is left out there too.

A program looks for these, however the words are parted or run together. A street with no street word, as in "1423 Broadway", is found only where Civicsmith holds the list of that town's addresses. It can miss one, and can leave out a harmless one."""}
out("fold-names","a document's name or web address in which a street address or a telephone number stands isn't given outside the team. That a web address is cut, in a case and on a docket, is decided by a session while Bob is away, and is provisional until he answers the question qrw2wda6x",
 [name,src("@name"),see("@name","vkn739"),see("@name","vdyj3p"),see("@name","bas156")]
 +edit("OFFICE","A letter and a packet printed a file's name that a case leaves out.",
  (" (Not built yet: a file's name that holds somebody's home address or telephone number stands there, though a case leaves it out.)"," A name or an address in which a street address or a telephone number stands isn't given there, unless it was itself public."),key="KEY-OF-THE-OFFICE-ENTRY-OF-1392"))
