tc-warned: the screens say what a copy put back may lack, and show what intake/sources and intake/inbox newly tell.
On claude/tc-warned (worktree /home/user/tc-warned): 6715b5c0e, eff6191ad (main merged in), 7091c7091. Made from claude/tc-told, which is on main since (697); main at 06978dcc5 is merged in. Not pushed, no pull request: whoever lands the unit does both.

DONE
(a) Where `sourcePartStanding` names any copy, one text (`screen.intake.earlier-missing`, protected) stands as a quiet note by the act, for good:
  - ui/intake Add: "I was handed it" and "Somebody sent it to me".
  - ui/intake Inbox, one item: recording an agreement a source sent, and moving a knock into the record (the second because docs/engineering/slices/port/owed/tc-contracts.md, merged with 700, names it).
  - ui/intake A source: recording an agreement.
  - ui/document, Document: who gave an arrival (`recordGiver`, which that screen alone asks). It is a few lines there: a reading, the dependency intake/source-parts, and the note.
  Where the standing can't be read, the screen says so in the warning's place.
(b) A source: an agreement with an open doubt says so, with the day of the withdrawal, that nothing is shown or published by it until a member says which holds, and two buttons on `settleConsent`, each asking for a reason. A settled doubt says what was said, by whom, when and why.
(c) An item with `fileStayed` says so in the list and on its page, and has neither the safe view nor "Move into the record". Under "What they gave", each document says what was last said to show it genuine: by whom, when, and how, or that the words stayed behind and have to be said again before a case relies on it. A detail that reads `held` and answers nothing is said to be in a part of the copy still closed here.
(d) ui/entry, Hand material: beneath "Send my answer", for everybody alike, that a team which moved may not recognize a secret phrase from before, and that who wants to take an agreement back then tells a member.
(e) The warning goes by the copies alone, never by `kept` or `opened`. Of a doubt, the source is named only where it is another one the member sees. Where it is this one's, or the caller may not see it, the same words stand (a test holds the two alike).
(f) Every changed screen was drawn in Chromium from given answers, at 1280 and 390 pixels, and set beside the drawings. The drawings know none of these states. What was added, and where, stands in docs/engineering/slices/port/ui-drawings.md. The script is shot.ts beside this file (`node shot.ts [screen...]` from packages/ui/interface). In its pictures "could not be read" is only an op the script doesn't answer.

TESTS
Eight added: (a) one a screen (Add, Inbox, A source, Document), (b) one, (c) one for each of three cases. None for (d), since the task asks for none.
`pnpm check packages/ui/intake packages/ui/document packages/ui/entry packages/edge/words` passed after main was merged in; afterwards the formatter alone changed ui files, and those packages were checked again and passed. Biome is clean, the four key lists are current, no citation is stale.

CONTRACT CHANGES
None in any contract. Must act: none. `canon merged --dry-run`, on the last commit, says that no contract notice would be raised.

NOTICES
None open on ui/intake, ui/document, ui/entry or edge/words. None taken or closed.
For the landing: `canon notices --below ui/intake,ui/document,ui/entry,edge/words` listed 88 open ones before main was merged in, all on packages these depend on and this unit doesn't change; edge/words depends on nearly every package. I didn't read them one by one. The nearest is nbewfkkmk on intake/source-parts (`askForParts`), which no screen here asks.

DECISIONS (technical)
- The Document screen is changed here, though it took more than one line, since the op stands nowhere else. Tradeoff: four lines that draw the note stand in both packages, as no screen package imports another.
- On Add the warning stands for "handed" and "sent", not for a file downloaded from a website. Tradeoff: a member who downloaded what a person put up for them isn't warned there, but is on the document's page if they state who gave it.
- An account that relays somebody's words (Add, "What I saw or heard") has no warning: no document is given.
- Of a doubt whose source is null, or this one, the text says "this source, or somebody who may be the same person". Tradeoff: a member who could be told that it is this source's own reads it less exactly, but sees the withdrawal itself in the list; in return nothing tells that a source is hidden.
- What shows a document genuine is read for each document on the page, up to 25 small reads as A source opens, as Document reads its lists. Tradeoff: more requests, against a press for each.
- While that reading loads, nothing stands in its place; when it fails, that is said.
- Evidence of a consent that a closed part holds still reads "There is nothing more to show here": `readConsentEvidence` answers null for several reasons and doesn't tell which.

LEFT FOR OTHERS (docs/engineering/slices/port/owed/tc-warned.md)
claude/tc-screens: choosing a passphrase, opening a part, and what is said on expunging. Its last point in tc-contracts.md, the warning, is met here.

QUESTIONS FOR BOB
None new. q945n7yqb and qs50tj6m6 are still open; the warning never ends, as decided on the first, and nothing here builds what waits for the second.
