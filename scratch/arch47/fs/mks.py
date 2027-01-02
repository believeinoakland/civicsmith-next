# Makes the folds of landing S. Each place replaced has to be found once, or this stops. Run again after any entry changed:
# put `canon show <key> --full` into now/ first. None of these entries is changed by the drafts of P1, f1411, P2 or 1426.
import json,os
B=os.path.dirname(os.path.abspath(__file__))+'/'; NUMBER='1434'
# By claude/sm-b35-s 43f1b0c2e1. ASIDE_BARS: whether open.md, 1 is mended (what was turned down isn't suggested again, also by a
# run that isn't told of it). False writes it as not built and asks it of two packages. CLASS_APART: whether open.md, 2 is mended
# (passing a place over ends only the flags of the kinds that the member was shown). Set each to what the landed head has.
ASIDE_BARS=False
CLASS_APART=False
def body(k):
    return '\n'.join(l[4:] if l.startswith('  | ') else '' for l in open(B+'now/'+k+'.txt').read().split('\n') if l.startswith('  |')).strip()
MAP='docs/harvest/HARVEST-MAP.md'
SESS="Technical readings of sessions under Bob's delegation; none of it his words."
def rep(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:80]); return t.replace(a,b)
def fold(f,reason,tail,entries,owes={},new=()):
    ops=[]
    for ref,parent,title,text,why,note,links in new:
        ops+=[{"op":"add","ref":ref,"parent":parent,"kind":"rule","standing":"settled","title":title,"body":text,"why":why,"note":note+" (item "+NUMBER+")"},
              {"op":"source","key":"@"+ref,"document":MAP,"locator":"§6 item 1423"},{"op":"source","key":"@"+ref,"document":MAP,"locator":"§6 item "+NUMBER}]
        ops+=[{"op":"link","src":"@"+ref,"rel":"see","dst":d,"note":n} for d,n in links]
    for k,t,note,links in entries:
        ops+=[{"op":"edit","key":k,"body":t,"note":note+" (item "+NUMBER+")"},{"op":"source","key":k,"document":MAP,"locator":"§6 item "+NUMBER}]
        ops+=[{"op":"link","src":k,"rel":"see","dst":d} for d in links]
        print(f,k,len(t))
    keys=['@'+n[0] for n in new]+[k for k,*_ in entries]
    json.dump({"reason":"Harvest map §6 item "+NUMBER+": "+reason+", as built in the pull request of that item. "+tail,"source":MAP+" §6 item "+NUMBER,"owes":{k:owes.get(k,[]) for k in keys},"ops":ops},open(B+f,'w'),ensure_ascii=False,indent=1)

# ---- what an AI makes
fence="""An answer, a proposal, a draft, a notice or a count that an AI's work brings about is told to a member only where they may see everything that the AI had read by then. An answer is told without what they may not see, and says that something was left out.

A proposal is kept back whole: that there is one, its kind and the papers that it cites are told to nobody from whom something that its run had read is kept. To them it is as one never made, in every list, count, page and search, and in every act: it doesn't stand in their way, and nothing says that it is there. Once a member takes it up it is theirs, and everybody who may see what it names is told of it, without what is still the AI's own words. Whoever set one aside goes on seeing it among those.

What is gone for everybody, as a document removed for good, takes the AI's words with it and hides no proposal from whoever could see it as it went. Where nothing tells any more who could, as after a purge, or of a row or a question that is gone, only the member whose run it was goes on being told of the proposal.

Three things are told more widely:

- That an AI pointed out a sentence of a letter, or flagged one of a case's account, is told to whoever may see the text, with the sentence and, of a letter, what for. Why is left out, and nothing tells them that a reason is kept. An approval or a publication waits there for an answer, and silence would read as if nothing was found. Of a run over a hidden project nobody outside that project is told even this.
- A passage that an AI marked is everybody's once a member used it.
- That two things of the record conflict rests on these two alone, so whoever sees both is told. Which difference an AI suggests between them is a proposal like any other.

Not built yet: a member's own notes are no sort of what a run is known to have read, so no AI is given any; and a run doesn't say that only its member can see what it made."""
three=rep(body('3b8zze'),"are seen only by those who see the project.","are seen only by those who see the project. So it is with what a run over anything else surfaces after it had read such a project's work, or material limited to some projects: only those who may see all of that see it.")
EXC="But that an AI pointed out a sentence of a letter, or flagged one of a case's account, is told to whoever may see the text, with the sentence and, of a letter, what for, and without why, since an approval or a publication waits for it. Nothing tells them that a reason is kept."
g=rep(body('gkb9v6'),"is answered only to a viewer who may see every input it cites.","is answered only to a viewer who may see every input it cites. "+EXC)
j=body('jxjkb9')+" Whoever may not see all that its run had read isn't told that it flagged a place."+(" A member who passes a place over ends each flag on it of the kinds that they were shown, and one of another kind stays for whoever is told of it. Covering the place ends them all." if CLASS_APART else " What a member does with a place, covering it or passing it over, ends every flag on it, one that they aren't told of too.")
CL="but for a passage that an AI marked and no member has used yet: it is told, and counted, only to whoever may see all that its run had read"
two=rep(body('2x4bv8'),"stays in the shared record and in every count of it.","stays in the shared record and in every count of it, "+CL+".")
pas=rep(body('jgrw4q'),"Content is team-wide. A project","Content is team-wide, "+CL+". Where several runs marked it, all that one of them had read is enough. It is the team's for good once a member marks, cites or attests its place, and it stays labeled as the AI's. Whoever has its address can open it all along. One marked before it was kept which run did is told to everybody. A project")
edits=[('3b8zze',three,"What a run over a question or the record raised after it read such work was held back by its words alone, which the entry didn't say.",[]),
 ('gkb9v6',g,"The text said more than is so: a check that waits for an answer is told without why to whoever may see the text.",[]),
 ('jxjkb9',j,"It said nothing of who is told of a flagged place.",[]),
 ('2x4bv8',two,"A passage that an AI marked told everybody what it had looked at, though it may have read what they may not see.",[]),
 ('jgrw4q',pas,"The same, with what makes such a passage the team's.",[])]
owes={"@fence":[{"package":"slice/run-kinds","asks":"Have a member's own notes be a sort of what a run is known to have read, before any AI is given one."},
 {"package":"slice/assistant","asks":"Say on a run that only its member can see what it made, where it rests on what others may not see, and say it again before they take a proposal up."}]}
if not ASIDE_BARS:
    s=rep(body('sywts2'),"is not suggested for the same question again unless something new connects them.","is not suggested for the same question again unless something new connects them. (Not built yet: a run that may not be told of the suggestion that was dismissed can make it again.)")
    y=rep(body('y3drm9'),"A member may take it up, or make it, at any time.","A member may take it up, or make it, at any time. (Not built yet: a run that may not be told of the placement that was set aside can propose it again.)")
    edits+=[('sywts2',s,"A suggestion is told by all that its run had read now, and a dismissal is remembered only where the next run is told of it.",[]),
     ('y3drm9',y,"The same of a placement in a theme, against Bob's answer of item 1237.",[])]
    owes['sywts2']=[{"package":"intake/review","asks":"Count a dismissed suggestion of the pair against a new one also where the run that suggests isn't told of it, as one of a project it sees was counted before."}]
    owes['y3drm9']=[{"package":"substrate/ties","asks":"Refuse a placement that a member set aside also where the run that proposes isn't told of it, as one of its own project or of none was refused before."}]
fold('fold-fence.json',"what an AI makes is told only to whoever may see all that it had read, that it was made at all included","Reading 5 of item 1423, a session's and for Bob to overturn. "+SESS,edits,owes,
 [('fence','12hc13',"What an AI makes is shown only to whoever may see all that it rests on",fence,"An AI that reads more must not tell a member what they may not see.","The rule stood only in parts, for an AI's words and for a run over a hidden project.",
  [('gkb9v6',"It is the same rule for a check's result."),('5cnh6y',"It says what a hidden project's run keeps back."),('b386fv',"It says what taking up and setting aside do.")])])

# ---- material limited to projects
lim=rep(body('72kdx3'),"to the members of projects they name.","to the members of projects they name. Whoever limits it has joined each project that they name, but that what is taken from material limited to several may be limited to all of those. Administrators and the founder are not among the members of a project that they haven't joined, hidden or not, and there is no way round it: they see the material once they have joined, like anybody else. (Not built yet: a project's own work that quotes such material, or names it, is read by whoever reads that project's work.)")
full=rep(body('cpep47'),"with its participant lists.","with its participant lists, but for what a member limited to it in confidence: that they see only once they have joined. Its page tells them so, of every such project alike.")
pos=rep(body('xchknf'),"A discoverable project in full; of a hidden one","A discoverable project in full, but for what is limited to it in confidence; of a hidden one")
task=rep(body('6jk15z'),"else the first project that cites it.","else the first project that cites it; else a project that the document is limited to.")
auth=rep(body('y0cd3w'),"to a team administrator.","to an owner of another project that the document bears on, one that it is limited to last, and else to a team administrator who may see the document.")
fold('fold-limited.json',"administrators and the founder see a paper limited to a project only once they have joined that project","A session's reading of Bob's items 310 and 1425, for him to overturn; he didn't say it in so many words. "+SESS.replace("none of it","nothing else of it"),
 [('72kdx3',lim,"Administrators and the founder could read such material of every discoverable project.",[]),
  ('cpep47',full,"\"In full\" gave them what was confided to the project's members alone.",['72kdx3']),
  ('xchknf',pos,"The table said the same.",[]),
  ('6jk15z',task,"An administrator who hasn't joined may not see a limited document, so an owner of a project that it is limited to is asked before.",[]),
  ('y0cd3w',auth,"It named the project of the task alone, and then any administrator.",[])])
