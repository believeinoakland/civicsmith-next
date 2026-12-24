# Known faults on `main`, 24 December 2026 (origin/main at 0badbfc0, pull request 441)

By reading alone: no test or build was run, and no fault was reproduced. Nothing is installed, so no member or reader has met one.

**47 faults held in packages that have code; ten are mended since (rows 37 to 43 and 45 to 47, by reading `main` after 461), so 37 hold. Beside them, the contracts of ten packages without code contradict the canon or themselves in 60 places** (section 2). 18 more are doubtful (section 3).

Harm: **P** a private matter reaches somebody, or can't be removed; **L** lost or wrongly recorded; **F** somebody told something false, or not told; **R** refused or stuck; minor.
Will be: *anew*: written anew (482, 495, 530; `splits/ORDER.md`), so the code goes, but the contract is carried on, and a fault stated in it goes on unless it is changed first; *moved*: cut out of its package as it is, so the fault moves along; *neither*.
Mend: the number is an open pull request. "Held": its code won't be used, since 530 has the package written anew; the mend is then only material for the new contract.

## 1. Packages with code

| # | Item to raise the notice on | What goes wrong | Harm | Will be | Mend on a branch | Size | How sure | Written down in | Known since, or landed by |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `slice/docket` `HomeDetails`, `PlacingBar` | A home address printed in an order, a disclosure or an outcome that the team adds itself is asked about nowhere and can be published (`vkn739`). | P | anew | 407, held | unit | seen in the code | OWED.md; faults-on-main 1 | 315, 23 Dec |
| 2 | `slice/docket` `PlacingBar` | A response can be published although its sender's withdrawal waits in the inbox: the contract excepts responses (`jp8djv`). | P | anew | 407, held | unit | stated in the contract | docket-split.md, fault 1.8 | 24 Dec |
| 3 | `slice/docket` `placeEntry` | A file carried for an entry that is then refused or stopped stays in the public store, named by nothing: nobody calls `dropCarried`. | minor | anew | 410, held | small | seen in the code | OWED.md; 370, "Not done" | 24 Dec, 370 |
| 4 | `slice/publication` `clearEdition`, `MaterialUnderOrder`, `OrderedPart` | A document a court ordered withheld can go out again in another edition under its other fingerprint, since orders are judged by fingerprint. So is what an order reaches (`OrderedPart`): a part can stay readable under its document's other one (461). | P | moved | 401 | unit | seen in the code | docket-split.md; 401 | 24 Dec |
| 5 | `slice/publication` `clearEdition`, `clearEntry` | What was deleted as unlawful to hold isn't refused when somebody publishes it again (`mtb4xp`). 401 itself leaves a gap: the same bytes held as another document. | P | moved | 401, in part | unit | seen in the code | docket-split.md; 401; HANDOFF.md | 24 Dec |
| 6 | `slice/looks` `ReferenceSubject`, `SubjectSeen` | A name a document mentioned stays in the log of looks after that document is expunged (`2tmbhk`). | P | neither | 403 | unit | seen in the code (nothing on main forgets it) | 403 | 24 Dec |
| 7 | `slice/registers` `expungeRegisterWords` | After an import is expunged the log of looks keeps the address asked, with the person's or committee's number in it. | P | anew | 403 | small | seen in the code (registers makes no call to cut it) | OWED.md; faults-on-main 3; registers-build A1 | 318, 23 Dec |
| 8 | `slice/registers` `planImport` | Files asked of a register's source to count, or in a reading that was stopped, are in no log of looks (`sygewt`). | F | anew | 403 | small | seen in part (one call writes the log, as an import's reading ends) | 403 | 24 Dec |
| 9 | `slice/registers` `importRegister` | A line with one comma too many and a blank last cell is taken as good, its cells recorded one column off. | L | anew | no | small | seen in the code | OWED.md; faults-on-main 4 | 318, 23 Dec |
| 10 | `slice/registers` `importRegister`, `ImportRefused` | Bringing in an older file makes old amounts the latest and marks newer rows gone. | L | anew | no | unit | seen in part (the order goes by the turn of reading; no refusal exists) | registers-build A3 | 24 Dec |
| 11 | `slice/registers` `removeRow` | A removal stopped midway can't be gone on with: asked again it says the row is removed though files may still hold it. | P | anew | no | small | only written down, not verified | registers-build A4 | 24 Dec |
| 12 | `slice/registers` `Searched`, `searchRegisters` | A search answers "none" without saying that rows out of use or not ready weren't searched (`wwwc20`). | F | anew | no | small | stated in the contract | registers-build A5 | 24 Dec |
| 13 | `slice/registers` `readingRows` | A neighborhood or district that Civicsmith worked out better is told as a change the register made. | F | anew | no | unit | seen in part (the worked-out area is written into the cell) | registers-build A6 | 24 Dec |
| 14 | `slice/registers` `FileOrigin` | The address of a source document stays on its rows after that document is expunged or its address cut back. | P | anew | no | small | stated in the contract | registers-build A8 | 24 Dec |
| 15 | `slice/registers` `rowsRemovedUnderHold`, `expungeRegisterWords` | Words expunged from a register while a litigation hold stands are told to nobody (`5qbxm3`). | F | anew | no | small | stated in the contract | registers-build A2 | 24 Dec |
| 16 | `slice/following` `expungeFollowWords`, `FollowWordsItem` | The address and identifier of a follow can't be expunged by any act, though a court order may ask it (`9vk4q9`, `2tmbhk`). | P | anew | no | unit | stated in the contract | contract-findings 2; following-build A | 24 Dec |
| 17 | `slice/following` `followWordsExpungedUnderHold` | An expunging under a hold doesn't say whose hold it was, so its placer can't be told (`5qbxm3`). | F | anew | no | small | stated in the contract | contract-findings 3 | 24 Dec |
| 18 | `slice/following` `SecondLook` | A note removed for good reads as an empty note, without saying that or on what ground (`2fvj3r`). | F | anew | no | small | stated in the contract | contract-findings 4 | 24 Dec |
| 19 | `slice/following` `followLooks`, `FollowReading` | When a document is expunged, the look that found it vanishes from the follow's history (`sygewt`). | F | anew | no | small | only written down, not verified | following-build E | 24 Dec |
| 20 | `slice/inquiry` `concludeQuestion` | A question opened on a conflict that went with an expunged document can never be concluded, only set aside. | R | anew | no | small | stated in the contract | OWED.md; faults-on-main 14; inquiry-build C2 | 306, 23 Dec |
| 21 | `slice/inquiry` `writeVersion` | A leg later held as a hunch comes out of an older version as an ordinary leg that counts as evidence (`crekvg`). | F | anew | no | small | stated in the contract | inquiry-build C4 | 24 Dec |
| 22 | `slice/inquiry` `makeTeamQuestion`, `concludeQuestion` | A question nobody asked can be concluded or divided, and then never opened to the team. | R | anew | no | small | stated in the contract | inquiry-build C1 | 24 Dec |
| 23 | `slice/inquiry` `QuestionAct`, `HunchClearedShown` | A reason that was expunged reads as if none was given (`d5kpaf`, `2fvj3r`). | F | anew | no | small | stated in the contract | inquiry-build C7 | 24 Dec |
| 24 | `slice/inquiry` `QuestionOrigin` | A question the machine raised through another package doesn't say so, nor who took it up and why (`0m0wv0`, `b386fv`). | F | anew | no | small | only written down, not verified | inquiry-build C3 | 24 Dec |
| 25 | `slice/inquiry` `LegUncitable` | A version whose document was limited meanwhile is accepted without a word. | F | anew | no | small | only written down, not verified | inquiry-build C5 | 24 Dec |
| 26 | `slice/inquiry` `RequirementHeld` | A requirement whose question was divided can never be asked about again. | R | anew | no | small | stated in the contract | inquiry-build C6 | 24 Dec |
| 27 | `slice/inquiry` `drawingsMovedAfter` | In a team's copy put back, this feed starts below what its readers have read, so contradictions go unseen. | L | anew | no | small | seen in the code (inquiry offers no rebuild) | inquiry-build C8 | 24 Dec |
| 28 | `intake/capture` `NotCaptured` | A capture that Civicsmith's own calls broke off is told as the source's failure. | F | anew | 400, held | unit | only written down, not verified | 400 | 24 Dec |
| 29 | `intake/capture` `digestsOf` | For a source that is cited and was never captured it answers "not worked out yet" for good. | F | anew | 400, held | small | only written down, not verified | 400 | 24 Dec |
| 30 | `intake/capture` `captureUnder` | That a source went back to an earlier text may go untold where only an archive shows it. | F | anew | no | small | only written down, not verified | OWED.md; faults-on-main 18 | 290, 23 Dec |
| 31 | `intake/acquisition` `interpretPart` | A register behind a fee that Civicsmith fetched signed in stays plain text: its entries aren't read (`x05tda`). | R | anew | 405, held | small | seen in the code | OWED.md; faults-on-main 13 | 285, 23 Dec |
| 32 | `kernel/provenance` `recordReceipt` | Two arrivals of one document in the same millisecond can't be told apart, so an address may not be cut back. It also makes a test of capture fail at times. | minor | neither | 400 (this part is carried over) | small | only written down, not verified | 400; 403 | 24 Dec |
| 33 | `substrate/analysis` `calculationForCase`, `CalculationStale` | A calculation whose input changed is refused to a case, where the publisher should be able to disclose it (`v9cwcd`). | R | moved | 396 | unit | seen in the code | contract-findings 7 | 24 Dec |
| 34 | `substrate/analysis` `Workbook` | A stored text `7` is said to agree with the computed number 7 (`56smyt`). | F | moved | 396 | small | only written down (that `found/formats` doesn't tell the two apart was seen) | 396 | 24 Dec |
| 35 | `substrate/analysis` `LintKind` | The check for numbers stored as text is promised, never made, and nobody is told so (`w44jb0`). | F | moved | 396 with 398 | small | seen in the code | 396 | 24 Dec |
| 36 | `substrate/norms` `BindingBasis` | The answer on what a rule rests on leaves out the basis of the rule that incorporates it, which its comment promises. | minor | moved | 396 | small | stated in the contract | 396 | 24 Dec |
| 37 | `found/formats` `openDocument` | **Mended (457).** Hidden words in the first Word for the Macintosh are given as shown, and nothing says so (`vkfdk1`). | F | neither | 398 | small | stated in the contract | contract-findings 8 | 24 Dec |
| 38 | `found/formats` `openDocument`, `Unread` | **Mended (457).** In quickly saved older Word files, headings and hidden words may be told wrongly, unsaid. | F | neither | 398 | unit | only written down, not verified | 398 | 24 Dec |
| 39 | `found/formats` `readWorkbook` | **Mended (457).** Sound Excel 5 and 95 files with links to their own sheets are refused, and some of their words are missed (15 gaps). | R | neither | 398 | unit | only written down, not verified | 398 | 24 Dec |
| 40 | `found/formats` `DocumentStructure` | **Mended (457).** A picture inside a paragraph can be counted twice when a web page is read in pieces. | minor | neither | 404 | small | only written down, not verified | 404 | 24 Dec |
| 41 | `found/formats` `Unread` | **Mended (457).** A web page with a very long tag says no text was lost where some may be, or leaves a picture unstated. | F | neither | 411 | small | only written down, not verified | 411 | 24 Dec |
| 42 | `found/recognisers` `Entity` | **Mended (457).** An agenda item can get the subject of the item before it, or a line of the page's foot as its subject or sender. | L | neither | 411 | unit | seen in the code | 411 | 24 Dec |
| 43 | `found/reading` `Counters` | **Mended (457).** This package and `intake/acquisition` judge differently whether text was lost, so one document is whole to one and in part to the other. | F | neither | 411 with 405; claude/w1-readers (not pushed) | small | only written down, not verified | 411; Port #13 | 24 Dec |
| 44 | `slice/contradiction` `CandidateShown` | A member's first act on what a hidden project's run found opens it to everybody who sees both sides, and the screen (`ui/document`) doesn't warn. Can't happen until the assistant judges pairs. | P | moved | no | small | seen in the code (the words exist, no screen uses them) | OWED.md; 433 | 306, 23 Dec |
| 45 | `slice/public-read` `PUBLIC_CASE_LIMITS` | **Mended (458).** A value withheld at the deepest place comes to depth 37, past the promised 36. No known field is that deep. | minor | neither | no | small | stated in the contract | OWED.md; 390 | 24 Dec, 390 |
| 46 | `slice/looks` `expungeWords` | **Mended (459, 460).** Eight packages call an expunging "irreversible", which the ladder keeps for publishing (`21ce86`); it should be "terminal". The password is asked either way. Also: `slice/operations` `expungeStandingWords`, `slice/content` `expungeObservation`, `slice/docket` `expungeFromDocket`, `slice/following` `expungeFollowWords`, `slice/guides` `expungeGuideWords`, `intake/capture` `expungeDocument`, `intake/sources` `expungeItem`. (`slice/registers` `removeRow` and `expungeRegisterWords`, too, mended with them.) | minor | neither | no | small in each | stated in the contract | OWED.md; HANDOFF.md; 390 | 24 Dec |
| 47 | `ui/entry` `setup` | **Mended (455).** Setup sends members to "AI providers" and "People", screens that don't exist. | minor | neither | no | small | seen in the code | 433 | 24 Dec |

**Rows 4 and 5 stay open** though 461 brought 401's commit 4a843341 to `main` (item 533): it mends notice `n47cy3k68`, that a docket entry can't say it carries a cleaned copy, which is no row here. Judging by document, which mends row 4 and part of row 5, is 401's later commit 1fb0b6d9.

Two columns are judgments of this reading: the size of a mend, and the harm. "Known since" is when it was written down, as far as was easily told. Each item named was found as an export of its package's contract.

## 2. Contracts of packages without code

From section 5 of each `docs/engineering/slices/contracts/<package>-build.md` (24 December). Those pages were read; the contracts were not read against them, only that the item exists. No member can meet these: nothing runs. `slice/filings` has only its phrasings as code. Points that only ask for a missing item, or that the page calls possibly Bob's, are left out, so this isn't every point there. Each contract is changed before its code is written.

| Item | Point | What it gets wrong |
|---|---|---|
| `slice/case-preparation` `CaseFault` | C2 | an owner isn't told of a court order until after signing (`k69p2v`) |
| `slice/case-preparation` `HeldState` | C3 | a case is told as held though signing would refuse it |
| `slice/case-preparation` `VoidCause` | C4 | a determination that waits voids the case it waits for |
| `slice/case-preparation` `registerDeterminations` | C5 | two slots can't do what they promise |
| `slice/case-preparation` `recheck` | C6 | a case set to publish later stops, since nobody is signed in |
| `slice/case-preparation` `preparedCaseSeen` | C8 | texts are cleared under a litigation hold (`6v3f9w`) |
| `slice/case-preparation` `CHECK_VOIDS` | C9 | a change of bar voids nothing |
| `slice/case-signing` `signCase` | C3 | a repeated press is refused once the case is out |
| `slice/case-signing` `signCase` | C4 | what must be withheld never matches by its fingerprint |
| `slice/case-signing` `PublishRefused` | C5 | a thing judged after preparing to reveal a source is published for good (`98qhc1`) |
| `slice/case-signing` `PublishRefused` | C6 | three refusals are missing or come after signing (`k69p2v`) |
| `slice/case-signing` `StoppedBy` | C7 | "can't be told" is told as "not held" |
| `slice/projects` `startProjects` | C1 | a machine is to expunge, which the record refuses (`9vk4q9`) |
| `slice/projects` `lookedAgain` | C2 | looking again closes causes the member never saw (`rmtb4v`) |
| `slice/projects` `setCondition` | C8 | a member who sees less stops a watch |
| `slice/projects` `stancesTaken` | C10 | a statement can be lost in silence, which makes a reading stronger |
| `slice/projects` `startFrom` | C16 | a second project hints at a hidden first one (`8q1yq0`) |
| `slice/understanding` `startUnderstanding` | C4 | a hypothesis that rests on a document doesn't stop its being limited (`72kdx3`) |
| `slice/understanding` `HypothesisUnknown` | C5 | a hypothesis naming something removed is seen by nobody and can't be withdrawn |
| `slice/understanding` `askOfNoticed` | C6 | a finding can be left undecided for good |
| `slice/understanding` `NoticedDecided` | C7 | a decision shows its reader what they may not see |
| `slice/understanding` `reevaluations` | C10 | an empty list can be false (`rmtb4v`) |
| `slice/determinations` `outcomesPublished` | C2 | a determination on a held case voids that case (`zx7qjw`) |
| `slice/determinations` `Standing` | C3 | what was put back reads as never moved (`e2accy`) |
| `slice/determinations` `Affected` | C5 | what is withheld has no form |
| `slice/determinations` `Follows` | C6 | a question answered "no" proves the harm (`gaggfp`) |
| `slice/determinations` `determine` | C7 | it accepts what a case can't state, and then blocks the case |
| `slice/determinations` `expungeFromDeterminations` | C8 | a person named as harmed can't be removed (`9vk4q9`) |
| `slice/determinations` `reevaluate` | C10 | looking again is refused where nothing changed |
| `slice/determinations` `CureShown` | C11 | a cure that came before the breach still stands |
| `slice/action` `holdCheck` | C1 | what belongs to no project escapes every litigation hold (`5qbxm3`) |
| `slice/action` `RemovedUnderHold` | C3 | whose hold it was isn't told (`5qbxm3`) |
| `slice/action` `releaseHold` | C6 | somebody let in only to look could release a hold for good |
| `slice/action` `remindMe` | C7 | a reminder that nobody can end |
| `slice/action` `startActions` | C9 | an entry that rests on a document doesn't stop its being limited (`72kdx3`) |
| `slice/action` `takeBackEntry` | C11 | a reply recorded by mistake stays a step's product |
| `slice/assistant` `runMandate` | C4 | a site that redirects can never be read |
| `slice/assistant` `readWebPage` | C5 | an AI's own words can pass as the record's (`rf0e22`) |
| `slice/assistant` `RunResult` | C6 | an AI led by a page could offer an expunging |
| `slice/assistant` `Withheld` | C7 | an AI may say that something was done |
| `slice/assistant` `expungeFromAssistant` | C8 | an expunged run goes on without knowing what it was asked |
| `slice/escalation` `EdgeShown` | C2 | an answer can be passed over for good |
| `slice/escalation` `EdgeShown` | C3 | what was filed before it was attached never counts |
| `slice/escalation` `escalationActs` | C4 | a published case would tell of what is only planned (`mdzrps`) |
| `slice/escalation` `escalationActs` | C5 | a published case would tell of a breach not yet public (`m6s7s4`) |
| `slice/escalation` `Written` | C12 | withheld and removed look alike |
| `slice/filings` `FaceLine` | C2 | findings a text cites are not disclosed |
| `slice/filings` `TextSent` | C3 | a sending taken back closes the text for good |
| `slice/filings` `TextCite` | C4 | a colleague who sees less strips a cite |
| `slice/filings` `TextShown` | C5 | a blank can tell a colleague what they may not see |
| `slice/filings` `TextMoved` | C7 | a reason nobody saw counts as answered |
| `slice/filings` `Approval` | C12 | removed words can't be said to be removed (`9vk4q9`) |
| `slice/filings` `approveText` | C13 | words expunged in an action stay in approved files |
| `slice/plans` `PlanShown` | C1 | a suspected matter never becomes determined (`99rc80`) |
| `slice/plans` `startPlans` | C2 | a plan keeps its question from ever being dismissed |
| `slice/plans` `MatterStands` | C4 | what is withheld has no form, or is lost |
| `slice/plans` `OptionDate` | C5 | an option written again loses its reminders |
| `slice/plans` `PLAN_ITEMS` | C6 | a mark can blame the wrong reply |
| `slice/plans` `layOutScenario` | C12 | a scenario can't be laid out again once an option is done |
| `slice/plans` `OptionOrigin` | C13 | how a proposal was taken up isn't told (`b386fv`) |

## 3. Doubtful, not counted

| Where | Why it is doubtful |
|---|---|
| slice/registers `RowRemovedAlready` | the digest left of a removed row could be guessed by trying (registers-build A7); the page itself marks it as possibly Bob's |
| slice/registers `ImportReading` | the address of an answer for one number shows the filter that it promises not to tell (A9); not verified |
| slice/inquiry `RestsOnLimited`, `LegMoved`, `setQuestionAside`, `acceptSuggestedVersion` | inquiry-build C9, C10, C12 and C11: improvements or a decision, more than a plainly broken promise. C11 (accepting an account from a hidden project's run shows it to the whole team, unsaid) would be serious if the canon is read so |
| slice/following `acceptFollow`, `FollowReading` | following-build K and F: the contract is silent, so it is not sure what the code does |
| slice/following and slice/operations, expunging under a hold of a thing of no project | a confidential expunging would go through (following-build D); `slice/action`, which holds the holds, has no code, so nothing can be held yet |
| dist/ai-list and fleet/agent, field `store` | calls to an AI such as Mistral's would be refused (faults-on-main 10); no such AI is listed on main |
| slice/content `carriageLapsed` | an archive nobody asked about reads as lapsed (faults-on-main 17); its contract says so openly |
| kernel/authority `deactivateMember` | a member's sign-ins at sources go at the next wake (faults-on-main 21, there judged none) |
| slice/standing | the id of an expunged observation stays, shown to nobody (faults-on-main 23, there judged none) |
| slice/publication `clearEdition` | a team's copy older than its last publishing could give an edition's number to another text (HANDOFF.md, case-signing-build); no contract speaks of it, and nothing can be signed yet |
| substrate/time, stages (`vh3ss6`) | two items can stand in a stage that holds one, and no act takes one out; OWED.md calls it undecided |
| kernel/ops | a refusal drops which bound or cell was wrong (below2-money-org V12); the contracts say what is missing |
| fleet/provider-programs | Junie, and Gemini's program with no model named, send a member's prompt twice (418, p12-mimo.md); no contract promises once. Eight other programs weren't run |
| found/recognisers, found/readers-civic | English words in the code that `kgbb6h` wants in the jurisdiction's profile (V10, V19); not looked up whether they still stand |
| substrate/contracts | a contract for which the profile can't supply part of the key can't be held with its terms (V4); a gap between two canon entries |
| app/plane | limiting a document is refused where a member's connection names a slice's row; it can't be told, and nobody is offered such a connection |
| slice/export | the day a canceled event shows, and a town never being rendered (OWED.md) |
| substrate/money `acceptMoneyProposal` | lists a refusal that can't happen |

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

- 14 rows are only written down; none was reproduced, and several say so of the open pull requests' own words.
- The rebuilt code of 396, 400, 405, 407 and 410 mended many faults found *in itself*. Whether the older code on `main` has the same ones isn't known, so they aren't listed. That code was written by compacted builders and was never read again for this.
- `claude/w1-readers`, named by Port #13 as holding 398, 404 and 411, wasn't pushed when this was written.
- The seven older reports were read in their sections of what is left, not whole.
- The canon was asked for one entry (`21ce86`); other keys are cited as the sources give them.
- Open notices on `main`: 2, on `slice/projects` and `slice/understanding`, neither for a fault above.
