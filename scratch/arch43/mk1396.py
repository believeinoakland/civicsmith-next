# Writes the folds of item 1396 from the drafts of 1394 and the canon; stops where a place to change isn't found exactly once.
import json,subprocess,glob,os
S='/tmp/claude-0/s/010082416878/scratchpad/f/'
drafts={}
for f in sorted(glob.glob(S+'f1394/fold-*.json'))+sorted(glob.glob(S+'f1395/fold-*.json')):
    for o in json.load(open(f))['ops']:
        if o['op']=='edit':
            pass
            drafts[o['key']]=(o['body'],os.path.basename(f))
used={}
def text(k):
    if k in drafts: used[k]=drafts[k][1]; return drafts[k][0]
    used[k]='canon'
    r=subprocess.run(['node','tools/canon/cli/canon.mjs','show',k,'--full','--json'],cwd='/home/user/civicsmith-next',capture_output=True,text=True,env={**os.environ,'NODE_NO_WARNINGS':'1'})
    d=json.loads(r.stdout); d=d[0] if isinstance(d,list) else d
    assert d['key']==k; return d['body']
seen=set()
DOC='docs/harvest/HARVEST-MAP.md'
class Fold:
    def __init__(s,name,what): s.name,s.what,s.ops=name,what,[]
    def edit(s,k,note,*reps,end=''):
        assert k not in seen; seen.add(k)
        b=text(k)
        for a,c in reps:
            assert b.count(a)==1,(k,b.count(a),a); b=b.replace(a,c)
        s.ops+= [dict(op='edit',key=k,body=b+end,note=note+' (item 1396)'),dict(op='source',key=k,document=DOC,locator='§6 item 1396')]
    def link(s,a,b,rel='see'): s.ops.append(dict(op='link',src=a,rel=rel,dst=b))
    def write(s):
        p=S+'f1396/fold-'+s.name+'.json'
        json.dump(dict(reason='Harvest map §6 item 1396: '+s.what+", as built in the pull request of that item. Technical readings of sessions under Bob's delegation; none of it his words.",source=DOC+' §6 item 1396',ops=s.ops),open(p,'w'),ensure_ascii=False,indent=1)
        json.load(open(p)); print(p,len(s.ops))

f=Fold('withdrawn','what a case, a published edition, a packet and an escalation make of an event that was withdrawn as recorded by mistake, and that nobody learns by them that a hidden paper still holds it')
f.edit('qd3qzv','A case went by the whole record, so that it could tell of a hidden paper that still held a withdrawn event; and a determination made since told of one too.',
 ("What a case itself states goes by the whole record, the same for whoever prepares it. (Not built yet: a determination of the act made since can still tell them that a paper which they can't see holds the event.)",
  "A packet for the team's lawyer tells them that something of it is gone, and not that it is withheld; of a version made since they read only that it is there.\n\nFor a case an event withdrawn so counts only where a paper that the whole project may see still attests it. The answer is the same for whoever prepares the case, and never differs by whether a hidden paper holds the event."),
 ("An event so withdrawn no longer tells them whose a document is either.",
  "An event so withdrawn no longer tells them whose a document is either. They can't look at the act's determination again or set the act out anew, and have no To-do of it. One made since doesn't tell them which act it is of, nor that it took another's place."))
f.link('qd3qzv','7tkt9r'); f.link('qd3qzv','1vvs96')
f.edit('c4q48b','A case stated a breach without its cure once the event behind the cure was withdrawn.',
 ("the case states the breach all the same and says nothing of the undoing, and the owner is told.",
  "the case states the breach all the same and says nothing of the undoing, and the owner is told. A letter does otherwise there: it doesn't state the breach unless another cure can be told. And while the event behind a cure is withdrawn as recorded by mistake, and no other cure of the breach stands, no case states that breach either, until a member brings the event back or ends the link."))
f.link('c4q48b','7tkt9r')
f.edit('1vvs96','A rule that was put in can stay out of the case for a withdrawn event, and the owners are told.',
 ("the owners are told, and choose again.",
  "the owners are told, and choose again. Nor is a rule in the case once the event of its act was withdrawn as recorded by mistake, unless a paper that the whole project may see still attests it, or while the event behind what put the breach right is withdrawn so and no other cure stands. The owners are told which of the two it is and what to do. One who couldn't see what was withdrawn, or doesn't see the cure, is told only that something is out of their sight."))
f.edit('ar00xf','Nobody was told that a published edition states an act, or an undoing, whose event was withdrawn.',
 ("nor because a paper is gone for good or an event was withdrawn as a mistake.","nor because a paper is gone for good."),
 ("\n\nNothing is told to be over",
  "\n\nSo it is too where the event of an act that the edition sets beside a rule was withdrawn as recorded by mistake, or the one by which a document that shows an act undone was told to be the office's own, unless what the whole project may see still holds it. The owners are told so on the docket's page and by a To-do. They can bring the event back, which ends it, or do as above. Each who could see what was withdrawn is told alike, and nobody that a paper which not every owner sees still holds the event. Whoever couldn't see it reads only that something couldn't be told. No notice goes out as the event is withdrawn.\n\nNothing is told to be over"))
f.link('ar00xf','qd3qzv')
f.edit('s0wwq3','An escalation told whoever withdrew the event of its act that a determination was made since, which only a hidden paper allows.',
 ("Each determined breach keeps its own.","Each determined breach keeps its own.\n\nTo whoever withdrew the event of the act as recorded by mistake, and sees no paper that still holds it, the escalation goes no further than the last determination that they know to be of that act. Nothing tells them of one made since."))
f.link('s0wwq3','qd3qzv')
f.write()

f=Fold('letter','a letter, a filing and a packet for counsel state a breach only together with what put it right')
f.edit('7tkt9r','A letter and a packet stated a breach that was put right, and said nothing of that.',
 ("\n\nWhere a record that only some members may see",
  "\n\nIn a letter, a filing or a packet the statement that a norm was not followed says beside it what put that right, by the team's word: that the office undid the act, as a document of its own shows, with its day where the record has it; or Civicsmith's whole statement of the later act. It says so of every cure that stands, that the whole project which looked into the act may see, and that may be told outside the team. It still says that the norm was not followed. Where such cures stand and none may be told outside, the statement isn't given, and the member is told which document is in the way. Nor is it given while the event behind a cure is withdrawn as recorded by mistake and no other stands: the page says so, and that a member can bring the event back or end the link. One that may not be told outside is left out beside one that may, and nothing says so.\n\nA cure that not everybody in that project may see changes nothing of what is said, refused or listed. Where the statement says of no cure, a member who may see such a one is told of it before they approve the letter or take the packet out, and it stops nothing. A letter already sent stays as it was.\n\nWhere a record that only some members may see"))
f.link('7tkt9r','vs0tsj')
f.write()

f=Fold('case','which office an act was of, how a newer edition has a finding, why a prepared case is void, and a small number that only a figure not found would show')
f.edit('s4een1','Two offices of one name read alike where a member chose an act, and in public.',
 ("\n\nWhere what a case may say of an act would fit",
  "\n\nIn a published case the office's published numbers stand beside its name. Where it has none there, two offices of one name read alike in public, and nothing there says so. In a letter Civicsmith's statement gives the office's name alone. Inside the team a member reads what tells an office from another of its name on the act's own page and wherever they choose the office or the act: in Matter, for a case, for an action or for a packet. That this is still being read is said too.\n\nWhere what a case may say of an act would fit"))
f.edit('t1ys5v','Civicsmith didn\'t say whether a newer edition has the finding.',
 ("Civicsmith says that there is one, though not whether it has the finding.",
  "Civicsmith says that there is one, and whether it has the finding as before, otherwise, or not at all."))
f.edit('cyhzyr','What Matter shows of an office, of a newer edition, of what put a breach right, and of an act whose event was withdrawn.',
 ("\n\n**It must never show or do:**",
  "\n- What tells the office whose act it was from another of its name, as it is chosen and once it is; or that this is still being read.\n- Of a finding that the outcome rests on, whether a newer edition of the case has it as before, otherwise, or not at all.\n- Where it shows what a case would publish against the office: what put the breach right, by which document and of which day; and, once that was carried to a case, why no case could state it, where the record tells so already.\n- To whoever sees no more of the act than what was withdrawn as recorded by mistake: that they can't look at the outcome again or set the act out anew, and where to bring the event back.\n\n**It must never show or do:**"))
f.edit('s9p9w3','A claim could give a count under a hundred that only a figure not found would show.',
 (" (Not built yet: a claim that gives a count under a hundred from such a result isn't refused, and the owner is told of it.)",
  " The claim of a finding, the title, and what the owners say of a contradiction are refused where they give a number, however small and in digits or in words, that stands only among the figures of such a calculation and couldn't be worked out from what the case shows. A number in a name that the case lists counts as none. It goes by the number and not by what is counted, so a true one can be refused by coincidence; the refusal says how to go on. Of a finding that rests on another edition's the owner is only told."))
f.edit('kz6rn4','A side without words of its own read as if the sentence on why were its words.',
 ("who acknowledged it and when.",
  "who acknowledged it and when. Where the case can't give a side's words, as of a document that is out of use, a sentence says why in their place. The case's data mark such a side, and the docket knows it again by its place."))
f.edit('4v8k5m','Every owner read one sentence of all causes by which a statement or an outcome could have moved.',
 ("\n\nWhere a finding of the case was moved by something that not everybody",
  "\n\nWhere something that an outcome or an act in the case goes by moved, an owner who may see all that the case rests on reads which of these it was, with a link to the act where it is of one: what the statement of a rule was worked out from, what was said of why the rule wasn't followed, another determination of the same act, an outcome carried to the case, an event withdrawn as recorded by mistake or brought back, another act that the words would fit, or a release's correction. Anybody else reads one sentence that names them all, and so does everybody where only judging the case again found the difference.\n\nWhere a finding of the case was moved by something that not everybody"),
 ("The case is judged again, and stands where it comes out alike.",
  "Nor is one told of what becomes of an act after its event was withdrawn, unless a paper that the whole project may see still holds it. The case is judged again, and stands where it comes out alike."))
f.write()

f=Fold('docket','what an owner is told before they sign a docket entry, what the entry says of its file, and what is owed and can\'t be told')
f.edit('39yen6','Nobody who filed or signed a response was told of a message that may take it back.',
 end="\n\nWhoever files a response, and the owner who signs its entry, are told first which messages in the inbox give the number that its sender was given, as far as they may see them: any of them may be taking it back. Nothing is held back by a message alone; a member reads it and records it. A number is found only in what somebody typed or in a plain text, and that none is found doesn't say that nobody took it back.")
f.link('39yen6','jp8djv')
f.edit('8z96g9','A reader couldn\'t tell how large the file of an entry is before getting it.',
 ("The size isn't given.","It says how large that file is too. One signed before entries said so gives no size."))
f.edit('vkn739','An owner signed an entry without being told that no machine could look through its document.',
 ("A document that no machine can read is told as that, for a member to look through, and holds nothing;",
  "A document that no machine can read, or a part of one, is told as that, for a member to look through, and to the owner before they sign, and holds nothing;"))
f.edit('c02xkd','The line on where a document came from wasn\'t judged.',
 ("of an entry, what the team wrote for it, but for the reason of a deletion,",
  "of an entry, what the team wrote for it, the line on where a document came from among it unless that is an address alone, but for the reason of a deletion,"))
f.edit('2acn4m','The line on where a document came from wasn\'t judged.',
 ("The member says what happened and what shows it.","Of an entry that holds for the line on where a document came from too, unless that is an address alone. The member says what happened and what shows it."))
f.edit('8p0q9n','One thing that an owner can\'t be told kept everything else from them, and stood as a To-do that nothing they did would end.',
 end=" Where one thing that the case may have to disclose can't be told to an owner, such as an outcome that rests on what they can't see, they are told of the others all the same. The docket's page says that something couldn't be looked for, and no To-do does, since nothing that they do would end it.")
f.edit('8ja28f','A response listed only as received says nothing in public of contesting.',
 ("its public entry says that the team filed it so.","its public entry says that the team filed it so, unless the entry only lists it as received."))
f.write()

f=Fold('files','what a copy that goes out still holds and no page shows, a photo in which nothing can be covered, and a name divided over cells')
f.edit('k8jkfx','A member sent a copy out without being told what it holds that no page shows.',
 ("and the entry says that it is one.",
  "and the entry says that it is one. What a copy holds and none of its pages shows, such as a hidden sheet, a layer that is off, a note or a name, is listed to the member as read from the copy's own file: of a cleaned or a covered copy that a case carries once they ask for it, and of a cleaned copy on a docket before the owner can sign. What can't be told is said, and so is that the list may not be everything. Nothing waits for a member's word on it."))
f.edit('wzpvt6','A member marked areas in a photo before they learned that nothing in it can be covered.',
 ("stops the signing, and the member is told what to do.",
  "stops the signing, and the member is told what to do. That nothing in a photo can be covered, for how its file is saved, is told as they look at the photo, before they mark anything."))
f.edit('3m9ae9','A name over two cells of a delimited file wasn\'t told by its cells.',
 ("\n\nWords in a picture or a scan aren't read",
  "\n\nIn a table kept as plain text, such as a CSV, what stands divided over a few cells side by side, as a first and a last name in two columns, is found too, and told by each of those cells.\n\nWords in a picture or a scan aren't read"))
f.write()

f=Fold('hold','which earlier cause locks nothing once it goes, and what a hold\'s page says of a document that the whole team sees')
f.edit('5qbxm3','That an earlier cause went locked the text of a case that never stated it.',
 ("destroys no such text.",
  "destroys no such text. Of why an act fell short only the cause that the case states counts: that an earlier one went for good neither voids a prepared case nor locks its text. Where a cause was said while the case was being composed, nobody can tell which one it gives, and its going locks the text while a hold stands."))
f.edit('zvg7vw','Nothing said that a document which the whole team sees is mostly not covered by a hold.',
 ("that whole action is covered.",
  "that whole action is covered. A document that the whole team sees is covered only where an action names it or where it prompted the hold; that a question or a case rests on it doesn't cover it. One that isn't covered can still be removed as given in confidence, and a locked copy then stays. Whoever placed the hold isn't told of that."),
 ("To anybody else of them it says neither.","To anybody else of them it says neither. Of a case that is prepared and not published yet it gives no name."))
f.edit('7vkb7r','What the page says of documents, and of a hold that was released.',
 ("whoever holds the hosting account can read the storage.",
  "whoever holds the hosting account can read the storage. Where a hold is placed, it says when a document that the whole team sees is covered, and that one which isn't can still be removed. Of a hold that was released it still shows what the dispute was about and who was told. Once a form was sent, it begins empty again, and no form stands where the address names nothing that the reader can see."))
f.write()
for k,v in used.items(): print(k,v)
