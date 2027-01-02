import json,os
B=os.path.dirname(os.path.abspath(__file__))+'/'
SRC='docs/harvest/HARVEST-MAP.md'
def body(k):
    return '\n'.join(l[4:] if l.startswith('  | ') else '' for l in open(B+'now/'+k+'.txt').read().split('\n') if l.startswith('  |')).strip()
def rep(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:70]); return t.replace(a,b)
TAIL=", as built in the pull request of that item. Technical readings of sessions under Bob's delegation; none of it his words."
def fold(f,reason,owes,entries,tail=TAIL,source="§6 item 1426"):
    ops=[]
    for k,t,note,links,srcs in entries:
        ops.append({"op":"edit","key":k,"body":t,"note":note+" (item 1426)"})
        ops+=[{"op":"source","key":k,"document":SRC,"locator":"§6 item "+s} for s in srcs]
        ops+=[{"op":"link","src":k,"rel":"see","dst":d} for d in links]
    json.dump({"reason":"Harvest map §6 item 1426: "+reason+tail,"source":SRC+" "+source,"owes":owes,"ops":ops},open(B+f,'w'),ensure_ascii=False,indent=1)

c=body('c93069')+"""

A published case is public, so an AI may read it as any stranger does, also where its question, or a document that it names or quotes, is limited to a project that says "no AI". That document itself stays closed. Nothing beside what the public page says tells an AI of such a limit, and it gets no draft and no later version that isn't published. Only the team's own setting keeps a published case from AI. (Not built yet: an AI reaches a published case only as it drafts a case's account or reads what a document says, and in no other work, such as a plain question or a check. A case that another team published is withheld from it a page at a time, where the page names a document that it may not have. And a document that the whole team may read isn't handed to it where the reading was asked for a question limited to a project that says "no AI".)"""
fold('fold-no-ai.json',"an AI reads a published case as any stranger does (item 1421)",
 {"c93069":[
  {"package":"app/plane","asks":"A member's plain question and a check reach the team's published cases, a few parts at a time and with the edition named; and a document that the whole team may read is handed over for a reading also where the question is limited to a project that says \"no AI\", as long as nothing of that question goes along (handOverJudge, READING_WORK)."},
  {"package":"slice/public-read","asks":"A published case's words can be read a few parts at a time by the assistant, each with its place and the edition it is of."},
  {"package":"slice/assistant","asks":"Where such a document can't be handed over without something of the question going along, the refusal says that the question's project is kept from AI and that the document by itself may be read."},
  {"package":"ui/ai","asks":"A sentence that rests on a published case leads to it and names its edition."},
  {"package":"ui/feed","asks":"Where such a request can't be handed to the assistant, the member reads that the question's project is kept from AI and that the document by itself may be read."}]},
 [('c93069',c,"Bob said that the assistant may use a published case unless it is marked otherwise; the entry didn't speak of one, and the code withheld it where it named anything closed",['hjk254'],['1421','1426'])],
 ", by Bob's ruling in item 1421 and sessions' readings of it, for him to overturn, as built in the pull request of item 1426.","§6 items 1421 and 1426")

b=body('b7szx9')
b=rep(b,"a day of the paper's own, or else a meeting's, which is told as a meeting's.","a day of the paper's own, or else a meeting's, which is told as a meeting's. It may be one that nobody cited: the day that the reader of an agenda, of minutes or of a staff report found, where the head of the text, as the file shows it, gives it. Of a paper some of whose text is kept inside the team that one isn't told.")
b=rep(b,"It says how many pages were read, of how many papers, and what it knows of those that weren't;","It says how many pages were read, of how many papers, and what it knows of those that weren't. Where none was read it says what the search came to: where words were searched for and no page was found, that nothing was found in the text that was searched; else that no page was read. Either way it says that this doesn't show that there is nothing. It tells too,")
b=rep(b,"It tells too, and where the question asks for what holds now or came last, of how many of the papers no one day is known.","Where the question asks for what holds now or came last, it says of how many of the papers no one day is known.")
b=rep(b,"\"Nothing\" is said only of what was read, and a line beneath it says","\"Nothing\" is said only of what was read or searched. Where nothing that was read answers, a line beneath says")
b=rep(b,"A recipe that has a fault, or that the program can't carry out, isn't proposed.","A recipe that has a fault, or that the program can't carry out, isn't proposed. Where an AI puts the conditions under an \"or\" or a \"not\" of its own, or says one of these beside them, the recipe goes back, and isn't carried out as though all of them had to hold. (Not built yet: where it says so in a field of a name that the program doesn't know, such as \"match one\", that is taken for a mere wrapping.)")
b=rep(b,"\n\nA rule beside the record, a table's recipe,","\n\nIn every one of these jobs that shows an AI a paper's sentences, each row of a table in the paper is a sentence of its own, so that it can be named alone, where two lines running show that they are rows: by a tab or a bar between cells, by an amount, a share, figures or a day at the end, or by a day at the beginning. A line that leads on to the next, or that one takes back, stays with it. (Not built yet: rows of words alone, rows with one plain number, and a table of which every row wraps stay joined; and of a table in a Word document each cell is a sentence of its own.)\n\nA rule beside the record, a table's recipe,")
b=rep(b," One that another gives differently says which, or that one of several does. Those that the AI says another sentence here replaces or repeats stand last, beneath a line that says that the AI set them apart. None that differs from another, or that may change another, is among them, and never all."," One that the AI says another gives differently says which, or that one of several does. It is told as a fact only where the program proves that the two give different amounts of money or different days, and then says no more than that; everywhere else it is told as the AI's word. So is one sentence that the AI says gives a thing in two ways. That holds too where another sentence of the answer had to be held back.")
b=rep(b," The AI says which sentences answer, and whether they give all of what was asked, some or none of it."," The AI says, for each thing that is asked, which sentences answer it and whether they give all of it, and which others these are to be read with; the program works out how far the answer goes. Where every part has its sentences, the member is told that the AI found them, and that it may have missed one. Those that answer stand first, by the parts of the question, each with what is to be read with it beneath. Beyond eight the rest folds, with their number. A part that isn't answered wholly is named in the question's own words, or a line says that the AI didn't say which. A sentence that the AI says another one wholly changed stands beneath that one.")
b=rep(b,"A member sees such words marked as the AI's own.","A member sees such words marked as the AI's own. The pages beside those on which a sentence was named are read first, then those by an AI's other words. The sentences named then are the answer, and those named before and not again fold at the end, as named at first. But one that differed from a sentence named again still answers beside it, unless the AI puts it beneath one that answers.")
fold('fold-answering.json',"how an answer from the record goes by the parts of the question and says whose word a mark is, rows of a table, a paper's day that nobody cited, conditions of which one is enough, and what is said where no page was read",
 {"b7szx9":[]},
 [('b7szx9',b,"Rows of about equal length reached an AI as one sentence; a paper's day was told only once somebody had cited the paper; that sentences differ read as a fact though it was the AI's word; how far an answer goes was the AI's word alone; an \"or\" could be carried out as \"and\"; and a member whose search found no page read only that it wasn't settled how far the question was answered",['f49wsh'],['1426'])])

l=rep(body('59mdhw'),"for everyone together or for each member.","for everyone together or for each member. Of a member's own account that is lent to nobody it isn't asked which of the two is meant: the limit counts all use of it, and takes the place of an earlier one of the same kind that counted each member. Since no work is begun that what is left has no room for, an account may stop a little before its limit. What is told then is that the limit leaves no room, and not that it was reached.")
k=rep(body('jg6v82'),"and exactly what the sealed results bundle would hold before it is sent or kept.","and exactly what the sealed results bundle would hold before it is sent or kept. Whether an AI takes a key is said as it is added, and can't be changed. Only of one that does is it told, before a test, what its key could do.")
q=rep(body('qg3bg3'),"and after it the actual cost.","and after it the actual cost. An estimate, and what an AI typically costs, is told to the cent, or below one unit of the currency to two digits that count; where both ends of a range read alike, one of them stands. What was spent, limits and prices keep every digit.")
fold('fold-accounts.json',"how limits, estimates and keys are told on the AI pages",
 {"59mdhw":[],"jg6v82":[],"qg3bg3":[]},
 [('59mdhw',l,"A member was asked whose use counts on an account that they alone use, and an account near its limit was told as having reached it",[],['1426']),
  ('jg6v82',k,"The test asked again whether an AI takes a key, where that had been said for good, and told what a key could do where there is none",[],['1426']),
  ('qg3bg3',q,"An estimate was told to six places behind the point",[],['1426'])])
for n,x in (('c93069',c),('b7szx9',b),('59mdhw',l),('jg6v82',k),('qg3bg3',q)): print(n,len(x))

d=rep(body('24z7dk'),"A doubt that the program can't prove changes nothing, sends nothing back and isn't shown to a member.","A doubt that the program can't prove changes nothing, sends nothing back and isn't shown to a member. What an AI itself marks, such as that two sentences or one alone give a thing in two ways, is no such doubt: where the program can prove it neither right nor wrong it isn't sent back, and a member is shown it as what the AI says.")
fold('fold-doubt.json',"an AI's own mark that the program can't prove is shown as the AI's word",{"24z7dk":[]},
 [('24z7dk',d,"A mark that one sentence gives a thing in two ways went back to the AI though nothing proved it wrong, and the entry could be read as forbidding to show such a mark at all",[],['1426'])],
 ", as built in the pull request of that item. A session's reading of this entry, under Bob's delegation; none of it his words, and he is told.")
print('24z7dk',len(d))
