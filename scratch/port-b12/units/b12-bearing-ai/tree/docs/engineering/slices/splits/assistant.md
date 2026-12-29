# Splitting `slice/assistant`

*On paper, 25 December 2026, with its contracts written: `slice/answer-check` (now [its contract](../../../../packages/slice/answer-check/contract.ts), with its code), `slice/run-kinds` (now [its contract](../../../../packages/slice/run-kinds/contract.ts), with its code), `slice/run-web` (now [its contract](../../../../packages/slice/run-web/contract.ts), with its code) and `slice/assistant` (now [its contract](../../../../packages/slice/assistant/contract.ts)). Measured on them. One reader has read the papers blind, and they were mended on it: the fourth piece came of that. The package never had code.*

**In short.** Four packages, since what the design and the rulings ask would bring the one contract to some 135 KB bound to its code.
- `slice/answer-check`, **17 KB** bound: whether what an AI says may be shown or proposed. Pure, with no table.
- `slice/run-kinds`, **15 KB** bound, on it: what a member may ask, which uses each kind of run has and who is shown it, and the form in which the root gives a tool. Pure, with no table.
- `slice/run-web`, **29 KB** bound, on the check: a run's searches, the pages it reads, and which addresses it was shown.
- `slice/assistant`, **86 KB** bound, on all three: everything else, from a member's asking to the end of a run.
- Nothing is asked upward, and there is **no slot** between them. `slice/assistant` tells `slice/run-web` when a run begins, what it was shown and sent, and when it ends.
- **Worst cost:** some fifteen functions beneath are written for the one package above; and what `slice/run-web` holds is only as true as what it is told.

## The pieces

| Piece | Holds | Items of today | Assigned | Formatted | Bound | Source, a guess |
|---|---|---|---|---|---|---|
| `slice/answer-check` | the forms of an answer, the check, what is left of an answer for a member who may see less, the lists of words, `guideRules` | 5 | 5,306 | 16,761 | **17,170** | 50 KB |
| `slice/run-kinds` | what a member asks for, the table of kinds, the uses of each part, a tool, a kind of work and a field as given | 9 | 8,705 | 14,935 | **15,079** | 10 KB |
| `slice/run-web` | showings and sendings, addresses tried, searches with their looks, `searchWeb`, `readWebPage`, places to look | 11 | 10,229 | 27,736 | **28,732** | 55 KB |
| `slice/assistant` | a run and its states, from its quote to its end, the desk and the gate, waits, logins, what is held and forgotten, finds, standing readings, the slots | 93 | 64,126 | 84,261 | **86,419** | 260 KB |

Bytes. None of the 118 items goes. The contract was 95,479 formatted and 97,770 bound at `b0e4787e4`, before anything was taken in.

The last has two checkers, being over 75. The halves part at "a run": 31 KB before it with the head, 53 after; or, more evenly, at "what it says", 52 and 33. It has some 3,500 bytes left under the line of 90 where a package is cut again.

## The lines looked at

| What goes out | `slice/assistant` then, bound | Cost | Verdict |
|---|---|---|---|
| Nothing | about 135 (the four papers, less two heads, two bindings and what crosses) | | over the limit of 100 |
| The check alone, the design's first line | about 119 | one contract more | not enough by itself |
| The check, and the web in a run beneath | about 100 | two contracts more; fifteen functions for the one above | drawn first, at 90. What the blind reading asked for, and 35 citations that had been left out for size alone, would bring it to the limit |
| **Those two, and what may be asked with what each kind of run may use, beneath** | **86** | a third contract more, pure and small | **drawn here** |
| The check, and what runs with no member present, above | about 114 | a run is opened, moved and ended here, so the upper one would need a hold on all three | not enough, and no clean line |
| Beside the three drawn, logins | about 84 | an opening given has a waiting run go on: a slot upward | held back |
| Beside the three drawn, finds, exploring and standing readings, above | about 81 | as the fifth row | held back: where it is cut next |
| Beside the three drawn, judged answers and the share cited | about 82 | the answer's mark would be known in two packages | held back |

All but the row drawn are estimates from the sections' measured sizes.

## What crosses

- **To `slice/run-kinds`:** `ReadInRun`. **To `slice/run-web`:** `addressesIn`.
- **To `slice/assistant`, from the kinds:** `AskedFor`, `SaidBefore`, `RunOver`, `ASKED_PARTS`, `PART_USES`, `runKind`, `WordsOf`, `ProposedAs`, `ToolUse`, `ToolGiven`, `WorkTaken`, `DraftField`.
- **To `slice/assistant`, from the check:** `RunResult`, `ReadInRun`, `answerForm`, `checkAnswer`, `checkJoiningWords`, `checkProposed`, `resultWithout`, `wordsWithout`. **From the web:** `RunWeb`, `beginRunWeb`, `showMembers`, `showDocument`, `sentByRun`, `endRunWeb`, `forgetRunWeb`, `forgetWebOf`, `addressStands`, `tryAddress`, `addressesTried`, `AddressTried`, `searchesOf`, `WebSearched`, `searchBy`, `ownSearches`, `carryOwedLooks`.
- **Upward: nothing.** The design expected a slot for what a run was shown. It is held beneath instead, and told. What fetch asks of a run (`runMandate`) stays above, since it is asked of the run and its sign-ins too, and takes the address's standing from beneath.
- **What they must never do:** nothing beneath tells anybody but the package above what a run searched for or was shown; `addressStands` counts nothing, and `tryAddress` alone does; `showDocument` is given only a document's own words, as its tool says; `resultWithout` never says how much it left out.
- **Transactions.** `beginRunWeb`, `endRunWeb`, `forgetRunWeb` and `forgetWebOf` join the caller's (`joinTransaction`): both packages live in the head.

## Facts with one holder

By the design's numbers ([`assistant-build.md`](../contracts/assistant-build.md), §1 and §2).

| Fact | Holder |
|---|---|
| F7, T6, was this address shown, and by what; T8, a search | `slice/run-web` |
| F12, does this sentence pass | `slice/answer-check` |
| F2, what kind of run is it | `slice/run-kinds` (`runKind`), but for the form of its result, which `slice/assistant` chooses |
| F6, T7, where the words are and when they go | `slice/assistant`; of the web's, `slice/run-web`, asked in the same transaction |
| F1, F3 to F5, F8 to F11, F13, F14; T1 to T5, T9, T10 | `slice/assistant` |

## Who uses it, and what each will use

| User | Changes |
|---|---|
| `edge/words` | the codes of the check and of the web stand under their own packages |
| `app/plane` | `startRunWeb` before `startAssistant`; `guideRules` and `placesProposed` from the pieces; the tools, kinds of work and fields in the form of `slice/run-kinds`, the two web ops among them |
| the packages with a slot it fills | nothing |

No package has code or a contract that imports `slice/assistant`. No cycle, by script over the contracts on `main` with every paper in their place.

## Order

`slice/answer-check`, `slice/run-kinds`, `slice/run-web`, `slice/assistant`, after `slice/plan-replies`. The check needs nothing but `slice/guides` and a type that `slice/project-journal` is to have, and takes from `slice/projects` until then, so it can be written at any time after that, and the kinds beside it. In how many pull requests, and by which worlds of tests: [`six-assistant-contracts.md`](../port/owed/six-assistant-contracts.md), "Owes".

**For Bob:** he was asked of the cut in the viewer (`qvh9kvwwa`), and agreed (item 768 (b)). No answer, refusal or screen changes by it.

---

# The full assignment

By script from the contract: 118 items, all exported, none missing, none twice. Bytes are those of today.

## `slice/answer-check` (5 items; 5,306 bytes)

- **what it says** (4; 4,866): `Rest` (now `SentenceRests`), `Sentence` (now `AnswerSentence`), `Withheld` (now `SentenceWithheld`), `RunResult`
- **what it fills for others** (1; 440): `guideRules`

## `slice/run-kinds` (9 items; 8,705 bytes)

- **what the composition root gives** (5; 3,881): `ToolUse`, `PART_USES`, `ToolGiven`, `WorkTaken`, `DraftField`
- **what a member asks for** (4; 4,824): `RunOver`, `SaidBefore`, `AskedFor`, `ASKED_PARTS`

## `slice/run-web` (11 items; 10,229 bytes)

- **the open web, in a run** (10; 9,833): `WebUnreached`, `SearchedBy`, `SearchCame`, `WebSearched`, `AddressComposed`, `VariedSpent`, `AddressUndirected`, `AddressInConfidence`, `searchWeb`, `readWebPage`
- **what it fills for others** (1; 396): `placesProposed`

## `slice/assistant` (93 items; 64,126 bytes)

- **binding** (5; 1,203): `ASSISTANT_PACKAGE`, `ASSISTANT_READINGS`, `FIND_ID`, `FindId`, `Assistant`
- **what the composition root gives** (5; 7,278): `Door`, `AssistantStart`, `AssistantConsumer`, `RegistrationRefused`, `startAssistant`
- **what a member asks for** (2; 1,303): `ASSISTANT_LIMITS`, `RunAsked` (now `AssistantAsked`)
- **before it starts** (14; 4,867): `Shown` (now `QuoteShown`), `RunQuoted`, `AssistantUnavailable`, `AskedElsewhere`, `SubjectAbsent`, `RequestAbsent` (now `WorkRequestAbsent`), `FieldNotDrafted`, `BoundsMalformed`, `WordsMalformed`, `RunsOver`, `ShownChanged`, `StartCode`, `quoteRun`, `startRun`
- **a run** (26; 19,646): `RunConditions`, `RunWait`, `RunEnd`, `RunStepName`, `RunState` (now `AssistantRunState`), `RunStanding`, `UseBound`, `RunMade`, `RunShown`, `RunOwn`, `AnswerMark`, `readRun`, `runLog`, `runs`, `runProgress`, `ATTENDED_MINUTES`, `attendRun`, `MarkUnknown` (now `AnswerMarkUnknown`), `answerTaken`, `stopRun`, `WaitAnswered`, `NotWaited`, `answerWait` (now `answerRunWait`), `LoginNotCallers`, `directRunLogin`, `openRunLogin`
- **what it says** (9; 6,413): `WrongBecause`, `AnswerJudged`, `Verdict` (now `AnswerVerdict`), `AnswerAbsent`, `judgeAnswer`, `answersJudged`, `NothingThere`, `expungeFromAssistant`, `draftMade`
- **what it finds for a question** (5; 2,334): `Signal` (now `FindSignal`), `Find`, `finds`, `FindAbsent`, `setFindAside`
- **how much of what it proposed was used** (4; 1,764): `CitedReader` (now `ProposalsCitedReader`), `CitedRegistered` (now `ProposalsCitedRegistered`), `registerCited` (now `registerProposalsCited`), `proposedAndCited`
- **a connection's test** (1; 955): `testConnection`
- **with no member present** (3; 3,500): `ReadingWaits`, `NotRead` (now `NewsNotRead`), `standingReading`
- **what it puts before members** (4; 1,289): `RunWaitsCode`, `RunEndedCode`, `FindCode`, `ASSISTANT_ITEMS`
- **the seam** (6; 9,135): `assistantDesk`, `GateCode`, `assistantGate`, `assistantRoute`, `replyRuns`, `runOfRequest`
- **what it fills for others** (9; 4,439): `runSeen`, `runMember`, `runInstructions`, `runMandate`, `runsUnderLens`, `measuredAtJudging`, `measuredFalseAlarms`, `translator`, `transcriber`
