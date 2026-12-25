# Known faults on `main`, 24 December 2026 (origin/main at 0badbfc0, pull request 441)

**Brought up to date the same evening** (origin/main at 39f07a5a, pull request 460), as the notices of item 531 were raised, by reading alone. The last column of each table says how each row stands. The text below is as first written, save where it says otherwise.

- **Section 1: 34 of the 47 hold, 11 are mended** (31, 37 to 43, 45 to 47; 31 by 469, after its notice was raised) **and 2 are none** (11, 19).
- **Section 2: all 60 hold.** Each was read against its contract. The two of `slice/escalation` `EdgeShown` stand in the canon as well (`ksjztj`, worded by a session), so they are folded first.
- **Section 3: of the 18, some name several points. 6 points are flaws,** one more is the flaw of `slice/action` `holdCheck` in section 2, and the rest are none. No question for Bob came of them.
- **Notices raised: 95,** one for each item: 39 on packages with code, 56 on contracts without. Each says what goes wrong, what it breaks, how sure it is, and who mends it and when. The last eight, seven on `slice/filings` and the one on `slice/action` `RemovedUnderHold`, were raised once 469 was in, since `edge/words`, which it changed, takes those items. One is closed: row 31's.
- **Left to mend before wave 2** (531, 532): nothing. Every row that holds is of a package written anew, or one of the nine of item 532.

**Brought up to date again on 25 December** (origin/main at 4e719466, pull request 531), by the notices still open and the descriptions of pull requests 499 to 531. Of sections 1 and 2 nothing more was mended: every notice they name is open, but row 31's. In section 3 one point was gone further into (`kernel/authority` `deactivateMember`), and one is gone (`substrate/money` `acceptMoneyProposal`). What was found since stands in section 7: 28 flaws, of which 11 are mended and 17 hold. **Later that day** (pull requests 533 and 534 merged) five more of section 7 are mended, and two are new: of its 30, 16 are mended and 14 hold. **Then two more,** which Bob's ruling of that day makes faults (harvest map §6 item 606), the last two rows of section 7.

**Held against `main` at pull request 552, and against the canon's notices, the same day.** Every flaw notice that is open has a row here, and no row that is said to hold has a closed one. Of section 1, 33 hold and 12 are mended (row 32 by 544). All 60 of section 2 hold. Section 7 has five rows more; of its 37, 19 are mended and 18 hold. Where a contract on paper already has the mend, the fault holds until the code has landed: rows 4, 5, 28 to 30 and 33 to 36, and in section 7 those of `organisations`, `norms`, `analysis` and `publication`.

**Held against `main` at pull request 579, and against the canon's notices, the same day** (08:02 UTC, 135 flaw notices open). Every one of them has a row here, and no row said to hold has a closed one. Nothing changed in sections 1 to 3. Section 7 has 28 rows more; of its 65, 23 are mended and 42 hold. Five of the new ones have no job yet, and say so.

**Held against `main` at pull request 606, and against the canon's notices, the same day** (09:36 UTC, 136 flaw notices open). Every one of them has a row here, and no row said to hold has a closed one. In section 1 row 36 is mended (585), so 32 hold and 13 are mended. All 60 of section 2 hold. Section 7 has 17 rows more; of its 82, 39 are mended and 43 hold. **Two have no job yet:** `nckq250j3` (`fleet/browser`) and `n64q7711z` (`kernel/provenance`). One is mended while its notice still stands open: `nrphkxtmn`, by 596.

By reading alone: no test or build was run, and no fault was reproduced. Nothing is installed, so no member or reader has met one.

**47 faults hold in packages that have code. Beside them, the contracts of ten packages without code contradict the canon or themselves in 60 places** (section 2). 18 more are doubtful (section 3).

Harm: **P** a private matter reaches somebody, or can't be removed; **L** lost or wrongly recorded; **F** somebody told something false, or not told; **R** refused or stuck; minor.
Will be: *anew*: written anew (482, 495, 530; `splits/ORDER.md`), so the code goes, but the contract is carried on, and a fault stated in it goes on unless it is changed first; *moved*: cut out of its package as it is, so the fault moves along; *neither*.
Mend: the number is an open pull request. "Held": its code won't be used, since 530 has the package written anew; the mend is then only material for the new contract.

## 1. Packages with code

| # | Item to raise the notice on | What goes wrong | Harm | Will be | Mend on a branch | Size | How sure | Written down in | Known since, or landed by | State on 24 December, evening, and its notice |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `slice/docket` `HomeDetails`, `PlacingBar` | A home address printed in an order, a disclosure or an outcome that the team adds itself is asked about nowhere and can be published (`vkn739`). | P | anew | 407, held | unit | seen in the code | OWED.md; faults-on-main 1 | 315, 23 Dec | Holds. `nc2c5ew9c` on `HomeDetails` |
| 2 | `slice/docket` `PlacingBar` | A response can be published although its sender's withdrawal waits in the inbox: the contract excepts responses (`jp8djv`). | P | anew | 407, held | unit | stated in the contract | docket-split.md, fault 1.8 | 24 Dec | Holds. `nw64wzkr0` on `PlacingBar` |
| 3 | `slice/docket` `placeEntry` | A file carried for an entry that is then refused or stopped stays in the public store, named by nothing: nobody calls `dropCarried`. | minor | anew | 410, held | small | seen in the code | OWED.md; 370, "Not done" | 24 Dec, 370 | Holds. `ng4vytzhb` on `placeEntry` |
| 4 | `slice/publication` `clearEdition`, `MaterialUnderOrder` | A document a court ordered withheld can go out again in another edition under its other fingerprint, since orders are judged by fingerprint. | P | moved | 401 | unit | seen in the code | docket-split.md; 401 | 24 Dec | Holds, and wider: what an order reaches is judged by fingerprint too, so a part stays readable where a text states its other one. `nsge677kq` on `clearEdition`, `n66wnxbqy` on `clearEntry`, `n8a83rg7f` on `OrderedPart` |
| 5 | `slice/publication` `clearEdition`, `clearEntry` | What was deleted as unlawful to hold isn't refused when somebody publishes it again (`mtb4xp`). 401 itself leaves a gap: the same bytes held as another document. | P | moved | 401, in part | unit | seen in the code | docket-split.md; 401; HANDOFF.md | 24 Dec | Holds. `nsge677kq` on `clearEdition`, `n66wnxbqy` on `clearEntry` |
| 6 | `slice/looks` `ReferenceSubject`, `SubjectSeen` | A name a document mentioned stays in the log of looks after that document is expunged (`2tmbhk`). | P | neither | 403 | unit | seen in the code (nothing on main forgets it) | 403 | 24 Dec | Holds. `njkw330j4` on `SubjectSeen` |
| 7 | `slice/registers` `expungeRegisterWords` | After an import is expunged the log of looks keeps the address asked, with the person's or committee's number in it. | P | anew | 403 | small | seen in the code (registers makes no call to cut it) | OWED.md; faults-on-main 3; registers-build A1 | 318, 23 Dec | Holds. `n5xgxk5p4` on `expungeRegisterWords` |
| 8 | `slice/registers` `planImport` | Files asked of a register's source to count, or in a reading that was stopped, are in no log of looks (`sygewt`). | F | anew | 403 | small | seen in part (one call writes the log, as an import's reading ends) | 403 | 24 Dec | Holds, seen in the code: no look is written of a count read to its end, nor where the headings had changed. `neef2n7at` on `planImport` |
| 9 | `slice/registers` `importRegister` | A line with one comma too many and a blank last cell is taken as good, its cells recorded one column off. | L | anew | no | small | seen in the code | OWED.md; faults-on-main 4 | 318, 23 Dec | Holds. `new10q472` on `importRegister` |
| 10 | `slice/registers` `importRegister`, `ImportRefused` | Bringing in an older file makes old amounts the latest and marks newer rows gone. | L | anew | no | unit | seen in part (the order goes by the turn of reading; no refusal exists) | registers-build A3 | 24 Dec | Holds. `new10q472` on `importRegister` |
| 11 | `slice/registers` `removeRow` | A removal stopped midway can't be gone on with: asked again it says the row is removed though files may still hold it. | P | anew | no | small | only written down, not verified | registers-build A4 | 24 Dec | **None.** The code goes on: asked again, `removeRow` finds the files still to be emptied (`unfinished`, `src/removing.ts`) and empties them, and says `row_removed` only when none is left. The contract doesn't say so, and the wave 9 contract job adds it (registers-build A4), since the code is written anew. |
| 12 | `slice/registers` `Searched`, `searchRegisters` | A search answers "none" without saying that rows out of use or not ready weren't searched (`wwwc20`). | F | anew | no | small | stated in the contract | registers-build A5 | 24 Dec | Holds. `nrn5g6s3d` on `Searched` |
| 13 | `slice/registers` `readingRows` | A neighborhood or district that Civicsmith worked out better is told as a change the register made. | F | anew | no | unit | seen in part (the worked-out area is written into the cell) | registers-build A6 | 24 Dec | Holds in part: the neighborhood and the district are left out of what is compared; the town and the postal code aren't. `n2363re3q` on `readingRows` |
| 14 | `slice/registers` `FileOrigin` | The address of a source document stays on its rows after that document is expunged or its address cut back. | P | anew | no | small | stated in the contract | registers-build A8 | 24 Dec | Holds. `nz270fskv` on `FileOrigin` |
| 15 | `slice/registers` `rowsRemovedUnderHold`, `expungeRegisterWords` | Words expunged from a register while a litigation hold stands are told to nobody (`5qbxm3`). | F | anew | no | small | stated in the contract | registers-build A2 | 24 Dec | Holds. `n5xgxk5p4` on `expungeRegisterWords` |
| 16 | `slice/following` `expungeFollowWords`, `FollowWordsItem` | The address and identifier of a follow can't be expunged by any act, though a court order may ask it (`9vk4q9`, `2tmbhk`). | P | anew | no | unit | stated in the contract | contract-findings 2; following-build A | 24 Dec | Holds. `n115fsra4` on `expungeFollowWords` |
| 17 | `slice/following` `followWordsExpungedUnderHold` | An expunging under a hold doesn't say whose hold it was, so its placer can't be told (`5qbxm3`). | F | anew | no | small | stated in the contract | contract-findings 3 | 24 Dec | Holds. `n78qx3m7p` on `followWordsExpungedUnderHold` |
| 18 | `slice/following` `SecondLook` | A note removed for good reads as an empty note, without saying that or on what ground (`2fvj3r`). | F | anew | no | small | stated in the contract | contract-findings 4 | 24 Dec | Holds. `nakhwgshs` on `SecondLook` |
| 19 | `slice/following` `followLooks`, `FollowReading` | When a document is expunged, the look that found it vanishes from the follow's history (`sygewt`). | F | anew | no | small | only written down, not verified | following-build E | 24 Dec | **None.** As a document is expunged its look stays and names it no longer (`src/forget.ts`), and is still shown (`seesLook`, `src/looks.ts`). The contract doesn't say so, and the wave 8 contract job adds it (following-build E). |
| 20 | `slice/inquiry` `concludeQuestion` | A question opened on a conflict that went with an expunged document can never be concluded, only set aside. | R | anew | no | small | stated in the contract | OWED.md; faults-on-main 14; inquiry-build C2 | 306, 23 Dec | Holds. `nwzbapbnm` on `concludeQuestion` |
| 21 | `slice/inquiry` `writeVersion` | A leg later held as a hunch comes out of an older version as an ordinary leg that counts as evidence (`crekvg`). | F | anew | no | small | stated in the contract | inquiry-build C4 | 24 Dec | Holds. `nmrthqe10` on `writeVersion` |
| 22 | `slice/inquiry` `makeTeamQuestion`, `concludeQuestion` | A question nobody asked can be concluded or divided, and then never opened to the team. | R | anew | no | small | stated in the contract | inquiry-build C1 | 24 Dec | Holds. `nwn652cc4` on `makeTeamQuestion`, `nwzbapbnm` on `concludeQuestion` |
| 23 | `slice/inquiry` `QuestionAct`, `HunchClearedShown` | A reason that was expunged reads as if none was given (`d5kpaf`, `2fvj3r`). | F | anew | no | small | stated in the contract | inquiry-build C7 | 24 Dec | Holds. `n0x4kyta4` on `QuestionAct` |
| 24 | `slice/inquiry` `QuestionOrigin` | A question the machine raised through another package doesn't say so, nor who took it up and why (`0m0wv0`, `b386fv`). | F | anew | no | small | only written down, not verified | inquiry-build C3 | 24 Dec | Holds, stated in the contract. `nsebscrpg` on `QuestionOrigin` |
| 25 | `slice/inquiry` `LegUncitable` | A version whose document was limited meanwhile is accepted without a word. | F | anew | no | small | only written down, not verified | inquiry-build C5 | 24 Dec | Holds, stated in the contract. `nh6bnf90p` on `LegUncitable` |
| 26 | `slice/inquiry` `RequirementHeld` | A requirement whose question was divided can never be asked about again. | R | anew | no | small | stated in the contract | inquiry-build C6 | 24 Dec | Holds, seen in the code. `nc31fb0qs` on `RequirementHeld` |
| 27 | `slice/inquiry` `drawingsMovedAfter` | In a team's copy put back, this feed starts below what its readers have read, so contradictions go unseen. | L | anew | no | small | seen in the code (inquiry offers no rebuild) | inquiry-build C8 | 24 Dec | Holds. `nb2csc3hn` on `drawingsMovedAfter` |
| 28 | `intake/capture` `NotCaptured` | A capture that Civicsmith's own calls broke off is told as the source's failure. | F | anew | 400, held | unit | only written down, not verified | 400 | 24 Dec | Holds, seen in the code, where our own time runs out twice on a file whose source can't go on where it stopped. `nee07ts06` on `NotCaptured` |
| 29 | `intake/capture` `digestsOf` | For a source that is cited and was never captured it answers "not worked out yet" for good. | F | anew | 400, held | small | only written down, not verified | 400 | 24 Dec | Holds, seen in the code. `n9n5sk9q0` on `digestsOf` |
| 30 | `intake/capture` `captureUnder` | That a source went back to an earlier text may go untold where only an archive shows it. | F | anew | no | small | only written down, not verified | OWED.md; faults-on-main 18 | 290, 23 Dec | Holds, seen in the code of `slice/operations`. `njh20b4hs` on `captureUnder` |
| 31 | `intake/acquisition` `interpretPart` | A register behind a fee that Civicsmith fetched signed in stays plain text: its entries aren't read (`x05tda`). | R | anew | 405, held | small | seen in the code | OWED.md; faults-on-main 13 | 285, 23 Dec | **Mended** by 469: a register that came signed in is read as one (`isMembersOwn`, `src/recognise.ts`). `ntmvtb6bt` is closed. |
| 32 | `kernel/provenance` `recordReceipt` | Two arrivals of one document in the same millisecond can't be told apart, so an address may not be cut back. It also makes a test of capture fail at times. | minor | neither | 400 (this part is carried over) | small | only written down, not verified | 400; 403 | 24 Dec | **Mended** by 544: no two receipts of a document have one instant. `nt24c0r7d` is closed. |
| 33 | `substrate/analysis` `calculationForCase`, `CalculationStale` | A calculation whose input changed is refused to a case, where the publisher should be able to disclose it (`v9cwcd`). | R | moved | 396 | unit | seen in the code | contract-findings 7 | 24 Dec | Holds. `ndr821k2t` on `calculationForCase` |
| 34 | `substrate/analysis` `Workbook` | A stored text `7` is said to agree with the computed number 7 (`56smyt`). | F | moved | 396 | small | only written down (that `found/formats` doesn't tell the two apart was seen) | 396 | 24 Dec | Holds, seen in the code. `n6a7ev269` on `Workbook` |
| 35 | `substrate/analysis` `LintKind` | The check for numbers stored as text is promised, never made, and nobody is told so (`w44jb0`). | F | moved | 396 with 398 | small | seen in the code | 396 | 24 Dec | Holds. `found/formats` now says it (`numberAsText`), and the lint doesn't use it yet. `nsj5sx3s1`, the contract notice of 457's merge, asks for just this, so no second one was raised. |
| 36 | `substrate/norms` `BindingBasis` | The answer on what a rule rests on leaves out the basis of the rule that incorporates it, which its comment promises. | minor | moved | 396 | small | stated in the contract | 396 | 24 Dec | **Mended** by 585. `nq7rqpe67` is closed. |
| 37 | `found/formats` `openDocument` | Hidden words in the first Word for the Macintosh are given as shown, and nothing says so (`vkfdk1`). | F | neither | 398 | small | stated in the contract | contract-findings 8 | 24 Dec | **Mended** by 457: hidden words that can't be told are stated (`hidden-words-untold`). |
| 38 | `found/formats` `openDocument`, `Unread` | In quickly saved older Word files, headings and hidden words may be told wrongly, unsaid. | F | neither | 398 | unit | only written down, not verified | 398 | 24 Dec | **Mended** by 457: a fast save's changes are followed, or stated (`styles-untold`). |
| 39 | `found/formats` `readWorkbook` | Sound Excel 5 and 95 files with links to their own sheets are refused, and some of their words are missed (15 gaps). | R | neither | 398 | unit | only written down, not verified | 398 | 24 Dec | **Mended** by 457, which holds the 15 mends of 398. |
| 40 | `found/formats` `DocumentStructure` | A picture inside a paragraph can be counted twice when a web page is read in pieces. | minor | neither | 404 | small | only written down, not verified | 404 | 24 Dec | **Mended** by 457: such a picture is an entry of its own. |
| 41 | `found/formats` `Unread` | A web page with a very long tag says no text was lost where some may be, or leaves a picture unstated. | F | neither | 411 | small | only written down, not verified | 411 | 24 Dec | **Mended** by 457: `textLost` says it for a long tag, and the picture is stated. |
| 42 | `found/recognisers` `Entity` | An agenda item can get the subject of the item before it, or a line of the page's foot as its subject or sender. | L | neither | 411 | unit | seen in the code | 411 | 24 Dec | **Mended** by 457: an item has its own stretch, and gets no subject where two could be its. |
| 43 | `found/reading` `Counters` | This package and `intake/acquisition` judge differently whether text was lost, so one document is whole to one and in part to the other. | F | neither | 411 with 405; claude/w1-readers (not pushed) | small | only written down, not verified | 411; Port #13 | 24 Dec | **Mended** by 457: both packages go by the reader's `textLost`, and neither has a list of codes any more. |
| 44 | `slice/contradiction` `CandidateShown` | A member's first act on what a hidden project's run found opens it to everybody who sees both sides, and the screen (`ui/document`) doesn't warn. Can't happen until the assistant judges pairs. | P | moved | no | small | seen in the code (the words exist, no screen uses them) | OWED.md; 433 | 306, 23 Dec | Holds. `n0febwv3y` on `CandidateShown` |
| 45 | `slice/public-read` `PUBLIC_CASE_LIMITS` | A value withheld at the deepest place comes to depth 37, past the promised 36. No known field is that deep. | minor | neither | no | small | stated in the contract | OWED.md; 390 | 24 Dec, 390 | **Mended** by 458: the depth is 37. |
| 46 | `slice/looks` `expungeWords` | Eight packages call an expunging "irreversible", which the ladder keeps for publishing (`21ce86`); it should be "terminal". The password is asked either way. Also: `slice/operations` `expungeStandingWords`, `slice/content` `expungeObservation`, `slice/docket` `expungeFromDocket`, `slice/following` `expungeFollowWords`, `slice/guides` `expungeGuideWords`, `intake/capture` `expungeDocument`, `intake/sources` `expungeItem`. | minor | neither | no | small in each | stated in the contract | OWED.md; HANDOFF.md; 390 | 24 Dec | **Mended** by 459 and 460: all are `terminal` and never undone, `slice/registers` too; no package's act is declared `irreversible`. |
| 47 | `ui/entry` `setup` | Setup sends members to "AI providers" and "People", screens that don't exist. | minor | neither | no | small | seen in the code | 433 | 24 Dec | **Mended** by 455: a way is offered only to a screen that stands (`whetherStands`, `src/setup.ts`). |

**Rows 4 and 5 stay open** though 401's commit 4a843341 is being brought to `main` now (item 533): it mends notice `n47cy3k68`, that a docket entry can't say it carries a cleaned copy, which is no row here. Judging by document, which mends row 4 and part of row 5, is 401's later commit 1fb0b6d9.

Two columns are judgments of this reading: the size of a mend, and the harm. "Known since" is when it was written down, as far as was easily told. Each item named was found as an export of its package's contract.

## 2. Contracts of packages without code

From section 5 of each `docs/engineering/slices/contracts/<package>-build.md` (24 December). Those pages were read; the contracts were not read against them, only that the item exists. No member can meet these: nothing runs. `slice/filings` has only its phrasings as code. Points that only ask for a missing item, or that the page calls possibly Bob's, are left out, so this isn't every point there. Each contract is changed before its code is written.

Read again on the evening of 24 December, now against the contracts: each holds.

| Item | Point | What it gets wrong | Notice |
|---|---|---|---|
| `slice/case-preparation` `CaseFault` | C2 | an owner isn't told of a court order until after signing (`k69p2v`) | `nrqwadcb6` |
| `slice/case-preparation` `HeldState` | C3 | a case is told as held though signing would refuse it | `n6h98r47s` |
| `slice/case-preparation` `VoidCause` | C4 | a determination that waits voids the case it waits for | `n1psj4xka` |
| `slice/case-preparation` `registerDeterminations` | C5 | two slots can't do what they promise | `npg7vb2t8` |
| `slice/case-preparation` `recheck` | C6 | a case set to publish later stops, since nobody is signed in | `ncq1cdkmv` |
| `slice/case-preparation` `preparedCaseSeen` | C8 | texts are cleared under a litigation hold (`6v3f9w`) | `n1ns85q53` |
| `slice/case-preparation` `CHECK_VOIDS` | C9 | a change of bar voids nothing | `nq3g8n7s6` |
| `slice/case-signing` `signCase` | C3 | a repeated press is refused once the case is out | `nczn60sdx` |
| `slice/case-signing` `signCase` | C4 | what must be withheld never matches by its fingerprint | `nczn60sdx` |
| `slice/case-signing` `PublishRefused` | C5 | a thing judged after preparing to reveal a source is published for good (`98qhc1`) | `nfkf51p9g` |
| `slice/case-signing` `PublishRefused` | C6 | three refusals are missing or come after signing (`k69p2v`) | `nfkf51p9g` |
| `slice/case-signing` `StoppedBy` | C7 | "can't be told" is told as "not held" | `n83t174zr` |
| `slice/projects` `startProjects` | C1 | a machine is to expunge, which the record refuses (`9vk4q9`) | `np0pkbn1t` on `ProjectsConsumer`, where it stands |
| `slice/projects` `lookedAgain` | C2 | looking again closes causes the member never saw (`rmtb4v`) | `ntmdza55t` |
| `slice/projects` `setCondition` | C8 | a member who sees less stops a watch | `nbp0kcj25` |
| `slice/projects` `stancesTaken` | C10 | a statement can be lost in silence, which makes a reading stronger | `nw6w06rjn` |
| `slice/projects` `startFrom` | C16 | a second project hints at a hidden first one (`8q1yq0`) | `nyj7mze7j` |
| `slice/understanding` `startUnderstanding` | C4 | a hypothesis that rests on a document doesn't stop its being limited (`72kdx3`) | `nx6xfn98f` |
| `slice/understanding` `HypothesisUnknown` | C5 | a hypothesis naming something removed is seen by nobody and can't be withdrawn | `ntz2fwgdq` |
| `slice/understanding` `askOfNoticed` | C6 | a finding can be left undecided for good | `nzqzsrf99` |
| `slice/understanding` `NoticedDecided` | C7 | a decision shows its reader what they may not see | `nsht4gy8k` |
| `slice/understanding` `reevaluations` | C10 | an empty list can be false (`rmtb4v`) | `ndbpzm81t` |
| `slice/determinations` `outcomesPublished` | C2 | a determination on a held case voids that case (`zx7qjw`) | `nvw7c5mk3` |
| `slice/determinations` `Standing` | C3 | what was put back reads as never moved (`e2accy`) | `ndts44z8h` |
| `slice/determinations` `Affected` | C5 | what is withheld has no form | `nypm2pjmx` |
| `slice/determinations` `Follows` | C6 | a question answered "no" proves the harm (`gaggfp`) | `nq9f05t57` |
| `slice/determinations` `determine` | C7 | it accepts what a case can't state, and then blocks the case | `na7x9y2ym` |
| `slice/determinations` `expungeFromDeterminations` | C8 | a person named as harmed can't be removed (`9vk4q9`) | `n307xd1gf` |
| `slice/determinations` `reevaluate` | C10 | looking again is refused where nothing changed | `nm3wfs70r` |
| `slice/determinations` `CureShown` | C11 | a cure that came before the breach still stands | `nh8xqa8bv` |
| `slice/action` `holdCheck` | C1 | what belongs to no project escapes every litigation hold (`5qbxm3`) | `nzpr2d8jd` |
| `slice/action` `RemovedUnderHold` | C3 | whose hold it was isn't told (`5qbxm3`) | `nrc1mh7ag` |
| `slice/action` `releaseHold` | C6 | somebody let in only to look could release a hold for good | `ndrs78cyg` |
| `slice/action` `remindMe` | C7 | a reminder that nobody can end | `nk3xv3mer` |
| `slice/action` `startActions` | C9 | an entry that rests on a document doesn't stop its being limited (`72kdx3`) | `n5w9a03y0` |
| `slice/action` `takeBackEntry` | C11 | a reply recorded by mistake stays a step's product | `nn8yq0343` |
| `slice/assistant` `runMandate` | C4 | a site that redirects can never be read | `nkvnce66w` |
| `slice/assistant` `readWebPage` | C5 | an AI's own words can pass as the record's (`rf0e22`) | `nc8yv90eh` |
| `slice/assistant` `RunResult` | C6 | an AI led by a page could offer an expunging | `ndqvncn7g` |
| `slice/assistant` `Withheld` | C7 | an AI may say that something was done | `n62nveayj` |
| `slice/assistant` `expungeFromAssistant` | C8 | an expunged run goes on without knowing what it was asked | `n6ymnv4nf` |
| `slice/escalation` `EdgeShown` | C2 | an answer can be passed over for good | `n8hfsx3v3` |
| `slice/escalation` `EdgeShown` | C3 | what was filed before it was attached never counts | `n8hfsx3v3` |
| `slice/escalation` `escalationActs` | C4 | a published case would tell of what is only planned (`mdzrps`) | `n6gg5r8h0` |
| `slice/escalation` `escalationActs` | C5 | a published case would tell of a breach not yet public (`m6s7s4`) | `n6gg5r8h0` |
| `slice/escalation` `Written` | C12 | withheld and removed look alike | `ne97yxsmq` |
| `slice/filings` `FaceLine` | C2 | findings a text cites are not disclosed | `nycr84pmv` |
| `slice/filings` `TextSent` | C3 | a sending taken back closes the text for good | `nn26qb5gn` |
| `slice/filings` `TextCite` | C4 | a colleague who sees less strips a cite | `nd769mwqm` |
| `slice/filings` `TextShown` | C5 | a blank can tell a colleague what they may not see | `npkrne1nr` |
| `slice/filings` `TextMoved` | C7 | a reason nobody saw counts as answered | `n4n4mt5xs` |
| `slice/filings` `Approval` | C12 | removed words can't be said to be removed (`9vk4q9`) | `nb42zqkk4` |
| `slice/filings` `approveText` | C13 | words expunged in an action stay in approved files | `nhhkz177h` |
| `slice/plans` `PlanShown` | C1 | a suspected matter never becomes determined (`99rc80`) | `nemag8xpe` |
| `slice/plans` `startPlans` | C2 | a plan keeps its question from ever being dismissed | `n4tscx3jk` |
| `slice/plans` `MatterStands` | C4 | what is withheld has no form, or is lost | `np8r8egk5` |
| `slice/plans` `OptionDate` | C5 | an option written again loses its reminders | `nxm14zc0f` |
| `slice/plans` `PLAN_ITEMS` | C6 | a mark can blame the wrong reply | `n2t9pdhcp` |
| `slice/plans` `layOutScenario` | C12 | a scenario can't be laid out again once an option is done | `ntyfccyqs` |
| `slice/plans` `OptionOrigin` | C13 | how a proposal was taken up isn't told (`b386fv`) | `n81m164bb` |

## 3. Doubtful, not counted; settled since

| Where | Why it is doubtful | Settled on 24 December, evening |
|---|---|---|
| slice/registers `RowRemovedAlready` | the digest left of a removed row could be guessed by trying (registers-build A7); the page itself marks it as possibly Bob's | **Flaw.** The digest is a plain one of the row's cells and leaves with an export, so whoever has it can find a name, an amount and a day by trying (`d5kpaf`, `razm7v`). Technical, with the mend in registers-build A7: not Bob's. `n1h7danhm` on `RowRemovedAlready` |
| slice/registers `ImportReading` | the address of an answer for one number shows the filter that it promises not to tell (A9); not verified | **Flaw,** stated in the contract: it promises "never the filter", and gives the address that holds the number. `nxtynbw0y` on `ImportReading` |
| slice/inquiry `RestsOnLimited`, `LegMoved`, `setQuestionAside`, `acceptSuggestedVersion` | inquiry-build C9, C10, C12 and C11: improvements or a decision, more than a plainly broken promise. C11 (accepting an account from a hidden project's run shows it to the whole team, unsaid) would be serious if the canon is read so | `LegMoved` (C10): **flaw,** `nhcsqv9qm`: of two changes in one millisecond the second is written over unseen (`343836`). `acceptSuggestedVersion` (C11): **flaw,** `nv84d3xgn`: `3b8zze` names an account beside a question, and `jzwjqt` has an act that can't be undone say so, so the canon settles it. `RestsOnLimited` (C9) and `setQuestionAside` (C12): **none.** The contract states both refusals openly, and no canon entry promises otherwise; they stay as improvements for the wave 8 contract job. |
| slice/following `acceptFollow`, `FollowReading` | following-build K and F: the contract is silent, so it is not sure what the code does | **Both flaws,** seen in the code. `acceptFollow` (K): an edit may name a hidden project, and the proposal then leaves everybody's list with no word. `FollowReading` (F): a change in a file held from use and released later is never told. `npsqh258p`, `nvxazjeqv` |
| slice/following and slice/operations, expunging under a hold of a thing of no project | a confidential expunging would go through (following-build D); `slice/action`, which holds the holds, has no code, so nothing can be held yet | **A flaw, and the one of `slice/action` `holdCheck`** (section 2, C1), which both ask: `nzpr2d8jd`. Once that answers as `5qbxm3` has it, neither needs a change. |
| dist/ai-list and fleet/agent, field `store` | calls to an AI such as Mistral's would be refused (faults-on-main 10); no such AI is listed on main | **None on main.** The adapter can leave `store` out (`src/adapters/chat.ts`), and no AI that would need it is listed. |
| slice/content `carriageLapsed` | an archive nobody asked about reads as lapsed (faults-on-main 17); its contract says so openly | **None.** The contract says that what can't be told counts as lapsed, and that is the careful way. |
| kernel/authority `deactivateMember` | a member's sign-ins at sources go at the next wake (faults-on-main 21, there judged none) | **None.** `intake/fetch` says that its consumer destroys the sign-ins at its next wake where nobody tells it, and `dmfxpy` asks that they be destroyed, not at which instant. The member's access ends at once. Since 503 fetch is told of each departure once it is committed; what is left is `n5maxxv4s` (section 7). |
| slice/standing | the id of an expunged observation stays, shown to nobody (faults-on-main 23, there judged none) | **None.** `d5kpaf` has a tombstone keep the key of what was removed. |
| slice/publication `clearEdition` | a team's copy older than its last publishing could give an edition's number to another text (HANDOFF.md, case-signing-build); no contract speaks of it, and nothing can be signed yet | **None on main, and still to be settled.** No promise is broken: nobody can sign, and neither canon nor contract says what a copy put back is to do. case-signing-build.md has it answered in the contract round of `slice/publication` (wave 5), before a first case is signed. |
| substrate/time, stages (`vh3ss6`) | two items can stand in a stage that holds one, and no act takes one out; OWED.md calls it undecided | **None.** `vh3ss6` now says that both stand, and that whoever may see both sees the conflict. An act that takes one out is a missing item, on OWED.md. |
| kernel/ops | a refusal drops which bound or cell was wrong (below2-money-org V12); the contracts say what is missing | **None any more.** A refusal carries `heldFor` and `outside`, with the figure (`RefusedWhy`), and a bound that can't be checked says at which level and why (`UncheckedBound`). |
| fleet/provider-programs | Junie, and Gemini's program with no model named, send a member's prompt twice (418, p12-mimo.md); no contract promises once. Eight other programs weren't run | **None.** No canon entry or contract promises that a prompt goes once. |
| found/recognisers, found/readers-civic | English words in the code that `kgbb6h` wants in the jurisdiction's profile (V10, V19); not looked up whether they still stand | **None any more.** Their document words and street words come from the profiles (`src/content/vocab.ts`, `languagePiece`). What stays in the code are the shapes and field names of a vendor's pages. |
| substrate/contracts | a contract for which the profile can't supply part of the key can't be held with its terms (V4); a gap between two canon entries | **None.** The code follows both entries: without a key a contract's terms can't be held (`1feb1y`), and the key is undetermined with the reason (`0cqtb8`). |
| app/plane | limiting a document is refused where a member's connection names a slice's row; it can't be told, and nobody is offered such a connection | **None.** `72kdx3` has the limit refused where it can't be checked. OWED.md has the row. |
| slice/export | the day a canceled event shows, and a town never being rendered (OWED.md) | **None.** The event is exported with its status beside its day, and `vkn739` allows a town to be published but doesn't ask it. |
| substrate/money `acceptMoneyProposal` | lists a refusal that can't happen | **None.** A code that can't be met breaks no promise; it goes with the contract's next change (OWED.md). It has gone since. |

## 4. Looked at, and no longer there

- **Of the 26 of `faults-on-main.md`:** 2, 5 to 9, 11, 12, 15, 16, 19, 20, 22, 24, 25 and 26 are mended (370, 383, 387); of 8, what is left is stated in the export itself; of 22, row 3 above is left. 1, 3, 4, 13, 14 and 18 stand (rows above); 10, 17, 21 and 23 are in section 3.
- **Of its 58 findings never checked:** settled now by reading: credentials V1 and V2 (a deactivated member's sessions, links and credentials end), b5-kernel V7 (a confidential removal is told only to who could see it), network V8, s-agent V16, readers-pptx V1. The rest of the 58 were judged by what their fixers wrote, not by the code; those that might tell of a broken promise are in section 3.
- **integration-below7, a law in force from a meeting that was put off:** mended (`substrate/norms` reads no date there).
- **A use of an AI account that is switched off:** it ends the search now, as `avjdqm` has it.
- **Listed in `OWED.md` but met:** the rows on Junie, Step Code, Kimi Code and Poe Code (418); those of `ui/intake`, `ui/document`, `ui/settings` and `ui/shell` that 421 met; setup's way to Security, and the chance failure in `found/ai-gate` (433). Port #13 named these; they were read in the pages, not in the code.
- **contract-findings.md 1 and 5** are met (389, 390); 6 was rejected.

## 5. How they got there

- **Landed before 481 (02:11 UTC, 24 December):** nearly all, with the first code of each package on 22 and 23 December (docket 315, registers 318, following 297, inquiry 293, capture 211, acquisition 283, contradiction 306). Most were written down only afterward, on 24 December.
- **Between 481 and 525:** 399 merged at 14:29 UTC naming two faults it brought (Kimi Code, Poe Code). The first was mended by 418, the second judged none. 390 merged in the same minute naming rows 45 and 46, which it didn't bring as far as its text tells.
- **After 525 was recorded (16:15:50 UTC):**
  - **402** (16:17:12) merged with a fault under "Known faults": a source read the device's clock. 412, merged in the same second, mended it, so `main` didn't keep it.
  - **408** (16:17:12) says "Known faults: none", yet it brought the screen of row 44, whose missing warning stood in `OWED.md`. It should have been named.
  - **433** (19:46) names row 44 as a fault of `main` that it neither brought nor mended.
  - **418** (18:25) names that Junie and Gemini's program send a prompt twice; no contract promises once, so it is in section 3.

## 6. What could not be verified

- 14 rows were only written down (all read in the code or the contract since; the last column says what was seen); none was reproduced, and several say so of the open pull requests' own words.
- The rebuilt code of 396, 400, 405, 407 and 410 mended many faults found *in itself*. Whether the older code on `main` has the same ones isn't known, so they aren't listed. That code was written by compacted builders and was never read again for this.
- `claude/w1-readers`, named by Port #13 as holding 398, 404 and 411, wasn't pushed when this was written. It has merged since, as 457.
- The seven older reports were read in their sections of what is left, not whole.
- The canon was asked for one entry (`21ce86`); other keys are cited as the sources give them.
- Open notices on `main` when this was first written: 2, on `slice/projects` and `slice/understanding`, neither for a fault above.

## 7. Found since, up to 25 December

Raised as notices while waves 2 to 4, the later waves' contracts and the screens were built. "Mended by" is the pull request; the others hold, each with its notice open.

| Item | What goes wrong | Harm | How sure | Notice | State |
|---|---|---|---|---|---|
| `substrate/time` `Event.putOff` | Whether an event was put off was told without regard to what the call may see. | P | as the pull request says | `n7tfaedzg` | **Mended** by 500 |
| `substrate/time` `relationOf`, `neighboursOf` | The grade of an event's governing attestation was told to a call that may not see that attestation. | P | as the pull request says | `namzcrbh7` | **Mended** by 500 |
| `substrate/time`, taking up a proposal | Taking up a proposed date marked stale took the mark away. | F | as the pull request says | `n800w5111` | **Mended** by 500 |
| `substrate/time` `recordDatedFacts` | A date held ungraded took no letter that a later reading earned. | F | as the pull request says | `n6kdt9e6v` | **Mended** by 519 |
| `substrate/time`, acts that draw a date | A passage of a finding or an event was taken for a document's; an event attested by a passage of itself could never be read again. | L | as the pull request says | `n7w8yvbcx` | **Mended** by 519 |
| `kernel/record` `recordRebuild` | A rebuilt feed's new key was drawn by SQLite and not through `Randomness` (`kr2j97`). | minor | as the pull request says | `n45wrp3g6` | **Mended** by 511 |
| `substrate/obligations` `DueBasis` | A day that an order states itself can be held only as the body's own commitment, with `lawSet` false (`f1g411`). It rests on the next row. | F | seen in the code | `n1f8brdc2` | **Mended** by 543. `ui/subjects` offers "Hold an order as an obligation" again at its next job ([`owed/p16-order-day.md`](owed/p16-order-day.md)) |
| `found/civil-time` `DueAnswer` | A stated date can't be asked or answered as one that law sets: the same fault, beneath. | F | seen in the code | `n5jmgdzwd` | **Mended** by 543 |
| `kernel/instance` `placesToTurnTo` | No op lists the deadline rules or the kinds of proceeding that the places chosen give, so a member must know a rule's key to work out a due date (`43wr4h`). | R | seen in the code | `n7j9tkp30` | **Mended** by 540, and on the screens by 545 |
| `intake/fetch` `forgetMemberSignIns` | Where telling fetch of a departure failed, a member brought back before its next wake keeps their browser and sign-ins (`dmfxpy`). | P | seen in the code | `n5maxxv4s` | **Mended** by 534 |
| `substrate/time` `overdueRaised` | A stage overdue again from the same day, after its event was off for a while, isn't told to a reader that had read past it. | F | seen in the code | `nyxxf5yaz` | **Mended** by 530 |
| `slice/inquiry` `BasisShown` | In a copy put back, a leg that names a purged document is shown to a member, with its id (`arfayn`). | P | seen in the code | `n67v3w6ae` | Holds; wave 8 |
| `substrate/organisations` `expunge` | What is expunged under a litigation hold is told to nobody (`5qbxm3`). | F | seen in the code | `n210vpge2` | Holds; wave 4, with `substrate/organisations`; the half of `substrate/people` is in (575) |
| `substrate/organisations` `checkResults` | The position of a page tells more than its results: every way in which their events matched, those included that only a limited document states (`p80hn5`, `8vc2p7`). | P | seen in the code | `nb4vpjd8x` | **Mended** by 562 |
| `substrate/time` `Event` | No read tells which statuses an event was given, each with its attestation, so what came overdue can be told twice, or not told anew, where two limited documents disagree. | F | seen in the code | `nn3xdjanm` | **Mended** by 530 |
| `substrate/organisations` `identityOf` | Expunging a line opens an identity claim to people it was hidden from (`p80hn5`, `8vc2p7`). | P | seen in the code | `n6tqctckp` | **Mended** by 575 |
| `substrate/organisations` `EXPORT_CLASSES` | It leaves out four kinds of record; the tables themselves declare the right classes (`j328nb`, `xh1y8s`). | minor | seen in the code | `n3vszsy56` | Holds; wave 4 |
| `substrate/money` `AmountCheck` | Why a check is undetermined is bare text and no closed list, so a screen can't say why (`19f91f`). | F | seen in the code | `nh4x3s1bj` | **Mended** by 533 |
| `substrate/money` `setsOf` | A trail that a member begins outside a project is in no list (`7gkfw3`). | R | seen in the code | `n15d40k9z` | **Mended** by 533 |
| `substrate/analysis` `recordDraw` | No sample can be drawn from a declared table's rows, no recorded draw can be read, and nothing lists the tables or the draws (`h1g4tx`). | R | seen in the code | `n72b7t8zg` | Holds; wave 5, with `substrate/datasets` |
| `substrate/analysis` `acceptCalculation` | A member's spreadsheet is accepted without being worked out again, also where it was found to differ (`dd3db8`, `jcjy2y`). Until it is mended `ui/subjects` doesn't offer it. | F | seen in the code | `n89fb96g0` | Holds; wave 5, with `n6a7ev269` |
| `substrate/norms` `recordKnownThrough` | Nothing reads the days up to which a version was recorded as still in force. | R | seen in the contract | `nfnfy1061` | **Mended** by 533 |
| `substrate/norms` `acceptNormsProposal` | The comment doesn't say what taking up a proposed adoption or force needs. | minor | seen in the code | `nr1596svw` | **Mended** by 533 |
| `found/calc` `Step` | The comment doesn't say what a share's `part` may be. | minor | seen in the code | `nyx6sqxfa` | Holds; with the next change to `found/calc`, one sentence |
| `slice/bias`, its `CLAUDE.md` | It says that `substrate/time` fills the slot `registerMeasure`; it is `substrate/calendar`'s `lateStage`. No code changes. | minor | seen | `nw93zrhr5` | **Mended** by 527 |
| `intake/attestations` `setArchiveSaving` | An address that only the team's setting, now off, asked to have saved in an archive could be sent in place of the one a member asked for (`2vvmf0`). | P | seen in the code | `nbexbw9tf` | **Mended** by 531 |
| `intake/attestations` `Attestations` | What is told of an archive save was read from one home alone of the same bytes. | F | seen in the code | `njc1dvgqy` | **Mended** by 531 |
| `intake/file-safety`, a test of its grades | It fails on a loaded machine and passes alone (`56px7a`). | minor | seen once, its cause not proven | `negpjgnty` | **Mended** by 589 |
| `slice/restore`, a test | The same: the runtime resets its object for a storage timeout under load. | minor | seen once, its cause not known | `n23gykytp` | **Mended** by 589 |
| `intake/acquisition` `contentOf` | A telephone number that an agenda, minutes or a staff report prints is kept in the list of what the document names, and goes into the exports (`vkn739`). | P | seen in the code | `nr3kac6vw` | Holds; wave 6, with `intake/interpretation` |
| `slice/publication` `DeletionGround` | A whole edition is deleted for one document in it, that an order names or that is unlawful to possess, and a document can't be destroyed alone (`693q64`, `mtb4xp`; item 606). | L | seen in the code | `n7h0qgxn4` | Holds; wave 5, by the second landing of the family, on paper in 549; [`owed/ruling-606.md`](owed/ruling-606.md) |
| `slice/docket` `DeletedWhat` | An owner can only have the whole edition deleted, also where one document is the cause (`693q64`, `mtb4xp`; item 606). | L | seen in the code | `n6qvcnjc7` | Holds; wave 10, written anew; [`owed/ruling-606.md`](owed/ruling-606.md) |
| `kernel/ops` `RefusedWhy` | What a refusal names beyond its code (a size and its bound, a field, a role, which result differs) is dropped before it reaches the caller, though dozens of contracts promise it (`h1yv81`, `dd3db8`). | F | seen in the code and the contract | `nhn74j751` | **Mended** by 568; what each package must still fill stands in the rows below |
| `kernel/instance` `placesToTurnTo` | No op lists the statuses in which an office may report on a duty, as the places chosen give them, so a member can't quote what an office says it has done, and a status held can't be worded (`w3rmsn`, `hyr2sg`). | R | seen in the code | `n7em6gq3s` | **Mended** by 554 |
| `substrate/norms` `binds` | Whether a rule binds a body can come out wrong where a law is taken in by two others, by the order in which they are read; and it is undetermined where the rule wasn't in force at all (`m2h4y2`, `ajxk3v`). | F | seen in the code | `nh928y9xq` | **Mended** by 585 |
| `substrate/norms` `acceptNormsProposal` | Taking up a proposed relation is refused without naming the document, why it is held, or the figure (`5fyehr`); and that a proposal was taken up is told, against the contract's words, to somebody who may not see the rule. | F | seen in the code | `nz7s7ft7h` | **Mended** by 585 |
| `substrate/time` `mergeEvents` | As two events are merged, only the kept one's statement of whom it concerns stays. Where that rests on a limited document and the other's was open, those outside read that it concerns nothing (`p80hn5`). | F | seen by running it | `n43kgk34e` | **Mended** by 582 |
| `substrate/money` `TextMalformed`, with four more | What a refusal names beyond its code doesn't reach the caller, though the contract promises it: the caller learns that something is malformed, and not what (`ktanx7`). `kernel/ops` has the place for it since 568; the package must fill it. | F | seen in the code | `nppthsxwd` | **Mended** by 594 |
| `substrate/obligations` `TextMalformed`, with four more | The same. | F | seen in the code | `nsara9n7a` | **Mended** by 594 |
| `substrate/ties` `TextMalformed` | The same. | F | seen in the code | `nbkrbrtgg` | **Mended** by 597 |
| `substrate/judgments` `NotAJudgment`, `TreatmentPathRefused` | The same. | F | seen in the code | `ne9r878gq` | **Mended** by 597 |
| `substrate/interest-checks` `defineCheck` | The same. | F | seen in the code | `n2hg4t53r` | **Mended** by 597 |
| `substrate/norms` `DetailRefused`, with three more | The same. | F | seen in the code | `njvk2213z` | **Mended** by 585 |
| `substrate/organisations` `TextMalformed`, with four more | The same. | F | seen in the code | `nv3n4x2k5` | Holds; wave 4, `w4-organisations`, being landed |
| `substrate/analysis` `TextMalformed`, with twelve more | The same. | F | seen in the code | `n1wwcd62w` | Holds; wave 5, `w5-analysis` |
| `intake/acquisition` `PlaceOutside`, with five more | The same. | F | seen in the code | `nnht6tt7j` | Holds; wave 6, written anew; on paper in 561 |
| `slice/content` `PlaceOutside`, `PlaceMalformed` | The same. | F | seen in the code | `nc9mbjwqb` | Holds; with wave 6's users of `content`, ahead of wave 7; on paper in 571 |
| `slice/registers` `StatementMalformed`, with eight more | The same. | F | seen in the code | `ndq3mkvfv` | Holds; wave 9, written anew |
| `found/readers-civic` `readStaffRoster` | A line of a roster that prints the name surname first, "Birch, Bo", is dropped, and the reading says it kept every line (`8ghvb1`). | L | seen in the code | `n5n2924qc` | **Mended** by 600 |
| `found/reading` `PageUnread` | A page of an unencrypted PDF on which the PDF worker failed for a cause that may pass is told as settled, not as one to be read later (`cacyfj`). | F | read in the contract | `nc94tqyb9` | Holds; the unit `sf-reading` |
| `found/reading` `ReadPart` | A page that a measured AI model transcribed gets no letter, though its accuracy is known (`t9nges`, `bfr9fv`). No page is transcribed yet. | F | read in the contract | `ne0rqxjts` | Holds; the unit `sf-reading` |
| `intake/captured-files` `KeptFiles` | A file altered in storage after it was taken in can't be mended by bringing the same file again (`e7qaa1`). | R | read in the contract | `nzb7vvby1` | **Mended** by 584 |
| `ui/subjects` `person` | A follow whose last readings all reached nothing is listed as if it were read, without the reason (`mz962p`). | F | seen in the code | `netzz0wfn` | Holds; the unit `sf-subjects` |
| `ui/intake` `watched` | The same, in the list of follows. | F | seen in the code | `nxqb1nv5f` | **Mended** by 598 |
| `ui/find` `registers` | The same of a register's answer that is followed, where the team's own pacing, browser or copy held the readings back; and no reason is given in any case. | F | seen in the code | `nexvyh6m7` | **Mended** by 598 |
| `slice/export` `exportNotices` | No administrator is shown the notice of a full export: nothing hands it to the queue (`pg8wrt`, `ztvy8h`). | F | seen in the code | `ns9wy9tqn` | Holds; the unit `fb-notices-told`, running |
| `slice/export` `leftOutNotices` | The author of a private lead that an export leaves out isn't told in the app (`pg8wrt`, `awqq55`). | F | seen in the code | `nbh0zp46d` | Holds; the unit `fb-notices-told`, running |
| `slice/restore` `letInNotices` | No administrator is shown who was let in first after a copy was put back (`9w0rm1`). | F | seen in the code | `n4spg3m3e` | Holds; the unit `fb-notices-told`, running |
| `slice/content` `coverDocument` | A covered copy, a mark on a photo and what an archive holds are written after a wait without asking again whether the document is still held, so one expunged meanwhile leaves an address or a mark behind (`2tmbhk`); and two calls that cover the same places make each other's copy lapse. | P | seen in the code | `nnvqx8dy3` | Holds; wave 7, with `slice/renditions`; on paper in 571 |
| `slice/contradiction` `startContradiction` | What was said of a contradiction stays when the observation that is one side of it is expunged, and may repeat its words (`2tmbhk`). | P | seen in the code | `np4yqcjs2` | Holds; wave 9, by the feed that `slice/content` has from wave 7 |
| `slice/operations` `StandingWordsItem` | A watch, a request or a sweep can't be expunged whole: its address stays (`2tmbhk`, `9vk4q9`). | P | seen in the code | `n5ae0wmy8` | Holds; wave 7, with `slice/standing-acts`; on paper in 573. That the address goes out of the log of looks too waits for Bob (`qm0f8pp6d`) |
| `slice/operations` `standingWordsExpungedUnderHold` | An expunging under a hold doesn't say whose hold it was (`5qbxm3`). | F | seen in the code | `npecr7ev7` | Holds; wave 7, with `slice/standing-acts`; on paper in 573 |
| `slice/operations` `ActEntry` | Turns missed before a member looks by their own act are told nowhere (`sygewt`). | F | seen in the code | `nka9vbk56` | Holds; wave 7, with `slice/standing-acts`; on paper in 573 |
| `slice/operations` `acceptStanding` | Taking up a proposal to watch what is watched already leaves no line in the history (`b386fv`); and one made to the whole team can be taken up for a hidden project, and then leaves everybody's list. | F | seen in the code | `nhdkf31v4` | Holds; wave 7, the first with `slice/operations`, the second with `slice/sweeps`; on paper in 573 |
| `slice/operations` `NotRunning` | The outcome of a turn is written on an act that was stopped and set going again, or taken over, meanwhile: its first turn is put off, or its member's browser said to be unread (`4ktzmr`). | F | seen in the code | `naj2pg6qt` | Holds; wave 7, with `slice/standing-acts`; on paper in 573 |
| `intake/fetch` `archiveFolder` | An archive's list of a folder can't be read for a document that a member captured there and then, so the frontier lacks what lies beside it (`0jk819`). | R | shown by running it | `nsw2rrypj` | Holds; the unit `p16-fetch-folder`, running |
| `intake/fetch` `RenderLoad` | It doesn't say when an archive took what an archived page loaded, so the receipt of such a part states the page's instant as its own (`tkead5`, `hq1y65`). | F | seen in the code | `nbcbp264x` | Holds; mended by pull request 608, open |
| `intake/fetch` `Mandate` | The comment says that a redirect is judged under a member's own request as any other address, which such a request can't keep. | minor | seen in the contract | `n72edy8ab` | Holds; mended by pull request 608, open |
| `fleet/browser` `Load` | What an archive says beside each thing that a page loaded (the instant of its copy) isn't given, so most such instants stay unknown (`hq1y65`). | F | seen in the code | `nckq250j3` | Holds; **no job yet** |
| `kernel/provenance` `ServedWithPage` | It can't say that an archive served a part at an instant that isn't known. | F | seen in the contract | `n64q7711z` | Holds; **no job yet**. `intake/gathering` needs it before it states such a part |
| `kernel/provenance` `cutReceiptAddress` | Where the reason of a removal is a paid result's address alone, the receipt of the redacted copy keeps it after the cut (`pv4be6`). | P | seen by running it | `nem7tjwxb` | Holds; the unit `p16-reason-cut`, running |
| `intake/capture` `cutArrivals` | The same, in the arrival by which the redacted copy was filed. | P | seen by running it | `n8psfhbz8` | Holds; wave 4, the landing of capture's pieces |
| `intake/capture` `setDocumentEdge` | A link from a page that the caller doesn't see can't be withdrawn, so a document is retired while it stands, or can't be limited (`gse9ge`, `72kdx3`). | R | seen on the branches of wave 4, not on `main` | `nk12mkxt0` | Holds; wave 4, the landing of capture's pieces |
| `intake/review` `forgetReviewed` | Called from another package's transaction it throws, so no document could be expunged (`2tmbhk`, `pv4be6`). | P | seen by running it on `claude/w4-review`, not on `main` | `n3e0y2cwa` | Holds until the landing of capture's pieces; mended on `claude/w4-review` |
| `kernel/store` `closeRestoration` | Closing a restoration is one call and one commit whatever its size, so a large team's copy could be written whole and never completed (`r1vgyv`). | R | read in the contract | `n1stn6078` | Holds; the unit `fb-closing`, running |
| `intake/capture`, the clock of many packages' tests | It can end a wait while real work goes on, so a case fails on a loaded machine and passes alone (`56px7a`). | minor | seen in the code | `nfbztdag1` | Holds in part: 589 and 606 brought `tools/clock`. Each package that still has a copy takes it with its own wave, 4 to 10 ([`owed/fb-clock.md`](owed/fb-clock.md)) |
| `tool/browser-capture`, a test | It can wait without end for a browser page that has crashed (`56px7a`). | minor | shown on the like code of `ui/shell` | `nrphkxtmn` | **Mended** by 596; its notice is still to be closed |
| `slice/following` `Follow` | It doesn't say why the last reading of a running follow reached nothing, so the lists can't either (`mz962p`). | F | stated in the contract | `nm7bt8c7x` | Holds; wave 8, with `slice/following`, whose paper is to say it first |
| `slice/case-drafts` `grants` | In a team's copy put back each link to a draft is shown as live, and opens nothing. | F | seen in the code | `n4wt9zenx` | Holds; wave 9, with `slice/review-copies`; on paper in 602 |
| `slice/case-drafts` `draftsWorkedAfter` | Recording a reader's acknowledgment of an earlier statement isn't told as work on the draft (`mdtadz`). | F | seen in the code | `nk27zmq85` | Holds; wave 9, with `slice/case-drafts`; on paper in 602 |
| `slice/contradiction` `pairsToJudge` | A side whose words can't be given goes to the judge as an empty text, so "no conflict" may be said on no ground. | F | seen in the code | `nvjy63jwf` | Holds; wave 9, with `slice/contradiction-acts`; on paper in 603 |
| `slice/contradiction` `RecommendationShown` | Taking a respect from what a hidden project's run recommended opens it to everybody who sees both sides, unsaid (`jzwjqt`, `3b8zze`). Can't happen until the assistant recommends. | P | seen in the code | `n8r6sp0a0` | Holds; wave 9, with `slice/contradiction`, and the screen after it; on paper in 603 |
