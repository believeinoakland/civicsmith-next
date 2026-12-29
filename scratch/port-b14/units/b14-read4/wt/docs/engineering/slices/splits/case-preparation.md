# Splitting `slice/case-preparation`

> The contracts are in [`contracts/`](contracts/), and hold where this drawing says otherwise: `case-evidence` 74 KB, `case-checks` 89, `case-preparation` 50. `VoidCause` stays with `slice/case-preparation`, and what moved is `MovedCause` of `slice/case-checks`; `judge` and `judgeNow` are `judgeCase` and `judgeCaseNow`; `slice/determinations` is told after the commit, by `tellOutcomes`: see [`w13-case-preparation-contracts.md`](../port/owed/w13-case-preparation-contracts.md).

> **Mended on reading all the drawings together, 24 December 2026.** The packages beneath are named by their pieces. What of a person is covered, and the copies that travel, are asked of `slice/renditions`; `RecordCheck` and the checks of the document of `slice/case-judging`; orders of `slice/public-docket`.

**In short.** Yes, it can be cut: into three. `slice/case-evidence` (what a draft's case rests on and how each thing in it may be told), about 54 KB; `slice/case-checks` (composing the case and judging it), about 65 KB; `slice/case-preparation` (the case prepared and held), about 44 KB. Today it is 116 KB, and about 125 with the mends its design already asks for.

The earlier "no natural seam" was right about the old code, where evidence and composing called each other. It isn't forced by the contract: evidence called upward to ask *what the case reaches*, and that can be answered from the draft and its findings, with no composed case. Put that fact in the lowest piece and every call runs one way.

**Worst cost.** "Is this case still as it was checked?" is asked down through all three pieces, without waiting, in the very turn that publishes. Today that would be one function. Two pieces are possible too (54 and about 94 KB), but the second has no room to grow: the docket's contract grew by 8 KB in one morning of mending.

## The pieces

| Piece | Holds | Contract, KB: assigned + head, binding, new = total | Source, KB (guess) | Needs of the others |
|---|---|---|---|---|
| `slice/case-evidence` | how each member is credited and who was asked; what of a document is left out; how a source knows; what of a person is covered; what was asked again to confirm a capture. It alone says what a draft's case reaches | 33.2 + 20.8 = **54** | 145 | nothing |
| `slice/case-checks` | what an owner acknowledged; the one table of checks, with each one's cause for voiding; the composed case; the slots for outward acts and determinations | 43.6 + 21.6 = **65** | 190 | `case-evidence` |
| `slice/case-preparation` | each prepared case, its text, what it pinned, how it stands, how it ended | 34.0 + 10.4 = **44** | 115 | both |

All three live in the project's scope. "Assigned" is measured from the contract, item by item, its present binding (8 KB) included. The rest is an estimate, itemised at the end. Together 163 KB, against 125 in one.

## What crosses

**From `case-evidence`,** 8 existing types to `case-checks` and 8 to `case-preparation`, nearly all shared refusals and pages. New promises, about 12 KB:
- `reachOf(draft)`: findings, materials, contributions; which of them this call may not see.
- `materialOf(document)`: which file travels, by which fingerprint, what of its source is shown, what is covered, what confirms it, what is lacking. One answer, so nobody works out half of it.
- `creditOf(contribution)`, `momentOf(instant)` (the day alone where the hour would tell), `bytesOf` (an owed file).
- `evidenceStill(…)`: waits for nothing; whether consent, a withdrawal, a copy or a credit moved.
- `evidenceMovedAfter`: a feed of every change here, one that was undone included.
- `creditsPublished(tx, …)`; what was expunged under a hold.

**From `case-checks`,** 7 types to `case-preparation` (`CaseFault`, `CaseWant`, `CaseNotice`, `VoidCause`, `DocumentShown`, `FindingWeighed`, `ConcernsShown`). New, about 12 KB, some 3 of it mends due anyway:
- `composeCase(…)`: the document, its text, and what each part rested on (the pins).
- `judge(composed, as of when)`, and `judgeNow(composed)`, which waits for nothing.
- `whatMoved(pins, since)`: the causes. It alone knows how a change bears on a case.
- `caseWasPublished(tx, …)`, which passes it on to determinations; its own expunging.

**Upward: nothing.** Four places would have pointed upward, and this is how each ends:

| Place | Ending |
|---|---|
| `NotInTheCase`, `SourceNotWithheld`, `TellsNoHour` ask what the case holds | `reachOf` and the source's standing are held in `case-evidence`. The canon says that other material crosses only as evidence a finding rests on (`vby91z`), so the findings' chain is enough |
| `chooseCredit` for "everything else" can depend on a determination, which only composing meets | it is never refused as `not_in_the_case`; a level chosen for nothing does no harm. One sentence changes |
| `checkCase` tells which prepared case a new one replaces | the op itself goes to `case-preparation`, which asks `judge` and adds that |
| a level "kept from the last edition" is read from the closed prepared case | on publishing, `case-evidence` is told, and keeps what each edition showed |

`VoidCause` divides: the causes that something moved stay with the checks; `replaced`, `ended` and the new `put_back` are added by `case-preparation`.

## Acts that touch two pieces

| Act | How it stays one |
|---|---|
| Preparing | writes in `case-preparation` alone (and names the draft in `case-drafts`, as today). Inside its transaction it asks `judgeNow`, which reads the other two without waiting: a credit or a cover changed meanwhile refuses it |
| The edition published | one transaction of `case-preparation` closes the case and calls `caseWasPublished` and `creditsPublished` in it. Safe to repeat |
| A credit, a cover or an acknowledgment changed while a case is held | writes in its own piece alone. The held case reads void from that instant, since its state is worked out at every read; its text is cleared later by the consumer, as today |
| Expunging | today one call may name places of all three. It becomes three acts, each for its own words: credits, how a source knows, why an address is visible (`case-evidence`); why a document is relied on (`case-checks`); why a hold ended (`case-preparation`). A held case that quotes such words is void at the next read |
| The last look | writes nothing; one chain of three calls in one turn |

## Facts with one holder

By the design's numbers. **`case-evidence`:** what the case reaches (F2), which document it is and how stated (F3), who gave it (F4), when (F5), credit (F6), what is covered (F7), what confirms it (F8). **`case-checks`:** what is said of a conflict (F9) and of another team's work (F10), the table of checks (F13), acknowledgments (T7). **`case-preparation`:** which case and edition (F12), where a prepared case stands (F14), its text. Asked of `slice/public-docket`: orders (F11). In each piece for its own: who may act (F1), whose words (F15).

The design feared this line because F2, F3 and F6 "would stand on" it. They stand wholly below it: each has one holder and is asked for whole, as `slice/docket`'s `mayPublish` is.

## Who uses it

| User | Today | Then |
|---|---|---|
| `slice/case-signing` | the handle, 9 types, the five functions for signing | `case-preparation`; `CaseFault`, `CaseWant`, `VoidCause` from `case-checks`; `ProjectUnknown` from `case-evidence` |
| `slice/determinations` | held findings; fills a slot | held findings from `case-preparation`; fills the slot of `case-checks` |
| `slice/action` | a case's hold; outward acts; what was expunged under a hold | `case-preparation`; the slot of `case-checks`; three feeds in place of one |
| `slice/case-drafts`, `slice/docket-signing` | their slots are filled from here | filled by `case-checks` |
| `edge/words`, `app/plane` | one package | three |

## Order, and what is not known

**Order:** `case-evidence`, `case-checks`, `case-preparation`. Beneath them first, as the design lists: question-reading, project-stances, reevaluation, sources, content and renditions, contradiction, case-drafts and review-copies, case-judging, public-docket and publication, docket-signing, registers. `case-signing` last.

**Not known**
- Which five names evidence once took from composing: that code is no longer on any branch I could find. I tested the line against every op and refusal in the contract instead, and found the four places above.
- Whether a calculation's inputs, a standard's text or a register's row can bring in a document that the findings' chain doesn't name. If so, `reachOf` must include them, and `case-evidence` needs those handles.
- That "withheld is judged first, and consent asked last" is now a rule across two packages. It has to be written in both contracts and tested over the real three.
- `case-checks` is the largest in source; its composing half is what might compact first. It isn't too large by contract.

**For Bob:** nothing new. What members see stays the same, but that removing words of two kinds takes two acts.

## Full assignment

Bytes, comments and citations included. Checked by script: 114 items, none missing, none doubled; with the present head they add up to the file.

**Beside what is assigned, in each piece:** a head of 2.4 KB; its imports, counted from the types its items use; 0.7 KB for handles; and where the binding is written anew, 4.6 to 5 KB. **New promises (estimates):**

- `case-evidence`, new 12.1 KB: `reachOf` 1.8, `materialOf` 2.8, `creditOf` 1.2, `momentOf` 0.5, `bytesOf` 1.2, `evidenceStill` 1.0, the feed 1.2, `creditsPublished` 0.9, expunged under a hold 0.9, its item 0.6.
- `case-checks`, new 12.1 KB: `composeCase` 2.6, `judge` and `judgeNow` 2.0, `whatMoved` 1.6, `caseWasPublished` 0.8, expunging and its feed 2.2, mends C2, C3, C5, C9 2.9.
- `case-preparation`, new 4.5 KB: expunging why a hold ended 1.3, mends C7, C8, C11, C12 3.2.


### `slice/case-evidence`: 47 items, 33216 bytes assigned, about 53,990 in all

- binding (1689): `RegistrationRefused` 166, `CASE_PREPARATION_TEXT_MAX` 179, `TextMalformed` 198, `CASE_PREPARATION_PAGE_MAX` 174, `PreparationPage` 227, `PositionMalformed` 107, `DraftNamed` 139, `OwnerRefused` 499
- how a member is credited (11037): `CreditedFor` 790, `CreditChosen` 746, `CreditShown` 2388, `credits` 829, `CreditAskId` 366, `askForCredits` 1761, `AskUnknown` 92, `creditAsked` 1087, `MyContribution` 371, `NotYourContribution` 385, `NotInTheCase` 119, `CoverAbsent` 110, `chooseCredit` 1993
- making the evidence ready (7760): `Lacking` 687, `MadeReady` 554, `READY_AT_ONCE` 131, `readyEvidence` 2966, `LeavesOut` 390, `TellsNoHour` 336, `leaveOutOfCase` 1086, `SourceNotWithheld` 285, `sayHowTheyKnow` 1325
- what of a person a document tells (7388): `DetailStands` 827, `HomeDetailsShown` 1512, `homeDetails` 739, `DetailUnknown` 131, `NumberStaysCovered` 285, `DetailUnplaced` 341, `checkHomeDetails` 1864, `leaveVisible` 1689
- what an owner acknowledges (507): `AsShown` 281, `ShownMoved` 226
- a case prepared, checked and held (212): `ProjectUnknown` 212
- removing what may not be held (4466): `ExpungedPlace` 1217, `NothingThere` 396, `DemandKindUnlisted` 200, `expungeFromPreparation` 1471, `expungeMyCredit` 1182
- what others are told (157): `CreditAskedCode` 157

### `slice/case-checks`: 27 items, 43569 bytes assigned, about 65,160 in all

- what an owner acknowledges (2832): `NotAskedAgain` 340, `Acknowledged` 186, `acknowledgeForCase` 2306
- the checks (26759): `FaultPlace` 113, `CaseFault` 2704, `ConflictStated` 667, `Wanted` 7212, `CaseWant` 848, `WANTED_AS` 495, `UNREAD_AS` 361, `OnlyAReader` 884, `Waiting` 321, `CaseNotice` 10743, `FindingWeighed` 623, `DocumentShown` 1155, `ConcernsShown` 633
- a case prepared, checked and held (6017): `VoidCause` 3356, `CHECK_VOIDS` 2661
- the slots higher packages fill (7350): `OutwardActsReader` 1044, `OutwardActsRegistered` 102, `registerOutwardActs` 517, `RecordEvidence` 282, `StatedInCase` 1240, `DeterminationsForCases` 3430, `DeterminationsRegistered` 123, `registerDeterminations` 612
- what others are told (611): `LateDisclosureCode` 611

### `slice/case-preparation`: 40 items, 33970 bytes assigned, about 44,370 in all

- binding (6476): `CASE_PREPARATION_PACKAGE` 682, `CASE_PREPARATION_READINGS` 244, `PREPARATION_ID` 231, `PreparationId` 303, `Preparing` 176, `CasePreparationStart` 2382, `startCasePreparation` 2458
- the checks (2668): `CheckedOver` 482, `CaseChecked` 1150, `checkCase` 1036
- a case prepared, checked and held (9842): `CaseNotReady` 258, `CheckMoved` 288, `TiesUnattested` 244, `PreparedByAnother` 437, `HeldState` 1120, `PreparedShown` 1440, `prepareCase` 2647, `PreparationUnknown` 400, `preparedCases` 541, `readPrepared` 1700, `NotHeld` 95, `endHold` 672
- removing what may not be held (1086): `PreparationPosition` 165, `preparationsExpungedUnderHold` 921
- for the package that signs (7506): `PreparedCase` 925, `preparedFor` 962, `RecheckDetail` 333, `recheck` 1284, `lastLook` 1060, `FileNotOwed` 90, `readOwedFile` 1841, `preparedWasPublished` 1011
- for the packages that rest on a held case (3156): `HeldFinding` 607, `heldFindings` 944, `heldStateOf` 559, `heldMovedAfter` 1046
- for the package that keeps litigation holds (1009): `preparedCaseSeen` 1009
- what others are told (2227): `CheckVoidCode` 133, `NoteTravelsCode` 176, `CASE_PREPARATION_ITEMS` 1918

sum assigned 110755 head 5597 file 116352 bytes.
