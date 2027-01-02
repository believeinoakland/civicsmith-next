# The blind reading of money-paper.md (landing B1: money, money-sums, contracts)
Read in /home/user/sm-b31-after (6257739d22); `money/contract.ts` is the same byte for byte in sm-b32-known. Nothing was run, compiled or changed. My own list was made from the code and the notices before I opened the paper. Paths are under packages/ unless named. Where this page and the paper differ, this page governs.

**Verdict: READY TO BUILD with findings 1 to 4 taken in.** The mends hold by the code. One shortened comment says something untrue, one half of `eventsMoved` goes out, and `factSeenSince` promises more than it can tell. Flaw 2 has a cheaper mend than the paper says: no contract of money is needed.

## Findings

**1. Weight 3. `recordFact`'s new comment is untrue (money.patch, hunk at 860).**
Old: "Written at one site, in money's own transaction, which keeps one home per fact, one source, an exact signed figure ...". New: "so **this act alone** keeps it to one source ...". A table's rows (src/record.ts `writeRow`) and a proposal taken up enter by other acts and are held to the same. Lost besides: one home per fact, and the one transaction. Say instead:
> Its grade is earned from its source and method, never given; a member's typed figure from a PDF enters at once, at a single typing's grade. Every fact, in whatever way it enters, is written at one site, in money's own transaction, which keeps it to one home, one source, an exact signed figure, no hypothesis and no obligation concerned: it is a row, which the record's gate does not judge.


**2. Weight 2. The second half of `eventsMoved` ("or something went with its paper") goes out.**
- It is more than `nqabjj78k` asks: joined, parted, withdrawn, brought back.
- It isn't what the paper says it is. `deletions_read` doesn't move "as papers go": it is the place read up to in the corpus's whole feed of cascades (kernel/passages src/expunged.ts:151-193). It moves with every document whose standing changes and every annotation answered too. Each would bring on a run over all facts.
- To leave it costs nothing later: it is a line in `time` and a comment, and no user is due for either.

So `eventsMoved` is the highest `seq` of `event_change`, as text, and nothing more. In its comment drop "or something went with its paper". In `moneyMoved`'s: "... or an event joined, parted, split, withdrawn or brought back, whether or not a fact concerns it." What is left is true and small; raise it on `moneyMoved` as `nqabjj78k` closes:
> Weight 1. Read in the code, not run; no page defines a detector. Where the only paper of an event is expunged, a figure read from another paper concerns it no more, and `moneyMoved` stays the same. So a detector's result stands by that event until something else moves. Should: it is worked out anew then too. `deletions_read` of substrate/time doesn't tell it alone: it moves with each cascade of the corpus.

**3. Weight 3. `factSeenSince` as worded tells too much and too little.** The code drawn gives the instant of the first adoption that is answered *now* (`bindingRow`, substrate/datasets src/ingest.ts:160). Two cases are then untrue of the comment:
- *Ann's paper is expunged and Bo's stays.* Her adoption isn't seen any more (`tableSeen` goes by the document), so `since` becomes Bo's later adoption, for Ann and for the scheduler alike. "Nothing of it is told" then hides from Ann her own match, and the payment reads as made by nobody: **"Overdue", untrue of a government** (weight 4 once B2 uses it). For events `knownBy` counts papers that went, for this very reason.
- *A crosswalk seen later.* A binding is answered only once each crosswalk of its columns is seen (`unseenThrough`, :149). Ann adopts over a public file, by a crosswalk that only she sees; Bo captures that crosswalk later. `since` is then Ann's adoption, before Bo could see the figure.

*Mend now:* the code as drawn, with a comment that promises only what it tells:
> Takes a fact, and answers since when the call sees it, by what it may see now: of one that rests on a table's row, however many facts lie between, when the adoption was made by which its binding is answered to the call (`AdoptedBinding`), since one table may be read in several papers; `null` of one that rests on a document. `null` whole where it may not see the fact. What was kept of it before then may tell of a hidden paper. Not told: an earlier sight by a paper that went, nor that a crosswalk was seen only later; whoever asks judges both. Internal.

The words in `AdoptedBinding` ("of several the first whose paper the call sees") are true and stay. *What B2 owes, to be added to `nkzcjq4c2`:* the two cases above, settled in `bindingResolver`. `at` can carry it: nothing in any src/ reads `at` or `adoptedBy` today, so no type has to change. The notice's words "the whole record still reads the match" don't hold with this function: the whole record is given Bo's time too.
Better still to leave the item to B2: question 4 below.

**4. Weight 2. Two sentences too firm.**
- `factsChangedAfter`: "nor what became of an event that it concerns, **which `moneyMoved` tells**". It tells no fact and no event. Say: "nor that an event it concerns was joined, parted or withdrawn: `moneyMoved` is another text then, and names none".
- `WaitsOn` (money-sums): "each with what of it ... **wasn't found**". A figure recorded before this was asked, or read with no reader, has `null`. Say: "each with whether the words cited have it, or, of one read from another figure, have that one (`inText`, `beneath`; `null` where that can't be told)". The comment in `contracts` has it right.

**5. Weight 1. `of` in `openMoneyProposals`** lost "never a fact". Write "to a trail's inclusions alone, none for an id of no trail".

## money.patch, hunk by hunk: what else I held
Outside the comments nothing changes but the one new item (held by taking the comments out of both files). No promise is lost in: the rule at the head, `registerMoneyExpunged`, `moneyLane`, `BoundRow`, `factsOfParty`, `FactLabel`, `factOf`, `factsResting`, `factsListed`, `NotOneFigure`, `sayWhetherSame` ("every act is kept" stands in the rule at the head), `FigureState`, `StatesAnswered`, `statesOf`, `setsOf`, the flow's walk, `acceptMoneyProposal`. "The passage that the fact rests on in the end" is firmer than the old words, and true: `isUnquoted` goes by `rootOf`, at any depth once the bound is gone. `MoneyFact`'s "(from outside, by the one that the caller knows it by: `eventKnownAs`)" is true only with item 1400's door (app/plane src/event-names.ts), so that line goes in no earlier than that half.
**Room:** 99,783 in the draft; with findings 1 to 5, in the draft's own form, 99,949 of 100,000 (reckoned on the draft, so count again), and 99,009 without `factSeenSince`. That is another reason for question 4.

## `eventsMoved`: does `time` have it already? No.
| What is there | Why it doesn't serve |
|---|---|
| The record's feed of cascades, set off by `setOff` | A joining that moves no day and brings nobody in sets off none (event-acts.ts:808, `NOTHING_MOVED`). Two sources of one payment, on one day, are just that |
| `eventMovesSeen`, `eventMovesOn`, `eventMovesGone` | Ask about cascades already known |
| `eventRelationsChangedAfter` | Tells only where the event has a relation |
| `eventPutRight`, `eventWithdrawn`, `eventIdsSeen` | One event at a time. `due` is asked at every arming (`rw0sg1`) |
| moved.ts, day-moves.ts | Days alone |

`event_change` is right: `logChange` is called in the act's own transaction for each of the four acts and for a split, no row is deleted, and the table is exported. `act_aliased` and `source_changed` bring on a run for nothing. That is harmless; leave it, since to filter by kind would scan.
**Who learns of what:** nobody, by the item itself. It is a number as text, goes only into `moneyMoved`'s digest, and that is kept in `detectors_run`, which leaves in no export. Through the results somebody may learn: flaw 2. The landing makes that prompt where it came late before, so flaw 2 is due before any page defines or measures a detector.
**Kept from before:** each team's `detectors_run.moved` differs from the new digest once, so one run follows the update. That is wanted, since it mends what stood stale. A run under way ends, and another follows.

## What is said before and after
| Of whom | Before | After |
|---|---|---|
| An office or payee that a detector noticed | One payment counted twice, or "undetermined", until a figure moves | Worked out anew after the joining. A result no longer raised is deleted (detector-run.ts, `DELETE` in `runVersion`) |
| A figure more than 32 steps above its passage | No doubt, words withheld from members, grade undetermined | As of any other |
| A state that a contract's side or a debt's schedule waits on | "£90,000" and "£9,000", no word | Each with whether the words cited have it; rows from before: that it can't be told |

No doubt is told of the wrong figure: `beneath` is a name of its own in all three packages. `waitsFor` serves both reads (money-sums src/contract-money.ts:131 and :339). `one_or_two_unsaid` stays ids alone: agreed.

## Is anything more than was asked?
- **`nqabjj78k` itself:** nobody defines or measures a detector from a page, and an op past the screens is all there is. By Arch's rule it stays: `time` and `money` open anyway, and it is some 20 lines. The half in finding 2 isn't asked, and goes.
- **The 32 steps:** asked ("however many steps down"), in code alone. The query is right rather than a loop with no bound, since a store put back may hold a circle. `SELECT` the row without `source_fact`; no row gives `null`, as today.
- **Cases:** `money`'s `events-moved` goes out: `money-sums`' run proves the same through it, and `time`'s the four acts. Keep the other five; of `time`'s, drop the going of a paper.
- **The sentences for an AI** in `contracts` and `money-sums`: few words, due with the fields. Kept.
- **A split into types:** not now, agreed.

## Old cases
None made untrue, as the paper says. It didn't name money figures.cases.ts:249 and resting.cases.ts:350-400, which ask `moneyMoved` too: no event moves between the two readings in either. Without finding 2's half those on expunging can't change at all.

## The two flaws of its part 7: both true
1. **Money's own acts on a row's figure: true, and a little wider.** Bo needn't write the table: once he has adopted the same roles the figures are his (`sourceSight`, src/facts.ts). Ann's withdrawal with its reason, her inclusions (`readSet`), "one figure" and standing are told, and his own act is refused with `act_standing` or `same_standing`, which tells of hers. What she said governs his sums as well. Ready: raise-acts.md.
2. **A detector's result tells of a hidden event: true, and with no joining too.** Two figures tied to two hidden events are told apart by the run, so it is "noticed" for somebody to whose own sums they are "one or two, unsaid". Ready: raise-detector.md. **The paper's reason to wait, that money's contract lacks room, is wrong:** the run holds each figure's `concerns` already, and `factOf` tells the reader's; so `money-sums` alone can keep and compare them, some 30 lines.

## Its decisions, and the questions for Arch
| | |
|---|---|
| Shorten, don't split | agreed |
| `factsChangedAfter` stays as it is | agreed: `contradiction` takes withdrawals alone (src/consumer.ts:155), and neither contradiction package reads what a figure concerns |
| `MoneyInText` a type of `contracts` | agreed: `money` stands above it |
| Comments of `nd472nkfm`, `nqpvcpgcg`, `n47q82fds`: none here | agreed |
| The event's paper that goes | overruled (2) |

1. **A day behind for a project's amount: stands no more as a question.** slice/projects contract.ts:347-349 promises it: what the four readers answer "may be a day behind", and "what a member is told of progress is never behind". (The "event merged" that the paper cites is of an item placed in a flow; the words that cover this are "whatever else a gap follows from".) So: yes, and `nqabjj78k` closes with B1.
2. **Flaw 1, raised and built with B2: yes.** One hand with the match, and before any page offers a binding. A choice of the session's, not Arch's.
3. **Flaw 2, raised and waiting: yes,** tied to the first page that defines, measures or shows a detector, and in `money-sums` alone.
4. **New, the only one that stands: may `factSeenSince` go to B2 whole?** Arch's order puts it in B1. *Recommended: yes.* A new item makes no user's suite due, B2 opens `money` anyway by flaw 1, and finding 3 shows that what it has to tell is settled only with `datasets`. It gives back some 1,000 bytes. *Until Arch answers* it is built last, with finding 3's words.

**Order:** the paper's, with `factSeenSince` as the last commit in `money`. **Size:** some 310 lines; 270 without `factSeenSince` and its cases.
**Not looked at:** the other packages' suites; whether the drafts compile.
