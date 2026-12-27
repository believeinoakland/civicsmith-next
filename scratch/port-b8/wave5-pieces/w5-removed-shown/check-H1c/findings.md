# H1c findings (written before the builder's account was read)

Probes: tree/ (a copy of the worktree), out.txt, draw.txt, *-desktop.png, *-phone.png.

H1c-1 defect. packages/ui/published/src/case.ts:178-191 (goneFrom), src/facts.ts:44-49, src/evidence.ts:384.
An order that names a document by `material` (the ordinary way) leaves no note of what was done and why in its place. Every field but `sha256` and `document` is then withheld, `is` among them, so `formed` turns the whole of `materials[i]` into a bare Withholding and `each` draws "Withheld by a court order" alone. The branch of goneFrom for `part.part === "material"` is never drawn. Seen in the browser at both widths with a real page (order.says "Sealed by judge one."): the evidence has "Withheld / by a court order" and neither the reason nor the fingerprint that stays. Where the document had been destroyed before, its note of destruction vanishes from its place too. The test only has a `file` part. Breaks t5w5rx, 693q64, ui-drawings.md line 66 ("In the place of a document that is withheld or was destroyed stands a note that says so and why"), task (c), (d).

H1c-2 defect. packages/ui/published/src/case.ts:180-181 with src/evidence.ts:260-268.
A document withheld through another part than a path of that very fingerprint has no note in its place, and the page still offers "Open the file", which the door refuses `file_withheld`. Shown: order over part `entry`, whose copy is the minutes that edition 1 carries: standing.withheld = [{part: entry, at: null}], text whole; page draws the document as if untouched, with the link /public/files/0784..., and openPublic answers file_withheld. By reading, the same where a `file` part names the path of another edition that states the document under its other (sealed or plain) fingerprint. Breaks t5w5rx, ui-drawings.md line 66.

H1c-3 defect. packages/slice/public-docket/src/numbers.ts:50-55; shown by packages/ui/published/src/parts.ts:93-110 and edge/words screens.ts:1032.
In `later_lost`, numbersOf gives the last entry as the owner settled it, also once later ones were placed. The contract of NumbersStand says "this gives the last of each, held or lost", LaterMissing "the last entry published". Probe: settled at entry 2 (lost), entry 3 placed; the docket page lists entries 1 and 3 and says laterMissing.entry = 2. The screen draws "The last entry on its docket is entry 9." above entry 10. goesOnFrom takes the greater of the two; numbersOf doesn't.

H1c-4 gap. packages/edge/words/src/words/codes/slice-public-docket.ts:58 (`later_lost`), packages/slice/public-read/contract.ts LaterMissing, feed.later_missing.
`later_lost` also stands where only entries before the last held are missing (contract of NumbersStand; reached by a second putting back, probe "second"). The page then says "Something later was published, and this team's Civicsmith lacks it", with the last edition and entry being ones it holds: nothing later is lacking, an earlier entry is, and that isn't said. LaterMissing's own comment leaves the case out.

H1c-5 gap. packages/ui/published/src/case.ts:283 (removed-none), packages/edge/words/src/words/outside/screens.ts:1126.
"No later edition stands from which nothing was taken." is said without reserve also in a copy that lacks a later edition. Seen: the same page says "The last edition published is edition 3" and, for edition 1, that no later edition stands. The copy can't know that. Breaks 9gnsh8 (the next edition is to be relied on) and what NumbersStand asks of whoever shows the case.

H1c-6 gap. packages/slice/publication/src/reads.ts:162-183 (removing, removedFrom).
An order that names edition 1 whole also withholds what edition 2 repeats of it (`previous.title`, `previous.findings[0].*`), so edition 2, of whose own title, findings and documents nothing is withheld, counts as one from which something was taken: next = null, and the reader of edition 1 is told that there is no edition to rely on. The same for an order over a role or a strength. The letter of RemovedFrom is met; 9gnsh8 ("encouraged to rely instead on the next edition") isn't, in the very case where the next edition replaces the one ordered away (mtb4xp).

H1c-7 gap. packages/app/plane/src/door.ts:519-535, 548 (publicFile); packages/slice/public-read/contract.ts PublicFile, file head.
`laterMissing` of a served file reaches nobody: the only code that serves public files builds its headers from name, size and media and drops it. The contract's head promises that "every page and every file of that case says that something later may be missing", and PublicFile that "whoever serves it says beside it". Only the tag changes.

H1c-8 gap. packages/ui/entry/src/front.ts:144-180.
The team's front page lists the published cases from listCases, each with its edition and standing, and draws nothing of `laterMissing`. NumbersStand: "Whoever shows a case that isn't `sure` says that something later may be missing."; krb8v7.

H1c-9 gap. packages/slice/public-read/src/pulled.ts:476-486 (removedOtherwise).
A pulled page of another team is read as sound that has things withheld by an order and `removed: null`, or that names as `next` an edition whose own standing, on the same page, shows something withheld. Both probed: ACCEPTED. Whoever would build on that edition is then not told, or is sent to an edition that was itself reached. The page has all that is needed to see it. 9gnsh8; the function's own comment.

H1c-10 gap. packages/edge/words/src/words/outside/screens.ts:876-878 (checker-says), 1097-1099 (read-check), drawn by packages/ui/published/src/checking.ts and case.ts whatever was deleted.
On the page of an edition from which a document was destroyed stand "You can check all of it yourself" and "the checker, checks the whole case". 693q64: "the edition can never again be checked whole". Beside a destroyed document the page also still says "The whole document" (how it travels).

H1c-11 gap. packages/edge/words/src/words/outside/refusals.ts:181.
In a copy put back a case published after the copy was made is answered `case_unknown`: "There is no such published case." The words of `edition_unknown` were changed for this very reason ("is held here"); these weren't, and state what the copy can't know.

H1c-12 standard. packages/ui/published/src/review.ts:255.
A stale title of citation 711200 in a file this change touches (`canon stale ui/published`). 2807jn: the next change to a package rewrites its stale titles in the same commit.

Withdrawn after a second look: H1c-12. The title in review.ts:255 is already rewritten on this branch; `canon stale` answered from the published index, which is main's.

## After the account was read

H1c-A1 gap. packages/slice/public-read/src/pages.ts (publishedFinding), contract.ts FindingPage; packages/slice/publication/contract.ts:882-885.
Account: "`removedFrom` is asked for the case's page alone". The contract of removedFrom promises "Whoever shows an edition to somebody who may cite it or build on it tells them this." A question's page shows each edition's claim, grades and standing to whoever would cite the finding, and says neither that the conclusions weren't changed nor which later edition to rely on. 9gnsh8.

Already found, and in the account as a tradeoff or a "Must act": H1c-2 (the link stays), H1c-7, H1c-8, H1c-9 (in part). The account doesn't know H1c-1, 3, 4, 5, 10, 11; its Chromium look was on a fixture whose order names a `file` part and a `material` part while every field is still shown, a page the record never makes for a `material` part.
