# H2: slice/public-read, ui/published, edge/words

H2-1 defect packages/ui/published/src/case.ts:180-190 (goneFrom)
The note in a withheld document's place is found only by the fingerprint the ORDER names (a `material` part, or a `file` path cut by a pattern of this file's own), not by what is withheld in THIS edition. `Withholding.part` is "the part as the order names it", and an order reaches a document in every form. Two cases get no note, and the evidence row goes on offering "Open the file", which the door then refuses `file_withheld`: (a) a part `entry` (it names the document the entry states, "as a `file` names one"; publication's reach.ts `case "entry"` withholds its files and public-docket's reachOfFiles stamps each edition that carries them with `{part: entry, at: null}`): `part` is neither `material` nor `file`, so goneFrom gives null; (b) a part `file` that names the document by its other fingerprint (order on edition A's `materials/<plain>/original`, edition B states it `<sealed>` with a copy): B's withholding holds A's path, so the map's key is not B's `held.sha256`. In both, facts stay whole, since a file part withholds nothing said of the document.
Breaks t5w5rx (whichever form; each edition carries a note), contract Withholding ("always said, where the thing would have stood"), the row of OWED on n91sf3k3j.

H2-2 defect packages/ui/published/src/case.ts:181-206
Two orders over one document: `new Map([...])` keeps the last entry for a key, and `standing.withheld` lists the earliest order first, so the note names the order placed LAST, with its reason. Everywhere else, and by the contract's `Withheld` ("by the one placed first, where several withhold it"), it is the first. The same page's stamp of the first and the door's refusal of the file then name another order than the note.
Breaks public-read contract.ts:808-811.

H2-3 defect packages/ui/published/src/case.ts:281-282; edge/words screens.ts "screen.published.removed-none"
In a copy put back, `removed.next: null` is told as "No later edition stands from which nothing was taken.", a flat statement, also where the same page says that a newer edition may be missing (`to_compare`) or that the last one published is edition 3, which is lacking here (`later_lost`). The reader is told that there is no edition to rely on where one was published. publication's answer is only of what is held here.
Breaks LaterMissing (contract.ts:748-753), 9gnsh8, 8ghvb1.

H2-4 defect packages/ui/published/src/case.ts:356-357, src/docket.ts:508, docket.ts lede; words "screen.published.corrections-none", "screen.docket-public.lede"
In a copy put back whose numbers aren't settled, a case with no entry held says "Nothing has been added since it was published.", on its page and on its docket, and the docket's head always says "Everything that happened to this case after it was published". Both contradict the note beside them and are what nobody here can know; under `later_lost` they are false.
Breaks LaterMissing, 8ghvb1, 72gswq's sense (never that nothing changed).

H2-5 defect packages/edge/words/src/words/codes/slice-public-docket.ts "later_lost", packages/ui/published/src/parts.ts:249-264 (laterNote), public-read contract.ts:748-751
`later_lost` also stands where only entries BEFORE the last held are missing (NumbersStand: "or entries before the last held are missing here"; settleNumbers `isWhole` false with the last edition and entry equal to those held). The page then says "Something later was published, and this team's Civicsmith lacks it", with "The last edition published is edition 2. The last entry on its docket is entry 7", both of which are shown on it. The reader is told something false and not that an entry between is missing. The doc comment of LaterMissing leaves the case out too.
Breaks public-docket NumbersStand.

H2-6 gap packages/app/plane/src/door.ts:509-528 (publicFile)
`PublicFile.laterMissing` is filled and nobody says it: the one server of files gives the bytes with no word or header of it, and the page's links to the complete edition, the case file and an opened seal lead straight to it. A reader who takes a file by its address in a copy put back is told nothing.
Breaks contract.ts:14-15 ("every file of that case says that something later may be missing") and 1226-1228 ("which whoever serves it says beside it").

H2-7 gap packages/edge/words/src/words/outside/refusals.ts:181, 88-91, 287
Refusals of a copy put back. `edition_unknown` was mended to "is held here", but `case_unknown` still says "There is no such published case.", though a case published after the copy was made is one. `entry_unknown` of `readDocketEntry` has no words of its own (`"public-read": {}`), so a stranger who follows a citation to a lost entry reads "The history holds no such entry that you can see, or it no longer stands. Open the history again.", which is of another thing and says it may have been undone.
Breaks LaterMissing, 9wmqq4, 8ghvb1.

H2-8 gap packages/slice/public-read/contract.ts:940-946 (FindingPage), 1095
"None listed therefore says that no published case has the question" is not so in a copy put back, where a case or an edition published since may have it, and the page, unlike a fingerprint's `not_published` (`putBackAt`), has no field to say so. A fingerprint `withheld` says nothing of it either, though the order may have been ended by a lost entry.
Breaks contract.ts:14-15 and the page's own promise.

H2-9 gap packages/ui/published/src/findings.ts:299-309, 437-450; packages/ui/entry/src/front.ts:147-185
`laterMissing` of a finding's other published editions, and of the cases on the team's front page, is answered and never drawn. After an owner has settled one case and not another, the first one's page lists the other's edition, its grades and standing as sure; and the public front lists cases with no word of it, though the list in cases.ts says it.
Breaks LaterMissing; numbersOf ("Whoever shows a published case from a copy put back says by it that something later may be missing").

H2-10 gap packages/ui/published/src/parts.ts:112-120 (stoodAs)
An edition named elsewhere than on its own page is marked deleted, withdrawn or ordered, and not where a document was destroyed in it: nothing of `document_deleted` stands beside it in the head's list of editions, under another case's finding, or (cases.ts:52-63) in the list of cases, so it looks untouched, against the function's own words ("a word for each, or nothing where it stands").
Breaks 693q64, 9gnsh8.

H2-11 gap packages/slice/public-read/src/pulled.ts:476-486 (removedOtherwise)
Meant to refuse a page that says otherwise of what was taken than its stamps, it lets three through: `removed: null` though an order withholds something now (`standing.withheld` not empty, with its `ordered` stamp); a `by` that leaves some stamps out, or holds one of an order that has ended; and a `next` from which something is withheld or was destroyed, or that isn't the newest such. A copy that would build on the edition is then told nothing, or sent to an edition that was itself reached.
Breaks 9gnsh8, RemovedFrom's definition.

H2-12 gap packages/ui/published/src/case.ts:213-224 (orderedTo)
A part `file` is said as "A file", without which, even where its path is a document's, which names that document as a `material` does. The stamp's "what was done" then tells no reader which document was sealed where the order was given by path.
Breaks Stamp ("says what was done, by its effect and its parts"), t5w5rx.

H2-13 standard docs/engineering/slices/port/OWED.md:270, 223
The row of the note of a court order (`n91sf3k3j`) still stands, saying that the screen draws only a link; and the half of row 223 on the withdrawn response's drawing and words is done and still listed. The task has the row met here.

## After reading the account
No new fault. Its tradeoff "named under its other fingerprint, the file's link stays" is H2-1 (b), and it doesn't mention (a), a part `entry`. "A page that leaves out one of several stamps is read" is part of H2-11; it doesn't mention `removed: null` under a standing order. Lists "give the stamps, which say what was taken": the screens don't draw them there (H2-10). app/plane (H2-6) and ui/entry (H2-9, front.ts) are named under "Must act", so the promise there is unmet but routed. OWED.md's rows are said to be met and still stand (H2-13).
