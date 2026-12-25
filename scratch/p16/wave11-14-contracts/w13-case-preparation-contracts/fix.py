import re
P="docs/engineering/slices/splits/contracts/"
def norm(s): return s
def edit(f,prs):
    t=open(P+f).read()
    for a,b in prs:
        # match comment prose across line breaks
        if t.count(a)==1: t=t.replace(a,b); continue
        rx=r'(?:\s*\n\s*(?:\*|//)?\s*|\s)'.join(re.escape(w) for w in a.split())
        m=re.findall(rx,t); assert len(m)==1,(f,len(m),a[:70])
        t=re.sub(rx,lambda _:b,t)
    open(P+f,"w").write(t)

edit("slice-case-evidence.ts",[
# V11
("(`slice/content`'s `originalSeal`)","(`originalSeal` of `slice/renditions`)"),
# V10
("It is a digest under a secret kept here, over everything told and everything it was worked out from, what was withheld from the caller included.",
 "It is a digest under a secret of the package that shows it, over everything told and everything it was worked out from, what was withheld from the caller included."),
# V8
("import type { CaseDraftId, DraftAside,","import type { CaseDraftId, CaseDrafts, DraftAside,"),
("  readonly copies: ReviewCopies;\n","  readonly caseDrafts: CaseDrafts;\n  readonly copies: ReviewCopies;\n"),
("the handles of the packages that hold what a case rests on; authority's readers; the reader of a member's cover;",
 "the handles of the packages that hold what a case rests on; the drafts, read by `draftHeld` for a member outside the project and by the consumer; authority's readers; the reader of a member's cover;"),
# V12
("what an owner said of how they know, `null` for not yet; and `unsaid`, the words for the document whose members may see the source and haven't said whether they know them.",
 "what an owner said of how they know, `null` for not yet; and `unsaid`, the words for the document whose members haven't said whether they know them, but for one who, as they last chose their level, might not see the source (`chooseCredit`)."),
("A member who hasn't said is never taken to know, and one who may not see the source is stated as not knowing them, which tells nobody that it was so.",
 "A member who hasn't said is never taken to know, and nothing is stated of one in `unsaid`, as of whoever chose before that note was made, until they choose again. One who might not see the source is stated as not knowing them, which tells nobody that it was so; the next request asks one who came to see it."),
("A member whose word for a document of a withheld source it would carry, who may see that source (`chooseCredit` notes it) and hasn't said whether they know them, is asked for that too.",
 "A member whose word for a document of a withheld source it would carry, and who is in `unsaid` of `SourceHere`, is asked for that too, whatever level stands."),
("For a word for a document whose source is withheld, it notes whether its member may see that source, which only their own call can tell.",
 "For a word for a document it notes of each source, named or withheld, whether its member may see them, which only their own call can tell; one stated later has no such note. It is told to nobody."),
("The requests put to members and the secrets by which","The requests put to members, whether they might see a source, and the secrets by which"),
# V1
("Takes the handle, the context of the member who prepared a case, or `null` where nobody asks, the draft, what the case rests on and the instant it was prepared, and returns at once, waiting for nothing, everything of it that stands no longer, with the document it concerns; `untold` says that something could not be read or, with no context, that who gave a document may be told otherwise now, which only that member's own session can judge.",
 "Takes the handle, the context of the member who prepared a case, or `null` where nobody asks, the draft and what the case rests on, and returns at once, waiting for nothing, everything of it that stands no longer, with the document it concerns; `untold` says that something could not be read. What may be told of a source, its consent included, only that member's own session can judge: with no context nothing is said of it, and whoever asks goes by `attributionsChanged` of `intake/sources`."),
("  pins: readonly EvidencePins[],\n  since: Instant,\n) => {","  pins: readonly EvidencePins[],\n) => {"),
# V9
("Under a litigation hold the confidential ground waits, and the other three go on. An acknowledgment's reason is",
 "Under a litigation hold on the project, or on any case of it, the confidential ground waits, and the other three go on. An acknowledgment's reason is"),
("the expungings there that went on while a litigation hold covered the project, or could not be asked, in order,",
 "the expungings there that went on while a litigation hold covered the project or any case of it, or could not be asked, in order,"),
("(`over`: the project, whose hold covers every case of it)","(`over`: the project, whose hold covers all that is here, as one on any case of it does)"),
])

L=lambda *x:x
t=open(P+"slice-case-checks.ts").read()
# V3: rows as exact lists
i=t.index("export declare const CHECKED: EachOnce<{"); j=t.index("}>;",i)
body=t[i:j]
def row(m):
    a=re.sub(r'\s+',' ',m.group(1)).strip().rstrip(',').split(', ')
    assert len(a)==5,a
    a[:3]=["[]" if x=="never" else "["+", ".join(x.split(" | "))+"]" for x in a[:3]]
    if a[3:]==['"now"',"true"]: a=a[:3]
    return "CheckedLine<"+", ".join(a)+">;"
body=re.sub(r'CheckedLine<(.*?)>;',row,body,flags=re.S)
t=t[:i]+body+t[j:]
open(P+"slice-case-checks.ts","w").write(t)
edit("slice-case-checks.ts",[
("""export type CheckedLine<W, V, T, A, L> = {
  readonly wants: readonly W[];
  readonly voids: readonly V[];
  readonly told: readonly T[];
""","""export type CheckedLine<W, V, T, A = "now", L = true> = {
  readonly wants: Readonly<W>;
  readonly voids: Readonly<V>;
  readonly told: Readonly<T>;
"""),
("and `last`, whether the last look asks it too, which waits for nothing. */","and `last`, whether the last look asks it too, which waits for nothing. Each list is exact: one that lacks an entry, or has another, doesn't compile. A line that says neither of the last two is judged as things stand, by the last look too. */"),
('CheckedLine<Wanted["want"], MovedCause, MoveTold, "now" | "prepared", boolean>','CheckedLine<Wanted["want"][], MovedCause[], MoveTold[], "now" | "prepared", boolean>'),
('T[C] extends CheckedLine<infer W, infer V, unknown, unknown, unknown> ? W | V : never;','T[C] extends CheckRow ? T[C]["wants"][number] | T[C]["voids"][number] : never;'),
('"order_moved", "edition_overtaken", "preparer_changed"]','"order_moved", "edition_overtaken", "preparer_changed", "material_removed", "check_fails"]'),
# V6
("/** The check each thing wanted would fail were the case published without it,",
"""/** The cause a held case is void by for each reason the published record would refuse it; `null` for one that passes or
 *  settles nothing, such as a file on its way out or numbers that two copies of the team gave: it is `untold`. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export declare const FORESEEN_VOIDS: {
  readonly [R in EditionRefusal]: R extends "edition_held" | "edition_deleted" | "edition_stale" | "finding_edition_differs"
    ? "edition_overtaken"
    : R extends "material_under_order" | "words_under_order" | "material_unlawful"
      ? "order_moved"
      : R extends "signer_not_owner"
        ? "preparer_changed"
        : R extends "bytes_unknown"
          ? "material_removed"
          : R extends "case_not_drawn" | "case_other_project"
            ? "check_fails"
            : null;
};

/** The check each thing wanted would fail were the case published without it,"""),
("`edition_overtaken` is that another edition of the case was published since, or another edition it states moved on;",
 "`edition_overtaken` is that another edition of the case was published since, another edition it states moved on, or another case published a version of a finding it states;"),
# V7
("or whether something is a person's. */","or whether something is a person's; or something was left out for the hour it tells, or put back. */"),
# V2
("a person named without a basis, a tie,","a person named without a basis or on another than was recorded, a tie,"),
("a stake, the counsel mark, whether whoever prepared the case is an owner still, a withdrawal that waits. One made",
 "a stake, the counsel mark, a withdrawal that waits, what the published record would refuse (`foreseeEdition` of `slice/publication`), whether whoever prepared the case is an owner still and may see what it states, and the basis and cites of each person it names, as its draft has them (`draftHeld` of `slice/case-drafts`). Of a thing not open to every member the case keeps which projects open it: it is seen by whoever has joined one, or, of a question, while one isn't hidden. One made"),
("  CounselMatterReader,\n","  CounselMatterReader,\n  HiddenReader,\n  JoinedReader,\n"),
("import type { CaseDraftId, DraftAside,","import type { CaseDraftId, CaseDrafts, DraftAside,"),
("  readonly copies: ReviewCopies;\n","  readonly caseDrafts: CaseDrafts;\n  readonly copies: ReviewCopies;\n"),
("  readonly owners: ProjectReader;\n","  readonly owners: ProjectReader;\n  readonly joined: JoinedReader;\n  readonly hidden: HiddenReader;\n"),
("one kept is read anew, by the findings and versions it pins, whatever its draft says by now,","one kept is read anew, by the findings and versions it pins, whatever its draft says by now but for the basis of each person it names,"),
# V5
("whether it may be published as it stands, but for the owner's word on their ties; every fault,",
 "whether it may be published as it stands, but for the owner's word on their ties; `foreseen`, whether the published record was asked all that it would refuse, `false` while something wanted leaves no text to ask it of; every fault,"),
("  readonly ready: boolean;\n","  readonly ready: boolean;\n  readonly foreseen: boolean;\n"),
("but for a new case that it has no id yet. What a case reaches and doesn't state, the archive or file behind a document, it asks of `orderOver` and `unlawfulOver` of `slice/public-docket`.",
 "but for a new case that it has no id yet. That takes a text; an order or a deletion waits for none: `orderOver` and `unlawfulOver` of `slice/public-docket` are asked of all that a case reaches, what it states and the archive or file behind it, and each is told once."),
# V1, V6, V7 in whatMoved
("Of the evidence it asks `evidenceStill` of `slice/case-evidence`, with no context, beside the feeds.",
 "Of the evidence it asks `evidenceStill` of `slice/case-evidence`, with no context, beside the feeds: what that tells of a source is `source_lapsed`; of a copy, or of what is covered or left out, `copy_lapsed`; of the rest the cause of the same name. It asks `foreseeEdition` for the preparer, by `FORESEEN_VOIDS`."),
("*Who gave a document may be told otherwise* (`sources`): a cause where the case shows or withholds its source; of any other document it is `untold`.",
 "*Who gave a document may be told otherwise* (`sources`), after the position of the mark: a cause where the case shows or withholds its source; of any other document it is `untold`."),
("What is `untold` is settled by `judgeCase` in the preparer's own session: once that finds the case whole, the mark of an answer given before it began is taken as dealt with.",
 "What moved so is settled by `judgeCase` in the preparer's own session: once that finds the case whole, the mark of an answer given before it began is taken as dealt with, and nothing up to it is `untold` again."),
# V4
("// ---- once it is published ----",
"""/** Takes the handle, what a prepared case rests on and documents, and returns whether it states any of them, or one
 *  stands behind what it states; `null` where that can't be told. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export declare const caseStates: (
  checking: Checking,
  pins: CasePins,
  documents: readonly Id<string>[],
) => boolean | null;

// ---- once it is published ----"""),
# V12 want
("A member whose word for a document the case would carry, and who may see its withheld source, hasn't said whether they know who that is, which the case states. It is asked of them (`askForCredits` of `slice/case-evidence`), and is met by `sayKnowsSource` of `intake/sources`. Whose word it is is not said.",
 "A member whose word for a document of a withheld source the case would carry hasn't said whether they know who that is, which the case states (`unsaid` of `SourceHere` of `slice/case-evidence`). It is asked of them (`askForCredits` there), and is met by `sayKnowsSource` of `intake/sources`, or, of one who may not see the source, as they choose their level. Which of the two, and whose word it is, is not said."),
# V9
("Under a litigation hold the confidential ground waits,","Under a litigation hold on the project, or on any case of it, the confidential ground waits,"),
("while a litigation hold covered the project, or could not be asked,","while a litigation hold covered the project or any case of it, or could not be asked,"),
("(`over`: the project, whose hold covers every case of it)","(`over`: the project, whose hold covers all that is here, as one on any case of it does)"),
])
edit("slice-case-preparation.ts",[
("or moved with a bearing on the case that is not worked out yet (`CaseMoved.untold`) | the next read; or its preparer's (`readPrepared`, `recheck`) |",
 "or moved with a bearing on the case that is not worked out yet (`CaseMoved.untold`) | the next read; or its preparer's act (`settlePrepared`), or signing (`recheck`) |"),
("only a session of whoever prepared it can work that out, as they open the case (`readPrepared`) or sign it (`recheck`).",
 "only a session of whoever prepared it can work that out, as they settle it (`settlePrepared`) or while they sign it (`recheck`)."),
("The text says what a stranger would read, so a source it withholds is withheld here too. Where its preparer reads it and everything holds, it is noted that whatever had moved by then has no bearing on the case, so that it reads held again; that is no act of theirs. Admitted",
 "The text says what a stranger would read, so a source it withholds is withheld here too. It changes nothing, where the case stands included. Admitted"),
("/** The check does not stand: it is void, or the edition is published. To the package that signs",
"""/** Takes a prepared case that reads `undetermined`, and works out whether what moved bears on it: judges it whole, over
 *  its own text, as `recheck` does, which only a session of whoever prepared it can; and answers it as it then stands.
 *  Where every check holds it reads held again, whatever had moved before the act began being noted as without bearing
 *  on it. Where one fails, or something is wanted, it is void for good, by the cause `CHECK_VOIDS` of
 *  `slice/case-checks` gives that check, and by `check_fails` where it gives several and none is told of; of what the published record would refuse, by
 *  `FORESEEN_VOIDS`. Where something still can't be read or told, it stays `undetermined`, and nothing is written; nor is it of one that reads
 *  otherwise. Admitted to a session of the owner who prepared it. Rung: reversible. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export declare const settlePrepared: Op<
  { readonly project: string; readonly preparation: string },
  PreparedShown,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | PreparedByAnother,
  "authored"
>;

/** The check does not stand: it is void, or the edition is published. To the package that signs"""),
("It writes nothing but the note that `readPrepared` makes too.","It writes nothing but the note `settlePrepared` makes, that what had moved has no bearing on the case."),
("A check that could not be made is a fault or a want, never passed over: a case is ready only",
 "A check that could not be made is a fault or a want, never passed over, and `foreseen` says where the published record could not be asked yet: a case is ready only"),
("(`endHold`), or","(`endHold`), or") if False else ("those of other projects than the ones named that are held, or can't be told, and state it.",
 "those of other projects than the ones named that are held, or can't be told, and state it (`caseStates` of `slice/case-checks`)."),
("Under a litigation hold the confidential ground waits,","Under a litigation hold on the project, or on any case of it, the confidential ground waits,"),
("while a litigation hold covered the project, or could not be asked,","while a litigation hold covered the project or any case of it, or could not be asked,"),
("(`over`: the project, whose hold covers every case of it)","(`over`: the project, whose hold covers all that is here, as one on any case of it does)"),
])

edit("slice-case-evidence.ts",[
("It is the end of one chain of calls in one turn: `slice/case-preparation` asks `slice/case-checks`, which asks here. It is answered","It ends one chain of calls in one turn, asked by `slice/case-checks`. It is answered"),
("What stands behind is never stated and told to nobody: a court order, a deletion as unlawful to hold, a withdrawal and an expunging are asked of it as of the document.","What stands behind is neither stated nor told, but orders, deletions, withdrawals and expungings are asked of it too."),
("What a case says of a document is worked out here alone and asked for whole: the package above states what it is given.","What a case says of a document is worked out here alone, and stated above as given."),
("ended.  A second call","ended. A second call"),
])
edit("slice-case-checks.ts",[
("What a case is composed of is read once and stated from that. What moves is told by three kinds of thing, and what a case rests on (`CasePins`) keeps one for each cause: a feed's position, read before anything is composed, so that nothing slips between; the act by which a thing came to stand so, and not what it says, so that a change undone is seen; or how it stood, of what its owner keeps no feed of, which is seen only if it stands otherwise at a look.",
 "What a case is composed of is read once and stated from that. What it rests on (`CasePins`) keeps for each cause what will tell that it moved (`MoveTold`): a feed's position, read before anything is composed, so that nothing slips between; the act by which a thing came to stand so, and not what it says; or how it stood."),
("It asks the published record (`foreseeEdition`), `orderOver` and `unlawfulOver` of what stands behind a document, `whatMoved`, what stands otherwise now of what no feed tells, and, last, `evidenceStill` of `slice/case-evidence`: one chain of calls in one turn, answered from the record and never from what was kept (rule: withheld first, consent last).",
 "It asks the published record as `judgeCase` does, `whatMoved`, and, last, `evidenceStill` of `slice/case-evidence` with that context: one chain of calls in one turn, answered from the record (rule: withheld first, consent last)."),
("Every check a second judging could refuse has one, so no case that signing would refuse is told as held. The three with none are judged of the moment and the words the case was prepared with, which don't move: what was searched, which of its parts began as a machine's draft, and which of its sentences were framed.",
 "Every check a second judging could refuse has one, so no case that signing would refuse is told as held. The three with none are judged of the moment and the words the case was prepared with, which don't move."),
])
def reflow(f):
    import subprocess; old=set(subprocess.run(["git","show","HEAD:"+P+f],capture_output=True,text=True).stdout.split("\n"))
    L=open(P+f).read().split("\n"); out=[]; k=0
    lead=re.compile(r"^(\s*)(/\*\*|\*|//)( ?)(\s*)(.*)$")
    while k<len(L):
        if len(L[k])<=120 or L[k] in old or not lead.match(L[k]) or "canon:" in L[k] or "| " in L[k][:9]: out.append(L[k]); k+=1; continue
        ind,mk,_,sp,txt=lead.match(L[k]).groups()
        bullet=txt.startswith(("- ","* "))
        # following lines of the paragraph
        acc=[txt]; k+=1
        def ended(x): return x.rstrip().endswith("*/")
        while not ended(acc[-1]) and k<len(L):
            m=lead.match(L[k])
            if not m or m.group(2)=="/**" or not m.group(5) or m.group(5).startswith("- ") or m.group(5)=="/" or m.group(5).startswith("canon:"): break
            acc.append(m.group(5)); k+=1
        words=re.sub(r" \*/$","\0*/"," ".join(acc)).split(" "); words=[w.replace("\0"," ") for w in words if w]
        cont_mk="//" if mk=="//" else "*"
        base=ind if mk=="//" else (ind+" " if mk=="/**" else ind)
        extra=sp+("  " if bullet else "")
        if mk=="/**": first=ind+"/** "; rest=ind+" *  "
        elif mk=="//": first=ind+"// "+sp; rest=ind+"// "+extra
        else: first=ind+"* "+sp; rest=ind+"* "+extra
        cur=first; new=True
        for w in words:
            add=w if new else " "+w
            if len(cur+add)>120: out.append(cur); cur=rest+w
            else: cur+=add
            new=False
        out.append(cur)
    open(P+f,"w").write("\n".join(out))
for f in ["slice-case-evidence.ts","slice-case-checks.ts","slice-case-preparation.ts"]: reflow(f)
