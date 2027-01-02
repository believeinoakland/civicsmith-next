import subprocess,os
R='/tmp/claude-0/s/003111130468/scratchpad/p18/runs/hn'
rows=[
('slice/determinations','NormShown',"takes `inForce`, `binds`, `versionInForce`, `overridesAt`, `adoptionsOf` of substrate/norms and norm-binding, and the standing of a figure (`factOf`, `statesOf`). For an act of one day the note goes on with the answer; for one of two days, for a provision that went (\"undetermined\"), and for a figure it doesn't, and `normsChangedAfter` calls a letter \"removed\" that stays","A determination that stands on \"in force\" with no word that something bearing on it went","join both days' notes; give the norm's `removed` where a provision is untold; type `binds` as `BindingRead`; `FigureRead.removed`; ask in `changesAt` whether the document is held; keep `removed` out of what `markOf` seals"),
('slice/following','PolicyVersion',"takes `versionInForce` and `inForce` of a policy and of those that take its place","\"Nothing held says why the published copy changed\", though what said so went","`PolicyVersion.removed`, with words on its screen"),
('slice/success-records','carryOutcome',"takes determinations' `NormShown`, `versionInForce` and `adoptionsOf` for what an outcome rests on","Whoever prepares a record builds on \"in force\" or \"binds\" untold","the notes beside `NormJudged`, for the preparer alone and never in what is published"),
('slice/case-checks','startCaseChecks',"takes `binds`, the duty behind a leg, and events","Whoever prepares a case isn't told that \"binds\" is what is left","a want or a notice for the preparer, never in the case's text nor in what it seals"),
('slice/contradiction','CandidateShown',"takes `factOf`, `reconcile`, `portionOf`, and keeps with a candidate the words of its sides. It follows no document whose file gave way (`files` isn't stated)","A conflict that quotes what was removed from a letter; a difference in standing gone unsaid","follow files (`files: true`) for what it keeps, then the note beside the standing"),
('slice/contradiction-acts','Pair',"takes `statesOf` and `factOf`","Two amounts offered as a conflict, which a letter had told apart by their standing","the note on the pair"),
('slice/projects','AmountWanted',"takes `factOf` and `summable`; `amountsFeed` skips a fact that went, so a condition may not be looked at again","An amount that fits its condition, or doesn't, by what is left","take the note of `summable`; let the feed count a fact that is answered no more"),
('slice/escalation','OfficeStanding',"takes `linesConcerning`","\"Nobody oversees this office\", untold that a line went","`removed` with the offices found"),
('slice/action','suggestOffices',"takes `linesConcerning` for whom to address","A list of addressees short of one, unsaid","`removed` with the offices suggested"),
('slice/action-keeping','Addressee',"takes `holderOf`","A former holder shown as today's","the note beside the holder, and its three callers show it"),
('slice/question-reading','LegShown',"takes `connectionsOf` in the whole team's sight and `supersededBy` of a norm","A leg \"none held\", or an account that rests on a norm \"not superseded\", untold","ask again in the member's own sight where it is shown"),
('slice/content','PortionEarns',"takes `connectionFrom`","The machine's mention in place of the one a member chose, unsaid","`removed` on `PortionEarns`"),
('slice/case-evidence','ConnectionBehind',"takes `connectionFrom`","The machine's mention in place of the one a member chose, unsaid","`removed` on `ConnectionBehind`"),
('slice/reevaluation','causesOn',"takes `staleSince` in the scheduler's sight","\"Gone stale\" of a calculation that went, with no word why","ask again in the member's sight where the To-do is told"),
]
TAIL="""

When it shows: not yet. It takes a passage removed from a letter that the team sent, and `removePassage` of intake/withholding refuses every document until app/plane calls `registerSentLetters`, which waits for this. To whom the note goes, and the limit for persons and organisations: items 930 and 931, and the answers of Arch in pull request 935's description.

How sure: read in the code on claude/sm-23-g at cbaf43f00, 27 December 2026; nothing was run. Port B #4 mends it after pull request 935, on whose branch the note stands."""
def go(p,s,body):
    f=f"{R}/{p.replace('/','-')}.md"; open(f,'w').write(body)
    r=subprocess.run(['node','tools/canon/cli/canon.mjs','notice',p,s,f,'--kind','flaw'],capture_output=True,text=True)
    print(p,s,r.returncode,r.stdout.strip()[-60:],'' if r.returncode==0 else r.stderr[-300:])
for p,s,takes,wrong,mend in rows:
    go(p,s,f"What goes wrong: once a passage was removed from a letter that the team sent, an older statement may count again, and pull request 935 has the answer say so in a note, \"something read from this letter was removed\". {p} {takes}. It doesn't hand that note on.\n\nWhat a member would wrongly read: {wrong}.\n\nWhat it breaks: `tnxf4b`, that what rested on something that went is told, and Arch's condition on items 930 and 931 that nobody builds on such an answer without having been told.\n\nWhat to do: {mend}. A note is one call's: nothing kept, sealed, digested or compared may hold it."+TAIL)
names=', '.join(r[0] for r in rows)
go('app/plane','mainProgram',f"What goes wrong: nothing calls `registerSentLetters` of intake/withholding, so `removePassage` refuses every document and no member can have a passage removed from a letter that the team sent. That is meant for now (pull request 935).\n\nWhat it waits for: that everybody who takes an older statement as a premise hands on the note that something went. By their own flaw notices: {names}; and the six page packages, ui/subjects, ui/document, ui/projects, ui/find, ui/settings and ui/entry, which Port #24 has.\n\nWhat to do: once the last of them is on main, and slice/filings offers what tells a letter that was sent, call `registerSentLetters` where the program is composed, in a small pull request of its own. Until then no pull request adds that call.\n\nHow sure: decided by Arch #17 with Port B #4, 27 December 2026.")
