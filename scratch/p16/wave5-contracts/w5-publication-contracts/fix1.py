import re,sys
R="/home/user/w5-publication-contracts/docs/engineering/slices/splits/contracts/"
def flat(t): return re.sub(r"\s+"," ",re.sub(r"(?m)^ *(\*/?|//) ?"," ",t))
def refill(text):
    # refills one doc comment body, paragraphs and points kept
    m=re.match(r"( *)/\*\* ([\s\S]*) \*/$",text); pad=m[1]
    paras=[]
    for i,l in enumerate(m[2].split("\n")):
        if i: l=re.sub(r"^ *\* ? ?","",l)
        if l=="": paras.append(None)
        elif l.startswith("- ") or not paras or paras[-1] is None: paras.append([l.startswith("- "),re.sub(r"^- ","",l).split()])
        else: paras[-1][1]+=l.split()
    out=[]
    for p in paras:
        if p is None: out.append(pad+" *"); continue
        line=pad+(" *  - " if p[0] else "/** " if not out else " *  "); has=False
        for w in p[1]:
            if has and len(line)+1+len(w)>117: out.append(line); line=pad+(" *    " if p[0] else " *  "); has=False
            line+=(" " if has else "")+w; has=True
        out.append(line)
    return "\n".join(out)+" */"
class P:
    def __init__(s,f): s.f=R+f; s.t=open(s.f).read()
    def raw(s,a,b):
        assert s.t.count(a)==1,(s.t.count(a),a); s.t=s.t.replace(a,b)
    def item(s,name): # span of the doc comment of the item
        m=re.search(r"(?m)^export (declare const|type) "+name+r"\b",s.t); assert m,name
        e=s.t.rfind(" */\n",0,m.start())+3; b=s.t.rfind("/**",0,e); return b,e
    def doc(s,name,*pairs,at=None):
        b,e=s.item(name) if at is None else at
        while s.t[b-1]==" ": b-=1
        c=s.t[b:e]
        for a,r in pairs:
            pat=r"(?:\s+\*?\s*)".join(re.escape(w) for w in a.split())
            n=len(re.findall(pat,c)); assert n==1,(name,n,a)
            c=re.sub(pat,lambda _:r,c)
        s.t=s.t[:b]+refill(c)+s.t[e:]
    def before(s,name,new):
        b,_=s.item(name); s.t=s.t[:b]+new.strip()+"\n\n"+s.t[b:]
    def head(s,a,r):
        i=s.t.index("\n\nimport"); h=s.t[:i]
        paras=[" ".join(re.sub(r"(?m)^// ?","",p).split()) for p in re.split(r"(?m)^//\n",h)]
        j="\n\n".join(paras); assert j.count(a)==1,a; j=j.replace(a,r); out=[]
        for p in j.split("\n\n"):
            line="//"
            for w in p.split():
                if len(line)+1+len(w)>119: out.append(line); line="//"
                line+=" "+w
            out+= [line,"//"]
        s.t="\n".join(out[:-1])+s.t[i:]
    def fill(s,name,new): # a new item, its comment filled
        pass
    def save(s): open(s.f,"w").write(s.t)
def filled(t):
    i=t.index(" */")+3; return refill(t[:i])+t[i:]

d=P("slice-public-docket.ts")
# V8, V4: the head
d.head("By it alone it is judged here, for entries and editions alike, whether an order names a document and whether one was deleted as unlawful to hold.",
 "An archive that a document was cut from holds its bytes too, whichever document an act carries the archive with: which these are is asked and kept likewise (`ContainersReader`). By that alone it is judged here, for entries and editions alike, whether an order names a document and whether one was deleted as unlawful to hold.")
d.head("so none says that two fingerprints are one document, though what an order withholds can show it, since each edition says which order withholds what of it.",
 "so none says that two fingerprints are one document. What an order withholds, and what a document's deletion takes, can show it all the same, since each edition says what went from it and by which entry, and an owner is told so before they sign (`OtherForm`).")
d.head("which bytes a document published is of;","which bytes a document published is of, and which archives hold them;")
# V8
d.doc("CaptureReader",("Answers, for each","Answers, for each"))
d.before("PublicDocketStart",filled("""/** Answers, for each file given by its digest and in the order given, the digest of every archive that the record knows those bytes to have been cut from, at any depth; none where it knows of none. */
export type ContainersReader = (files: readonly Sha256Hex[]) => readonly (readonly Sha256Hex[])[];"""))
d.doc("PublicDocketStart",("and the reader of documents' bytes, which the composition root fills from `intake/capture` and by which two documents of the same bytes are known for one. That reader answers at once, and what it says is kept and is shown to no reader.",
 "the reader of documents' bytes, by which two documents of the same bytes are known for one; and the reader of the archives that hold some bytes. The composition root fills the last two from `intake/capture`. They answer at once, and what they say is kept and is shown to no reader."))
d.raw("  readonly captures: CaptureReader;\n};","  readonly captures: CaptureReader;\n  readonly containers: ContainersReader;\n};")
d.raw("""  | {
      readonly deletes: "document";
      readonly from:""","""  | {
      readonly deletes: "document";
      readonly from:""")
d.doc("DeletionPlaced",("by the fingerprint that edition states of it;","by the fingerprint that edition states of it, or, where it carries it only inside an archive that came with another document, by that archive's digest;"))
d.doc("MaterialUnderOrder",("or a file or a fingerprint that such an order withholds.","an archive that holds one, or a file or a fingerprint that such an order withholds."))
d.doc("MaterialUnlawful",("or one of the same bytes, or a file that went with it,","or one of the same bytes, an archive that holds one, or a file that went with it,"))
# V9
d.doc("BytesUnknown",("so it isn't published; the detail names the fingerprint (`file`).","so it isn't published; the detail names the fingerprint (`file`). A court order that goes without its copy is not refused so, since none of its bytes are published."))
b=d.t.index("export type BytesUnknown"); d.raw('// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes\nexport type BytesUnknown','// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes\n// canon:0dzqr5 — A court order addressed to the team is complied with, never silently\nexport type BytesUnknown')
# V5 V6 V7 V1
d.doc("NumbersStand",
 ("Entries go on after the last found, whose text they chain to, so that a stranger sees what this copy lacks. An edition is numbered only where the last found is the last held: another would have to state one that nobody here can read, and the team begins a new case.",
  "Entries go on after the last found, whose text they chain to, so that a stranger sees what this copy lacks. An entry may concern a lost edition, by its number, and one on every edition is signed `through` the last found, so that it reaches all that was published. What it says of a lost one is taken as its owner says it, since nobody here can look: a part of an order that is found nowhere here is accepted, and withholds whatever of it is brought later. There is no such edition here to stamp, to move or to delete, and an entry that would delete one or quote what changed in it is refused `edition_unknown`. An edition is numbered only where the last found is the last held: another would have to state one that nobody here can read, and the team begins a new case."),
 ("What a lost entry did is not known here, an order's hold or a withdrawal among it, and is placed again by an entry.",
  "What a lost entry did is not known here. So a copy put back shows again what an order withheld, or a deletion took, by an entry it lacks, until an owner has settled the case's numbers (`settleNumbers`) and the order or the deletion is placed again by an entry, which nothing else delays. Whoever shows a case that isn't `sure` says that something later may be missing. The numbers of a finding, which run through every case, stand by themselves (`settleFinding` of `slice/publication`)."))
d.doc("numbersOf",("Whoever shows a published case from a copy put back can say by it that something later may be missing.","Whoever shows a published case from a copy put back says by it that something later may be missing."))
d.before("NumbersUnsure",filled("""/** Takes the handle and returns when a copy was last put back, or `null` where none was. */
export declare const putBackAt: (docket: PublicDocket) => Instant | null;"""))
d.doc("NumbersUnsure",
 ("The case's numbers don't let the edition or the entry be numbered (`NumbersStand`); or, for `settleNumbers`, what is said to be the last is before what is held here, or is another text of the same number.",
  "The case's numbers don't let the edition or the entry be numbered (`NumbersStand`), or a finding's don't let it be, which the detail names; or, of what an owner says was published, the last is before what is held here, or something bears a number that another text has here. Two copies of the team then went on side by side, which no number mends, and all stands as it stood."))
d.doc("settleNumbers",
 ("the last edition and the last entry the owner knows to have been published, and the digest of that entry's text, 0 and `null` where there is none, and an owner of the project,",
  "the last edition and the last entry the owner knows to have been published, each by its number and the digest of its text, `null` where there is none, and an owner of the project,"))
d.raw("  last: { readonly edition: number; readonly entry: number; readonly sha256: Sha256Hex | null },",
 "  last: {\n    readonly edition: { readonly number: number; readonly sha256: Sha256Hex } | null;\n    readonly entry: { readonly number: number; readonly sha256: Sha256Hex } | null;\n  },")
d.doc("nextDocketEntry",("after a later entry found, that one's number and digest are gone on from.","after a later entry or edition found, that entry's number and digest are gone on from, and that edition is the newest."))
d.doc("OrderUnmatched",("or a part the earlier order does not hold;","or a part the earlier order does not hold; but for what an entry says of a lost edition (`NumbersStand`);"))
d.doc("appendDocketEntry",("every other, of whatever case, that it withholds something from;","every other, of whatever case, that it withholds something from, but none that this copy lacks (`NumbersStand`);"))
# V8 OrderedPart, deletion
d.doc("OrderedPart",
 ("and refuses both to whatever is published while it stands.","and refuses both to whatever is published while it stands. An archive that the record knows the document was cut from is withheld and refused with it, though it is carried with another document."),
 ("The same thing said in other words, or within a longer text, is not found,","The same thing said in other words, or within a longer text, or in an archive the record doesn't know to hold it, is not found,"))
i=d.t.index('kind: "document_deletion";\n      readonly shelf'); e=d.t.rfind(" */",0,i)+3; b=d.t.rfind("/**",0,e)
d.doc("document_deletion",("its text and each container it came in.","its text, each container it came in, and each archive the record knows to hold it, which an edition may carry with another document."),at=(b,e))
d.doc("MaterialUnknown",("one stated by its fingerprint alone has nothing to delete.","one stated by its fingerprint alone has nothing to delete."))
d.doc("deletionsOf",("by the fingerprint it states,","by the fingerprint it states or the digest of the archive that held it,"))
d.doc("keepBytes",("keeps of which bytes each is: by its fingerprint","keeps of which bytes each is, and which archives hold them: by its fingerprint"))
d.raw("""readonly documents: ActBrings["documents"]) => void;""","""readonly documents: ActBrings["documents"]) => void;""") if False else None
d.doc("barsOver",("in the order given and the files first; none where nothing has.","in the order given and the files first; none where nothing has. A file it carries is judged as an archive too, by what the record knows it to hold."))
# V4
d.doc("OtherForm",
 ("Where a document that a part of an order names stands under a fingerprint that no part of the order gives:","Where a document that an order or a document's deletion names stands under a fingerprint that the entry doesn't give:"),
 ("the place among the order's parts of the first that names the document;","the place among the order's parts of the first that names the document, `null` for a deletion;"),
 ("the entries that state it so. What the part withholds of the document it withholds there too.","the entries that state it so. What the part withholds of the document it withholds there too. A deletion takes it from the editions its entry concerns, which alone are given then, and from no entry. Once the entry is placed, anyone can see by the stamps that the fingerprints are of one document."))
d.raw("  readonly part: number;\n  readonly editions","  readonly part: number | null;\n  readonly editions")
d.doc("EntryForeseen",
 ("For any other entry the last three are empty.","For a document's deletion the last alone is given too, and for any other entry all three are empty."))
# V10
d.doc("Stamp",("That of a document deleted from the edition says which, by the fingerprint the edition states of it, on what ground and why, or the order that withholds that entry.",
 "That of a document deleted from the edition says which, by the fingerprint the edition states of it, or by the digest of the archive where it was carried in another document's alone; on what ground; and why, or, in the reason's place, the order that withholds that entry."))
d.raw("""      readonly says: { readonly material: Sha256Hex; readonly reason: string } | { readonly withheld: OrderRef };
""","""      readonly material: Sha256Hex;
      readonly reason: string | { readonly withheld: OrderRef };
""")
d.save()

p=P("slice-publication.ts")
p.head("so whoever reads two that state one document in two forms sees that it is one.",
 "so whoever reads two that state one document in two forms sees that it is one. Two documents of the same bytes are shown to be so by one thing alone: a deletion, or an order, that takes both.")
p.head("`editionsOfFinding`, `editionsNaming`,","`editionsOfFinding`, `editionsNaming`,")
h=p.t.index("\n\nimport"); p.t=p.t[:h]+"\n//\n// **In a copy put back.** It holds what was published until it was made. What an order withheld or a deletion took by an entry it lacks is shown again by every read here, until an owner has settled the case's numbers and that entry is placed again (`NumbersStand` of `slice/public-docket`). Whoever shows such a case says that something later may be missing."+p.t[h:]
p.head("**In a copy put back.**","**In a copy put back.**")
# V1
p.before("PublicationStart",filled("""/** Answers when a question was first written in this team's record, or `null` for one it doesn't hold. Given by the composition root from `slice/inquiry`. */
export type QuestionBegun = (finding: Id<"INQ">) => Instant | null;"""))
p.doc("PublicationStart",("and the reader of a project's owners, the one `kernel/record` is given.","the reader of a project's owners, the one `kernel/record` is given; and the reader of when a question was begun, by which a finding new to a copy put back needs no comparing."))
p.raw("  readonly projects: ProjectReader;\n};","  readonly projects: ProjectReader;\n  readonly begun: QuestionBegun;\n};")
p.doc("findingEdition",("a deleted edition's among them, so no number is given twice.",
 "a deleted edition's among them. A version an owner found that this copy lacks has the number it was published under (`settleFinding`). Where a copy was put back since the question was begun, and no owner has said since what of it was published, the number is worked out from what is held here and may have been given to another text, so `clearEdition` refuses it (`numbers_unsure`), but for a version held here, which keeps its own. So no number is given twice."))
i=p.t.index("export declare const findingEdition"); j=p.t.index("\n\n",i)
p.t=p.t[:j]+"\n\n"+filled("""/** Takes the handle, a question with its project, every version of it that the owner knows to have been published and that this copy lacks, by its number and the digest of its signed text, oldest first and none left out between, and an owner of the project; and settles that finding's numbers since a copy was last put back, or refuses. None given says that nothing later was published, in whichever case. It is the owner's word, as `settleNumbers` of `slice/public-docket` has it: no check here can tell, the project is the caller's word where no edition held here has the finding, and the caller records first who said it and when, where members read it. It may be said again when another comes to light. */
// canon:6cn64k — A finding serves many cases, and a project may span several
export declare const settleFinding: (
  publication: Publication,
  of: { readonly finding: Id<"INQ">; readonly project: Id<string> },
  later: readonly { readonly edition: number; readonly sha256: Sha256Hex }[],
  owner: Actor,
) => Outcome<true, SignerNotOwner | NumbersUnsure>;""")+p.t[j:]
# V2
p.doc("carryFile",("since nothing else ever removes one that nothing names.","since nothing else ever removes one that nothing published carries, not even one destroyed for cause and brought here again meanwhile."))
p.doc("CarriedDropped",("or something committed names it, an edition or an entry, deleted since or not, so it stays.","or an edition or an entry that is published carries it, so it stays. One from which it was deleted for cause carries it no more."))
p.doc("dropCarried",("unless anything ever committed names it. No ground is asked, since nothing was published.",
 "unless something published still carries it. No ground is asked: it was never published, or all that carried it was deleted for cause, by entries that give the ground, and it was stored again by an act that was under way. So what was destroyed for cause doesn't stay, and `destroyedAt` holds."))
i=p.t.index("export declare const dropCarried"); 
p.raw("// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening\nexport declare const dropCarried","// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening\n// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why\nexport declare const dropCarried")
# V7
p.doc("publishedEdition",("a newer one is said and never put in its place.","a newer one is said and never put in its place. In a copy put back it may lack what was done since, as the file's head says."))
p.doc("readPublishedFile",("So no file is answered whose words another read withholds.","So no file is answered whose words another read withholds. In a copy put back, an order by an entry that the copy lacks withholds nothing until it is placed again, as the file's head says."))
# V8 in publication
p.doc("startPublication",("Of a document deleted from an edition that stays it removes likewise each file of that document,","Of a document deleted from an edition that stays it removes likewise each file of that document, an archive that held it and came with another among them,"))
# V11
p.doc("casesResting",("The composition root fills the reader from `intake/capture`, gives what this returns to its `registerRestingReader`, and names this package among `CaptureStart.resting`.",
 "The composition root fills the reader from `intake/capture`, gives what this returns to `registerRestingReader` of `intake/withholding`, and names this package among `WithholdingStart.resting` there."))
# V3
p.doc("publishedRemovedUnderHold",
 ("a page of what was deleted, an edition whole or one document of it, and was destroyed","a page of what was deleted, an edition whole, one document of it or the copy an entry carried, and was destroyed"),
 ("with the document's fingerprint, or `null` for an edition, its project,","with what it was, a document by the fingerprint `deletionsOf` of `slice/public-docket` gives of it and a copy by the entry that carried it, its project,"))
p.raw("""    readonly edition: EditionRef;
    readonly material: Sha256Hex | null;
    readonly project: Id<string>;
    readonly ground""","""    readonly what:
      | { readonly was: "edition"; readonly edition: EditionRef }
      | { readonly was: "document"; readonly edition: EditionRef; readonly material: Sha256Hex }
      | { readonly was: "copy"; readonly docket: EntryRef };
    readonly project: Id<string>;
    readonly ground""")
p.save()
