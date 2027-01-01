# Walk 4, findings (copy `hold`, b5c490602a, 1 January 2027)

**WEIGHT 1: one.** 4-11 (the prepared text of a case under the hold is destroyed for good, unlocked and untold, once a document it quotes is removed as given in confidence). Seen in the store, on no screen. Nobody was refused, asked or told anything by which they learned of a hold that they can't see, and nothing removed was found readable elsewhere.

## 4-1. [notice nsa38a19a] Litigation hold: after a hold is placed, and after pressure is recorded, the form stands there still filled. Weight 4
Ann. After "Recorded by ann, January 1, 2027 at 2:37 AM." the sentence still stands in "What the dispute is about, in one sentence" and "cleo" is still ticked; under "Pressure from elsewhere" the day, the kind and the words. So the next hold would begin with the sentence and the names of the last, which another reader isn't meant to get, and nothing but the small line says that the first was kept.

## 4-2. [notice nsa38a19a] Litigation hold: under "Who is told of it" Ann's own name is offered too, and "Nobody else" can stand ticked beside a name (read in `hold-told.ts` `namedIn`, not tried). Weight 5

## 4-3. [notice nsa38a19a] Litigation hold: whoever may not see the project is offered to place a hold on it all the same. Weight 4
Cleo and Gil, at the project's address, hold or none alike (so nothing is told): "There is no such project that you can see.", and below it the whole form, "What the hold is on: The project: Project", and "Some of what you could choose from couldn't be read just now."

## 4-4. [notice n5q042jw6] Document: the refusal under a hold has no way to the hold. Weight 3
Ann, who placed it, on `told-of-the-decking.docx`: "Refused. A litigation hold covers this, so it can't be removed as given in confidence until the hold is released. Limit the document to fewer projects meanwhile, or wait until the hold is released. Nothing was changed." No link beside it, nor anywhere on the document's page, to Litigation hold, nor whose hold it is (Ben and Sol, who didn't place it, would read the same). Of the two things advised the first can't be done here: the paper is limited to one project already.

## 4-5. [notice nsa38a19a] Litigation hold: a hold on a project doesn't count the document that the project's own question, case and determination rest on, and nothing says so. Weight 3
Ann held "The decking contract" and then removed, as given in confidence, the minutes' page, the one thing under its finding. It isn't refused and she isn't told that it was covered. It is right by the rule, since a paper that the whole team sees can't be refused without telling of the hold, and the copy is locked. But the page tells her "A hold on a project covers its actions and its cases. To cover something else as well, place another hold there.", and for a document there is no "there": a hold goes on an action, a case or a project only. What she is told after Gil's removal of the letter (4-7) she would so never be told of the evidence itself. Read: `slice/litigation-holds/src/reach.ts` `placeIn` → `focusOf`, which for a team-wide document names no project.

## 4-6. [notice nsa38a19a] Litigation hold: of a document removed for good it says "A name that could not be read just now". Weight 3
Ann, after the lawyer's letter went: "Placed for: Recorded outside any action | A name that could not be read just now", and the same under "Pressure from elsewhere". It won't be read later either. It is gone, and she was told so in her queue.

## 4-7. [notice nt7b9fd44] Queue: the word to whoever placed the hold says "About Which one this is about can't be told here." Weight 4
It stands under "Under no question or project you can see", though the hold is on "The decking contract", which she owns. "See to it on its page" does lead to the hold.

## 4-8. [notice na5khgqaf] Case and Publish: of a finding whose document was removed for good they say that somebody else can still see it. Weight 2
Ann and Sol, both owners, after step 6, under "What it still needs" and "What would stop it now": "Something the case rests on is outside what you can see. Another owner who can see it can prepare it. | Finding 1", and four times "This part can't be read just now." Nobody can see it, and it won't come back. The same page knows it: "It is gone." stands further down, at "What it cites" and in the search. The cause read: `slice/case-checks/src/compose.ts` wants `in_your_sight` of every absent entry, whatever made it absent; no hold is asked there. An owner is so sent to look for an owner who doesn't exist, in place of reopening the question or taking the finding out.

## 4-9. [notice n3w0kn4bs] Your notes: the form for deleting squeezes the note to a narrow strip beside it. Weight 5
Ann, Cleo, wide screen (picture `07-asked.png`): "I was at the pier on 2 September 2026, ..." runs in five lines of two or three words, its day far below, and "Change | Make something from it" slide to the middle.

## 4-10. [notice n6ba6t6mm] The copy's log has `"threw":["renditions-copies"]` here too. Weight 3, cause not known
Twice more in the minute after the copy was started again at 07:02 UTC; and once, at about 06:48 UTC, when a file that Ben had just added was removed for good a few seconds later; no screen said anything. The same as 1-18. By the code (`slice/renditions/src/consuming.ts`) a copy is begun for each document that comes into use; why it throws the log doesn't say.

## 4-11. [notice n2zjcwr20] Store: the text of a prepared case under the hold is destroyed, with no locked copy and no word, by a removal that itself only locks. WEIGHT 1 (lost for good)
The seed's prepared edition of "The contract for the decking" (`PREP-2027-xhdn41fsx0gfxk88`, asked of every owner to agree to) stood when the hold was placed on its project. Ann then removed the minutes' page as given in confidence (step 6): the page itself went to a locked copy, file and all. 23 seconds later, at 06:42:12 UTC, the prepared case was made void ("finding_moved", "material_removed", "check_fails") and its text deleted: `project__slice_case_preparation__case_text` has no row of it, none of the locked copies has it, and "civicsmith-case/1" is found nowhere in the store or among the kept files. Of the rows that went with the two papers it is the only one of a member's work that isn't locked; the rest are search words, counts and working rows that are made anew.
The hold covers it ("A hold on a project covers its actions and its cases."; "Keep everything a legal dispute may reach."), and the package's own rule is that under a hold the text "is kept until the hold is released". What gives way is `slice/case-preparation/src/voiding.ts` `clearText`: `if (isHeldBack(...) && moved?.expunged !== true) return false; dropText(...)`. That exception was made for a removal that goes on under a hold, as unlawful to hold or by a court's order. It takes one that is only locked for the same, since `moved.ts` of `slice/case-checks` says `expunged` of both; and `dropText` runs in a plain commit of the consumer, without `askHoldOf(..., { follows })`, by which `slice/case-evidence` has its own rows go the way that the document went (`5qbxm3`: "What is removed because a document was goes the way that the document went.").
The screen says that it was kept: at the release Ann reads "what was kept for it alone is destroyed at once, for good: earlier versions of a case's draft, and the texts prepared of cases that are void or ended." It had been gone for half an hour by then.
So whoever wants a held case's prepared text gone needs only to remove one paper that it quotes. Seen once; the seed has one prepared case, and its finding can't be prepared again without the page.

## 4-12. [notice nsa38a19a] Litigation hold: once a hold is released, its page shows no more what the dispute was about, nor who was told. Weight 4
Ann, after the release: "Released The decking contract | By ann | Why: ... | Released · By ann · January 1, 2027 at 3:03 AM | Why it was released: ...". The button "What the dispute is about, and who was told" is gone with the release, though both are in the record, and Cleo and Dan still read the sentence in their queues.

