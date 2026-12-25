import subprocess,re
P="/home/user/w12-projects-contracts/docs/engineering/slices/port/owed/w12-projects-contracts.md"
s=open(P).read()
D="/home/user/w12-projects-contracts/docs/engineering/slices/splits/contracts/"
for f,l in(("slice-project-stances","\n// ---- a project and its questions ----"),("slice-projects","\n// ---- progress and the gaps ----")):
    t=open(D+f+".ts").read();i=len(t[:t.index(l)].encode());print(f,i,len(t.encode())-i)
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
r("| 82,004 | 83,838 |","| 85,840 | 87,674 |");r("| 64,016 | 66,220 |","| 65,572 | 67,776 |");r("| 81,361 | 83,117 |","| 82,474 | 84,230 |")
r("The items not named under \"Met\" read as they did, word for word, but for the handle they take.","What reads otherwise than on `main` stands under \"Changed\", every item with its reason; every other reads as it did, word for word, but for the handle it takes.")
r("so no limit is kept beside a reference. Of a row the record keeps nothing: it is `untold`, shown to nobody, and doesn't stop a flag from being cleared.","so no limit is kept beside a reference. A thing purged, which would answer as one that everybody could see, is `untold`: `purgedBundle` tells it, and in a copy put back that the record has nothing at all of a bundle that the work names. So the third word that `OWED.md` asks for isn't needed here. Of a row the record keeps nothing, so it is `untold` too: shown to nobody. A flag with such a cause says so to everybody alike (`FlagStands.untold`), and can be cleared.")
r("A statement whose lens has moved still counts, as in `slice/question-keeping`, and shows as bias debt (the third of \"To be settled\").","A statement whose lens has moved still counts, as in `slice/question-keeping`, shows as bias debt (the third of \"To be settled\"), and can be taken off, as an idle one can. One on the claim ends with the conclusion, and with a conclusion on another version.")
r("C4, and `w8-inquiry-contracts`:","`LookAgain` says what it says nothing of: a cited passage that a newer copy changed. `slice/citing` tells who cited it and answers at the citation, and `6qe22n` lets nothing ask it as a page is drawn.\n- The number told with a drawing rises too where the claim adopted, or the version's name, was expunged: `slice/inquiry` passes over a number it has had, and would have kept the claim.\n- C4, and `w8-inquiry-contracts`:")
r("What was removed under a hold: three feeds with `over`, always the project. A member's own words removed so are in none, since the feed would tell of them.","What was removed under a hold: three feeds with `over`, always the project. A member's own words removed so as unlawful to hold are in the journal's, by `5qbxm3`, which has no exception, and nothing says that they were such words. The store's check is asked of any hold in the team, since they are rows of no bundle; whom to tell is found by the project.")
r("- What no design named: `gapsOf` answers `adopted`.","- `closeProject`: for one abandoned, the watches end after authority has closed it, so that none ends in a project that stays open.\n- `ProjectShown.begunFrom`: `projectOrigin` of `kernel/authority` knows a fork alone, and `startFrom` asks for none.\n- What no design named: `gapsOf` answers `adopted`.")
r("whatever `thingsSeen` answers `withheld` in","whatever `thingsSeen` answers `withheld` or `untold` in")
r("a stage held with no record (`discharged`), a statement that counts for nothing (`idle`);","what found no room (`noRoom`), which project it was begun from (`begunFrom`), a stage held with no record (`discharged`), a statement that counts for nothing (`idle`), `stance_unchanged` of `applyInProject`, a flag's cause that nobody can be told (`untold`), and whether anybody looked, `undetermined`;")
r("`project-stances`, contract 84, and `projects`, contract 83, measured;","`project-stances`, contract 88, and `projects`, contract 84, measured;")
r("`project-stances` 82 (84 bound, two checkers), `project-journal` 64 (66 bound), `projects` 81 (83 bound, two checkers)","`project-stances` 86 (88 bound, two checkers), `project-journal` 66 (68 bound), `projects` 82 (84 bound, two checkers)")
r("- Which stance `findingsUnderLens` gives after which: by the entry's instant, then its act.","- `findingsUnderLens` reads many projects, and `WorkProductSource` asks that what finishes later is found after what was read. An instant and an act's id can't promise that. So its position holds, of each project it has given something of, the last `ProjectPosition` given, which only increases; what a page takes from several projects it orders by the instant.\n  - The number told with a drawing is worked out and not kept, since a copy put back has only the bundles: three times the entries, and one more for each of the two that an expunging may take from the latest, the claim adopted and the version's name. `project-drawings` tells it anew when `questionsChangedAfter` has `version_expunged`.")
r("*Stances:*","*Stances:*") if False else None
r("Nobody is told of a conclusion to look at again until 6, since nothing says that a project is open.","Until 6 only a conclusion that a published case rests on is told of as to be looked at again, since nothing says that a project is open.")
a=s.index("- **Asked of Bob,**");b=s.index("\n",a)
s=s[:a]+"- **Asked of Bob,** by whoever lands this, in the form he asked for while he is away, ending \"Do you agree, Bob?\": whether what only the first project's members can see is left out of a project begun from it (`8q1yq0`). It is decided as recommended and built so in the papers. The account of the unit has the options. Who is told that a member removed their own checked words under a litigation hold isn't asked: `5qbxm3` says it."+s[b:]
# changed list
out=subprocess.run(["node","diffsrc.mjs"],capture_output=True,text=True).stdout
fix={"Moved":"names the package of `ProjectShown`","StandsOn":"a version's name that was expunged","StanceListed":"what `lookAgain` says nothing of","drawOn":"`drawingsOf` is `slice/question-reading`'s now","setStance":"names the package of milestones","withdrawConclusion":"C10: what was applied to the claim ends","Milestone":"names the package of `Moved`","Interview":"a step withheld is said to be","RecalledClaim":"a body, a step or a find withheld is said to be, and `looked` may be `undetermined`","readProject":"names the package of `whereEvidenceStands`"}
over={"PROJECT_STANCES":"","STANCE_ID":"its words name the first id kind","conclude":"C4: `limited`; C2: `seen`; the codes that `acceptOwnVersion` adds; C10: statements on the claim","LookAgain":"C2 (`ntmdza55t`): the stamp; a flag set by a replay; the package that finds causes; what it says nothing of","applyInProject":"C10: until when a statement counts, and that one no longer in force or idle can be taken off","CauseWithheld":"names the package of `flagsOn`, and whom nothing is withheld from","findingsUnderLens":"its handle; who sees one; the order it promises","stanceOf":"its handle; what `lookAgain` says nothing of","keepOwnWords":"C12, C15; what is told under a hold","projectsTimeline":"its handle; whom it answers; that a conclusion taken back is there","closeProject":"what the closing ends in the other two packages, and in what order","NeedProgress":"what is counted for all alike; whose reading it is","ProjectShown":"aspirations' package; `begunFrom`","startFrom":"C16 (`nyj7mze7j`) and what follows from its reason; the origin; what finds no room","Need":"C5, item 521 (1) (c): which stages count as held"}
sec="\n## Changed\n\nEvery item of `main`'s contract that a paper keeps under its name and whose words or type are otherwise, by script. New and divided items are under \"Owes\", names, and in the papers.\n"
cur=None;L=[]
for l in out.split("\n"):
    m=re.match(r"^(slice-\S+) \d+ handle alone: (.*)$",l)
    if m:
        if cur:sec+=f"\n- `{cur.replace('slice-','slice/',1)}`: "+"; ".join(L)+"."
        cur=m[1];L=[]
        if m[2]:L.append("the handle alone, "+", ".join(f"`{x}`" for x in m[2].split(", ")))
        continue
    m=re.match(r"^(\w+) \[changed\] (.*)$",l)
    if m:
        n,w=m.groups();w=over.get(n) or fix.get(n) or w
        assert w!="FIX",n
        w=w.replace("its handle is this package's","its handle").replace("slice/inquiry","slice/inquiry")
        w="; ".join(w.split("; ")).replace("; ",", ")
        L.append(f"`{n}` ({w})")
sec+=f"\n- `{cur.replace('slice-','slice/',1)}`: "+"; ".join(L)+".\n"
i=s.index("\n## Owed by others");s=s[:i]+sec+s[i:]
open(P,"w").write(s)
