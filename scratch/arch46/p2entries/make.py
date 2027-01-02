import json,subprocess,os,time
D='/tmp/claude-0/s/273463517443/scratchpad/p2entries/'
def body(k):
    o=json.loads(subprocess.run(['node','tools/canon/cli/canon.mjs','show',k,'--full','--json'],capture_output=True,text=True,env={**os.environ,'NODE_NO_WARNINGS':'1'},check=True).stdout)
    f=[]
    def w(o):
        if isinstance(o,dict):
            if o.get('key')==k and 'body' in o: f.append(o['body'])
            [w(v) for v in o.values()]
        elif isinstance(o,list): [w(v) for v in o]
    w(o); time.sleep(1); return f[0]
def rep(s,a,b):
    assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
def src(k,*ns): return [dict(op="source",key=k,document=f"docs/harvest/rulings/{n}.md",locator=f"§6 item {n}") for n in ns]
H,L="slice/held-copies","found/lawyer-file"
ops=[dict(op="add",ref="held",kind="package",parent="kb1zwa",standing="settled",
 title="`slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer",
 why="Apart from `slice/litigation-holds`, so that the packages that ask there what a hold reaches don't rest on a contract that they don't use.",
 body="Each time the locked copies of a hold are taken out for a lawyer: who asked, when and why, who agreed, each download, and who stopped it. It judges who may ask, agree, stop and download, and until when, and that a day passes between the agreement and the first download. It chooses, of the locked copies of the time of that hold, what goes into the file and what stays out because it came from a person or may tell who a source is. It has whoever placed the hold and every administrator told at each step. It has the members who may see such a source told that a file was made, and makes for each who asks a locked file of their own, of what they may see. It keeps no word, number or id of a copy, and shows none. Which holds stand, and what they reach, is `slice/litigation-holds`'s; the locked copies are `kernel/store`'s; the form of the file is `found/lawyer-file`'s.",
 note="A new package: two members take a hold's locked copies out for a lawyer.")]
ops+=src("@held",1363,1366,1371,1424)
ops+=[dict(op="add",ref="file",kind="package",parent="jydw22",standing="settled",
 title="`found/lawyer-file`: the sealed file for a lawyer, and the page that opens it",
 why="What writes a form and what reads it belong together, and the program must not carry the cryptography of the page.",
 body="One form, a web page that holds sealed pages, in two halves. The program's half writes it under a lock that seals and doesn't open. The page's half asks for the passphrase in the lawyer's browser, opens the sealed pages there, and shows the hold, who asked and who agreed, each copy by its day with its files, and how many things stayed out. Of a file that isn't whole it shows nothing. What a copy holds is shown as text and never run, and the page sends nothing. It keeps nothing, and decides neither what goes in nor who may have it: that is `slice/held-copies`'s.",
 note="A new package: the form of the lawyer's file, its writer and the page that opens it.")]
ops+=src("@file",1363,1366)
links={"@held":[
 ("5qbxm3","The taking out by two members, and what stays out of the file. slice/litigation-holds goes on implementing the rest."),
 ("m99y27","What a member who may see a source hands to a lawyer themselves, in a locked file."),
 ("0ww3af","Agreeing to the taking out asks for the administrator's password."),
 ("y830vm","Agreeing to the taking out is an administrator's, one of the closed list."),
 ("5mwm51","Whom it still has to tell is written before a file is given, and a day's wait or an end is met after an interruption too."),
 ("d9hd76","Its telling of members runs on the alarm, as other packages' does.")],
"@file":[
 ("5qbxm3","The locked file for the lawyer, and the number inside it of the things held back."),
 ("m99y27","The locked file in which a source's member hands something over is of this form.")]}
for s,l in links.items(): ops+=[dict(op="link",src=s,rel="implements",dst=k,note=n) for k,n in l]
g=body("kb1zwa")
g2=rep(g,"actions, in four packages (the action as it is held, what members do with it, the holds that keep it, and its dates)","actions, in five packages (the action as it is held, what members do with it, the holds that keep it, the locked copies of a hold taken out for a lawyer, and its dates)")
ops+=[dict(op="edit",key="kb1zwa",body=g2,note="Names the new package among those of actions, above the holds.")]+src("kb1zwa",1363)
T="Until Port's landing P2 the package doesn't exist. "
o=lambda p,a:dict(package=p,asks=a)
owes={
"@held":[o("@held",T+"Build it whole: the acts of asking, agreeing, stopping and downloading, with the day's wait; what goes into the file and what stays out; who is told; and a source's member's own file.")],
"@file":[o("@file",T+"Build it whole: the form of the file, the program's half that writes it, and the page that opens it in the lawyer's browser.")],
"5qbxm3":[o("@held",T+"Build the taking out by two members of every locked copy of the time of the hold, without what tells who a source is, with the record of who took it out, when and why."),
          o("@file",T+"Build the locked file, with the number of things held back in its sealed part alone.")],
"m99y27":[o("@held",T+"Tell the members who may see the source that a file was made, and make each who asks a locked file of what they may see."),
          o("@file",T+"Build the form in which that member's file is sealed and opened.")],
"0ww3af":[o("@held",T+"Ask for the administrator's password at the agreement.")],
"y830vm":[o("@held",T+"Let only an administrator agree, who isn't the one who asked, and show them nothing of the copies.")],
"5mwm51":[o("@held",T+"Have each telling, wait and end survive being stopped at any instant, with nothing done twice.")],
"d9hd76":[o("@held",T+"Have its telling of members keep the order, the cost and the showing of a consumer's work.")],
"kb1zwa":[]}
json.dump(dict(reason="Harvest map §6 items 1363, 1366 and 1371 (Bob, 1 January 2027: \"As recommended.\", \"As a newsroom does\", \"As recommended.\") and 1424 (Bob, 1 January 2027: \"As recommended.\"): the entries of the two packages in which two members take a litigation hold's locked copies out for a lawyer, slice/held-copies and found/lawyer-file, before Port's landing P2 builds them. That they are two packages, and what each holds, is a session's, under Bob's delegation of technical questions, items 208 and 243; none of that his words.",
 source="docs/harvest/HARVEST-MAP.md §6 items 1363, 1366, 1371 and 1424",ops=ops,owes=owes),open(D+'fold.json','w'),ensure_ascii=False,indent=1)
touched={x.get("dst") or x.get("key") or "@"+x["ref"] for x in ops if x["op"]!="source"}
assert touched==set(owes),touched^set(owes)
print(len(ops),sum(map(len,owes.values())))
E1=[("5qbxm3",[
 (" (Not built yet: that a lawyer may read it.)","","1363; built"),
 ("and an administrator agrees, with their password. Civicsmith then writes one locked file for the lawyer, with every locked copy of the time of that hold.",
  "and another member, an administrator, agrees, with their password. Where whoever placed the hold is no longer an active member, or is the only administrator, a member who can see the hold asks, one who was told of its dispute before any other. Whoever placed the hold and every administrator are told at each step, and each of them can stop it; what the hold is on an administrator reads only if they may see that. Once a day has passed since the agreement, whoever asked, and nobody else, can download for a week one locked file for the lawyer, with every locked copy of the time of that hold. The passphrase that opens it is shown once, to the administrator who agreed, and Civicsmith keeps none.",
  "1424; who asks in the placer's stead, the week and the passphrase are the design's (L1, A)"),
 ("What tells who a protected source is stays out of it, and stays kept, locked.",
  "What came from a person or tells who a protected source is stays out of it, and stays kept, locked. Of a document of which nobody recorded who gave it, only how it came stays out.",
  "1366, as the design's table L1, 3 reads it"),
 ("in a locked file of its own. Neither","in a locked file of its own, which they can download only once a day has passed. Neither","1424's wait, carried by the design (L3) to this file"),
 (" (Not built yet: until then nobody can take one out through Civicsmith.)","","built")]),
("7vkb7r",[
 ("Of a hold that was released it still shows",
  "Where locked copies are asked for a lawyer, it shows who asked, when and why, who agreed, who stopped it and each download, and says that the file can be downloaded only a day after the agreement, and that it may leave out what tells who a source is. It never says what the file holds, or how much. Of a hold that was released it still shows","1424, 1363, 1366"),
 ("for a lawyer, with a reason (not built yet); Agree to that, as an administrator, with a password (not built yet);",
  "for a lawyer, with a reason; Agree to that, as an administrator, with a password; Stop that, as whoever asked or placed the hold, or as an administrator; Download the locked file, as whoever asked, from a day after the agreement;","1424; built")]),
("0ww3af",[
 ("are taken out for a lawyer (not built yet);","are taken out for a lawyer;\n- making a locked file for the lawyer of what stayed out of that one, as a member who may see the source;","built; the second line is the design's (L3)")]),
("m99y27",[(", where a litigation hold kept it (not built yet)",", where a litigation hold kept it","1366; built")]),
("y830vm",[("when whoever placed the hold asks, seeing none of them (not built yet);","when whoever placed the hold, or a member in their stead, asks, seeing none of them, or stop that;","1424: \"Stopping becomes one more power on the closed list of what an administrator may do\"; \"in their stead\" is the design's (L1)")])]
md=["# At P2's landing: five entries, old against new","","Not in `fold.json`. Each old text stands once in the body as the canon has it today. Sources: items 1363, 1366, 1424, and the design's \"For Arch's folds\". Hold each new sentence against what P2 built before folding.",""]
for k,rs in E1:
    b=body(k); md+=[f"## {k}",""]
    for a,c,w in rs:
        b=rep(b,a,c); md+=[f"- **Old:** {a.strip()}",f"- **New:** {c.strip() or '(nothing)'}".replace("\n","\n  "),f"- *From:* {w}",""]
    left=b.lower().count("not built yet"); assert left==0,k
md+=["## Owes at that fold","","`ui/action`, `edge/words`, `app/plane` and the two new packages are in P2 itself: none owes anything if P2 holds it, so `[]`, after P2's own list \"For the folds\".","",
"## In doubt at that fold","",
"- `0ww3af`'s title and `t6q5xx` name the kinds of act that ask for a password and name neither this nor the release of a hold, which was so before.",
"- `m99y27`'s title says \"only in a complete copy\", while its body holds the exception for a lawyer.",
"- 1424 says that everybody concerned is told \"at each step\". The design tells them at the asking, the agreeing and the first download, and not at a stop or at later downloads.",
"- 1424 gives the stopping to whoever placed the hold and to every administrator; the design also to whoever asked, where that is another member.",
"- `zs1b3b` (last paragraph) and `rh116q`, which the design names too, rest on items 1405 and 1402 and aren't drafted here."]
open(D+'at-landing.md','w').write("\n".join(md)+"\n")
