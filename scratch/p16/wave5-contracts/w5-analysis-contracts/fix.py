import re
P="/home/user/w5-analysis-contracts/docs/engineering/slices/splits/contracts/substrate-"
def flat(s): return re.sub(r"\n \*\s+"," ",s)
def doc(text,first="/** ",rest=" *  ",w=120):
    out=[];l=first
    words=text.split()+["*/"]
    for x in words:
        if len(l+x)>w: out.append(l.rstrip()); l=rest
        l+=x+" "
    out.append(l.rstrip()); return "\n".join(out)
class F:
    def __init__(s,n): s.p=P+n+".ts"; s.t=open(s.p).read()
    def sub(s,a,b):
        assert s.t.count(a)==1,(s.t.count(a),a); s.t=s.t.replace(a,b)
    # edit within the doc comment that contains the (reflowed) text a; paragraph-free comments
    def c(s,a,b):
        hits=[m for m in re.finditer(r"/\*\*.*?\*/",s.t,re.S) if a in re.sub(r"\s+"," ",re.sub(r"\n \* ?"," ",m.group(0)))]
        assert len(hits)==1,(len(hits),a); m=hits[0]
        assert not re.search(r"\n \*\n",m.group(0)),a
        body=re.sub(r"\s+"," ",re.sub(r"\n \* ?"," ",m.group(0)))[4:-3].strip()
        assert body.count(a)==1
        s.t=s.t[:m.start()]+doc(body.replace(a,b))+s.t[m.end():]
    def save(s): open(s.p,"w").write(s.t)
d=F("datasets")
d.c("the SHA-256 of its canonical bytes, one fingerprint whatever delimiter the source used. A table has no other identity.",
 "the SHA-256 of its canonical bytes, in which each row stands with the number its sheet gave it, one fingerprint whatever delimiter the source used. So every declaration of one key has the same rows under the same numbers, and cells that stand at other rows of a sheet are another table. A table has no other identity.")
d.c("A draw's key: the SHA-256 of the set or table it is drawn from, its seed, size, method and question, and of the project it names as its focus where it names one, so a draw made in a project, and the visits to it, are never answered for the same draw made outside.",
 "A draw's key: a SHA-256 over what was asked of it and an id made at random as it is recorded, so that nobody can work out the key of a draw they don't see, and one made in a project, or with the visits of another recording, is never answered for the same draw recorded elsewhere.")
d.c("The same draw again answers the one held.",
 "The same draw again (of the same set or table, seed, size, method, question and project) answers the first held that the call sees; where it sees none, the draw is recorded as the caller's own, under a key of its own, with no visit, and nothing tells that another is held.")
d.sub("// canon:maxqyy — A draw is a mechanical selection, not the machine choosing what to look into\nexport declare const recordDraw",
 "// canon:maxqyy — A draw is a mechanical selection, not the machine choosing what to look into\n// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent\nexport declare const recordDraw")
d.c("or, for a frozen table of uses, its weakest act's.",
 "or, for a frozen table of uses, its weakest act's; or `no_capture`, undetermined since nothing captured and no visit stands behind it, as behind a set, and a draw with no question or no visit.")
d.sub('// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation\'s grade is its weakest input\'s\nexport type CountedGradeWhy = "capture" | "derivation_cap" | "testimony";',
 '// canon:8ghvb1 — Undetermined is a first-class answer\n// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation\'s grade is its weakest input\'s\nexport type CountedGradeWhy = "capture" | "derivation_cap" | "testimony" | "no_capture";')
d.c("a set's, and a draw's with no question or no visit, undetermined;","a set's, and a draw's with no question or no visit, undetermined (`no_capture`);")
d.save()
a=F("analysis")
a.c("its capture's grade; capped by how it was derived;",
 "its capture's grade, or a calculation's own; capped by how it was derived;")
a.c("undetermined where the file's formula could not be read.",
 "undetermined where the file's formula could not be read; or `no_capture`, a set's, or a draw's with no question or no visit, undetermined since nothing captured and no visit stands behind it.")
a.sub('"engine_unmeasured" | "formula_unread";','"engine_unmeasured" | "formula_unread" | "no_capture";')
a.c("The recompute at acceptance differs from what is stored; the detail names the differing result. Nothing is written. Of a workbook: a cell for which the engine gives another value than the file cached, which `recomputeWorkbook` names.",
 "The recompute of a recipe at acceptance differs from what is stored; the detail names the differing result. Nothing is written. A workbook is never refused so: no result of its own is stored to differ from.")
i=a.t.index("/** A workbook was not worked out again whole"); j=a.t.index("/** The calculation is already accepted.")
a.t=a.t[:i]+a.t[j:]
a.c("records the caller's acceptance where the recompute agrees; one that differs is refused, nothing written. A workbook is worked out again by the pinned engine, as `recomputeWorkbook` does it, and agrees only where that finds it `agrees`, which volatile cells and stale caches don't hinder; checked in part, or not at all, it is `workbook_unchecked`. That recompute is kept with the acceptance, in one commit, or neither is; what was found of the workbook before decides nothing. Once the engine has answered,",
 "records the caller's acceptance; a recipe whose recompute differs is refused, nothing written. A workbook is worked out again by the pinned engine, as `recomputeWorkbook` does it, and is accepted whatever that finds: that it agrees, differs or was checked in part, or that it is not recomputed here, with why, a file that could not be read among the reasons. That recompute is kept with the acceptance, in one commit, and answered with it, so that whoever accepts learns what was found (`null` for a recipe). Once the engine has answered,")
a.sub("// canon:jcjy2y — Results are recomputed at acceptance, at publication and in the checker, never on a read\nexport declare const acceptCalculation",
 "// canon:jcjy2y — Results are recomputed at acceptance, at publication and in the checker, never on a read\n// canon:2r71bh — Nothing about a workbook is a gate\nexport declare const acceptCalculation")
a.sub("{ readonly calculation: CalculationId; readonly by: Actor; readonly at: Instant },\n  | ArgumentsMalformed\n  | NotAMember\n  | CalculationUnknown\n  | RecomputeDiffers\n  | WorkbookUnchecked\n  | PortRefused\n",
 "{\n    readonly calculation: CalculationId;\n    readonly by: Actor;\n    readonly at: Instant;\n    readonly recompute: Recompute | null;\n  },\n  | ArgumentsMalformed\n  | NotAMember\n  | CalculationUnknown\n  | RecomputeDiffers\n")
a.c("the worker refused it (its code beside); or it is over the worker's bound.",
 "the worker refused it (its code beside); it is over the worker's bound; or, at acceptance alone, its file could not be read (the reader's code beside).")
a.sub('"no_worker" | "worker_refused" | "over_bound";','"no_worker" | "worker_refused" | "over_bound" | "file_unread";')
a.c("with the worker's code when it refused;","with the worker's or the reader's code when it refused;")
a.c("refuses, delays and warns of nothing, and only `acceptCalculation` judges it, by what it then finds itself.",
 "refuses, delays and warns of nothing, its acceptance (`acceptCalculation`) included.")
a.save()
p=F("patterns")
p.c("which reads results through `patternResults` and places them there,",
 "which lists what was noticed for a project by `patternResults`, reads one pattern's by `patternNoticedBy`, and places them there,")
p.c("Read by `slice/understanding`, for all that one finding gathers.",
 "Read by `slice/understanding` where it opens one finding, for all that the finding gathers; the findings of a project it lists by `patternResults`.")
p.save()
