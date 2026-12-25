# How `substrate/obligations` is split

*Built on 25 December 2026 (pull request 780, item [803](../../../harvest/rulings/803.md)); drawn that day, under rulings 528 and 529. Measured from `contract.ts` on `main` (98,462 bytes, bound to its code), item by item, by script. The whole contract was read, and which source file reads which table. Both contracts were put together by script and measured, with the new functions written out in full; as built, the contracts are 77,670 and about 32,300 bytes, since the comment of each new function names who calls it. No second reader has read this drawing. Bob has agreed to it (`qfs76g4mf`, item 770).*

**In short**
- **Two packages:** `substrate/obligations` **77 KB** (every obligation held, every act and every read, all 9 tables) and, beneath it, `substrate/obligation-forms` **29 KB** (what an obligation says, how one that comes due is told, and what can be said of both from their text alone).
- **Nobody who uses obligations changes a line.** `substrate/obligations` passes the forms on, as `kernel/record` does with what went beneath it. No table moves, and no member sees a difference.
- **Built with the first thing that had to be added:** a member's reason that begins with a web address is refused (`nrh3zb8ea`). The words of the lists stayed under `obligations` in `edge/words`, and not under the forms, since a word that moves takes a new key.
- **Worst cost:** 313 KB of the 340 KB of source stay together, and the tests of a dozen packages run once more.
- **The other cut,** by which occurrences get a package of their own above obligations, divides the code too, but changes about ten packages and a dozen test worlds. It is drawn below as the next one.

## The pieces

| Piece | What it holds | Items of today | Assigned | Head, imports, binding, what is passed on | New promises | **Bound** | Source, est. |
|---|---|---|---|---|---|---|---|
| `substrate/obligation-forms` | The fields of an obligation: modality, source, trigger, basis of the due date, performance, exceptions, reported statuses, matter. The words of an occurrence: key, state and why, trigger, match, recorded change, derivation. The four closed lists, four codes. No table, no handle, no op, no slot | 32 | 22.4 | 2.6 | 3.8 | **29** (28,750) | 27 KB |
| `substrate/obligations` | The obligation as held: adopting, revising and withdrawing it; every read; occurrences derived, matched and recorded; what is overdue; the feed; powers and their uses; the assistant's proposals; all slots, and what it gives the slots of others | 118 | 70.6 | 6.5 | 0 | **77** (77,149) | 313 KB |

KB are thousands of bytes. `substrate/obligations` then has 13 KB to the 90 at which it would be cut again. It stays over 75, so two checkers read it, as today.

**What decides where a new item goes:** what is part of an obligation's fields, or of the one form in which every read tells an occurrence, goes to the forms. What an act is asked, and what one read alone answers, stays with it.

**What was still asked of obligations when this was drawn: nothing.** The two reads of wave 11 (`overdueNow`, `obligationsChangedAfter`) and the mend of what is due before its trigger are in, and brought it from 92.7 to 98.5. [`w14-action-contracts.md`](../port/owed/w14-action-contracts.md) says of `startedBy` that it serves. The contracts on paper in [`contracts/`](contracts/) take no item that it doesn't have, and [`OWED.md`](../port/OWED.md) has only what others owe.

## Which cut disturbs fewest

| Cut | `obligations` then | Who changes | Verdict |
|---|---|---|---|
| None | 98.5 | nobody | 1.5 KB are left. Its last two additions took 4.3 and 1.6 |
| The fields alone, beneath | 88.1 | nobody | At the line almost at once |
| **The fields and the words of an occurrence, beneath** | **77.1** | **nobody** | **Drawn here** |
| All types, beneath | 54.9, and 53 beneath | nobody | The most room without touching a user. But the answer of each op then stands apart from it, so nearly every change of an act changes two contracts. It can still be done later, item by item |
| The assistant's proposals, above | about 95 | `app/plane`; 12 test worlds in time | 7.0 KB leave, and some 3.5 come: judging a proposal, its citations, and adopting inside another package's transaction |
| The uses of powers, above | about 97 | `substrate/datasets`, `substrate/patterns` and the worlds that start them | 3.5 KB leave. The count of uses is part of every obligation as read, so it would need a slot |
| What is recorded and what is overdue, above | about 93 | `app/plane`, 3 test worlds | Each rests on how an occurrence is derived, so some six parts of that would be offered upward. No clean line |
| **Occurrences, above** | **about 65, and about 46 above** (estimated) | **about ten packages and 12 test worlds** | The line of the subject, and the only one that divides the code (below) |

A new function that isn't written out counts here at the 870 bytes the README found.

## What crosses

| From, to | Names |
|---|---|
| the forms, to `obligations` | the 32 items, each passed on by name; and the nine new ones, which `obligations` alone uses |
| upward | none. Comments of the forms name functions of `obligations`, and the head says so once |

**The new promises,** 3.8 KB. All stand inside `obligations` today, and none reads anything but what it is given:

1. `readFields`: what came from outside, as an obligation's fields, or how it isn't written as one.
2. `amountNamed`: the first key in it that names an amount.
3. `namedIn`: the passages, the norms beside the source and the entities that the fields name. Who may see an obligation, what it rests on when a document is limited, and how a search finds it, all go by it. The source, the money facts and the matter they read off the fields themselves, as today.
4. `statedDayStands`: whether a day may be said to be the law's, a report's or a contract's.
5. `occurrenceKeyOf` and `isOccurrenceKey`.
6. `dueAsked`: what an occurrence's due date is counted from.
7. `TEXT_MAX`: the longest text a member may write in an obligation, one number for both.

**What the forms must never say:** that what an obligation names is held, seen or in force, that it may be adopted, or where an occurrence stands. `readFields` answers a form and not an obligation, and its comment says so. There is one obligation object and no second home for it (`bkq93g`), so the forms keep nothing.

**One direction.** The forms rest on `found/civil-time`, `found/passages`, four kernel packages and six of the substrate (`time`, `calendar`, `entities`, `money`, `norms`, `contracts`), all of which `obligations` rests on already. With the forms put in by script, 177 packages on today's `main`: no circle in what they run on, none with the tests' uses added, and the new name used nowhere else.

## Facts with one holder

| Fact | Holder |
|---|---|
| how an obligation is written; what it names; the lists of its words | the forms |
| an occurrence's key; what its due date is counted from | the forms |
| is this obligation held, seen, withdrawn, in force; may this obligor owe it | `obligations`, worked out at each question |
| where an occurrence stands, and what was recorded of it | `obligations` |
| when it is due | `substrate/calendar`, asked by `obligations` |
| may this passage be cited; is its document in use | `kernel/passages` and `kernel/record`, asked by `obligations` |
| what rests on a document about to be limited | `obligations`, by the fields and what `namedIn` lists of them |

**No act touches two pieces,** since the forms do nothing. Each write stays one transaction in `obligations`.

## Who uses it, and what each changes

| User | Uses | Changes |
|---|---|---|
| `substrate/analysis` | `obligationOf`, `occurrenceAt`, the slot for measured evidence and its types | nothing |
| `substrate/datasets`, `substrate/patterns` | `heldUses` | nothing |
| `slice/inquiry`, `question-reading` | `obligationOf`, `occurrenceAt` | nothing |
| `slice/following` | `obligationOf`, `InForceRead` | nothing |
| on paper: `slice/understanding`, `reevaluation`, `plans`, `action-keeping`, `action-dates`, `question-keeping`, `watches`, `case-evidence`, `case-checks` | `overdueNow`; the feed; `stateKnownOn`, `everyDutyMet`; the slot for triggers; `startedBy`; the handle | nothing |
| `ui/subjects` | six ops and six types | nothing |
| `app/plane`, and the 12 worlds that start obligations by hand | the start, the slots, the kinds of work | nothing: the forms aren't started |
| `edge/words` | the codes | the words of the lists stand under the forms, and `obligations` passes them on, as with `kernel/record-declared` |

The tests of a package run again when the text of an item it uses, or of one that this names, stands elsewhere. By that rule the landing runs those of about a dozen packages once more: `analysis`, `datasets`, `patterns`, `following`, `inquiry`, `registers`, `import`, `steps`, `case-drafts`, `contradiction`, `edge/words` and `ui/subjects`.

## When it is built

- **One job, three packages:** the forms, `obligations` and `edge/words`. The two contracts first, read by somebody else against the whole of today's; then the code, which is moved and not written anew: the reading of the fields out of `src/fields.ts`, what they are read by out of `shapes.ts` and `told.ts`, the lists out of `declare.ts`, the key and `askOf` out of `occurrences.ts`. The cases stay where they are, since they go in through the ops.
- **At the head of the first job that must add something to `obligations`,** in the same pull request or right before it, so that the tests of its users run once and not twice. Until then nothing is added there.
- **If nothing asks before the last piece of wave 14 has landed, it is a job for a free place after that, or none at all.** No table moves, so it costs no more after the first installation than before.
- **It holds up nothing and waits for nothing.** No script in the graph of 25 December 2026 opens `obligations`, and each user goes on using what it uses, whether it is on `main` or on paper.
- Item 529 asks that packages *over* 100 KB be split before the first installation. This one is under.

**Where it would be cut again:** occurrences, above. That one is dearer the later it comes, so it is told here what it would take.

## The next cut: `substrate/occurrences`

Drawn roughly, and not measured on contracts.

- **What goes up:** 47 items of today, 35.0 KB: the three slots of evidence, triggers and live deadlines, and all of the section on occurrences but the feed of what was revised or withdrawn. With the forms beneath already, about 25 KB of that are left to move, and `obligations` ends near 55.
- **Tables:** `match`, `transition`, `run` and `events_unread` change owner, and part of `changed`. So it is free only while nothing is installed.
- **What `obligations` would offer,** about 3.5 KB: which obligations there are, all, in a matter or set running by a source; when one was last acted on, by which the consumer knows that it is due; whether a matter can be read; and whether a value names a hypothesis. How an obligation stands, `obligationOf` answers already.
- **What crosses cleanly:** no fact is worked out twice. What rests on a limited document parts in two readers, one each, the upper asking `dutiesOutside`; the kind of tie `met_by` goes up; the feed parts in two.
- **Who changes:** `substrate/analysis`, `slice/inquiry` and the slices on paper that read an occurrence take a second handle in their start; `ui/subjects`, `app/plane` and `edge/words`; and every world that starts `analysis`, `inquiry` or what stands above them: those of `analysis`, `datasets`, `patterns`, `following`, `registers`, `inquiry`, `import`, `steps`, `case-drafts` and `contradiction`, with `tools/world` and `tools/world-docket`.
- **Jobs:** about six: the contracts, the start with one starter for tests, three for users and worlds, the landing. Waves 8 to 10 open most of those worlds, and their jobs would wait for it or meet it in the same files.

## For whoever writes the contracts

- `bindingReader` still says that it fills a slot of `substrate/organisations`. Since `people` was parted from it, `registerBindingReader` is `substrate/people`'s, and `app/plane` fills it there. The package's CLAUDE.md says the same.
- *Canon:* a new entry for `substrate/obligation-forms` under the substrate packages, implementing `75wxfn`, `0kgfp0`, `h6gqt9`, `cenxbq`, `j6qqy8`, `cd5rbn`, `gbzqr2` and `tkkqcg` with `k7jj2s`. The body of `k7jj2s` calls a contract's clause "a fifth source kind", where `cenxbq` lists six kinds; `cenxbq` is right by the contract. No rule changes.
- *Tests worth writing first:* that a field added to `ObligationFields` which names a passage, a norm or an entity without `namedIn` naming it fails; and that a form read by `readFields` is one that `declareObligation` reads alike. The rest is tested through the ops today.

*For Bob:* he has seen it, and agreed (item 770 (b)): it is built only when something has to be added. No member sees a difference.

## The full assignment

Every one of the 150 exported items, by the section it stands in today, each in exactly one piece (by script: none missing, none doubled). Bytes.

| Section of today | Bytes | `obligations` | `obligation-forms` |
|---|---|---|---|
| ids | 1,009 | 362 | 647 |
| binding | 5,749 | 5,749 |  |
| the slots obligations declares | 7,391 | 6,110 | 1,281 |
| what obligations offers the slots of lower packages | 2,799 | 2,799 |  |
| what an obligation holds | 14,948 | 2,938 | 12,010 |
| codes | 6,042 | 5,429 | 613 |
| acts on obligations | 6,071 | 6,071 |  |
| reads of obligations | 3,283 | 3,283 |  |
| occurrences | 29,669 | 21,828 | 7,841 |
| setting money against an obligation | 1,313 | 1,313 |  |
| powers | 5,257 | 5,257 |  |
| what the assistant proposes | 9,475 | 9,475 |  |
| **all** | 93,006 | 70,614 | 22,392 |

### `substrate/obligation-forms`

- *ids:* `ObligationId`, `OccurrenceKey`
- *the slots obligations declares:* `OccurrenceTrigger`, `MeasuredEvidence`
- *what an obligation holds:* `Modality`, `MODALITIES`, `SourceKind`, `SOURCE_KINDS`, `ObligationSource`, `TriggerKind`, `Trigger`, `DueBasis`, `Performance`, `ObligationException`, `ReportedStatus`, `Matter`, `ObligationFields`, `InForceRead`
- *codes:* `ArgumentsMalformed`, `TextMalformed`, `VocabularyUnknown`, `DateMalformed`
- *occurrences:* `OccurrenceState`, `OCCURRENCE_STATES`, `UndeterminedReason`, `DueRead`, `Match`, `TransitionCause`, `TRANSITION_CAUSES`, `Transition`, `Derivation`, `Occurrence`
- *New:* `TEXT_MAX`, `readFields`, `amountNamed`, `Named`, `namedIn`, `statedDayStands`, `occurrenceKeyOf`, `isOccurrenceKey`, `dueAsked`

### `substrate/obligations`

- *ids:* `OBLIGATION_ID`
- *binding (whole):* `OBLIGATIONS_PACKAGE`, `OBLIGATIONS_READINGS`, `Obligations`, `ObligationsStart`, `RegistrationRefused`, `startObligations`
- *the slots obligations declares:* `SlotClosed`, `SourceNameTaken`, `EvidenceAsk`, `OccurrenceEvidence`, `registerOccurrenceEvidence`, `TriggerAsk`, `TriggerItem`, `TriggerSource`, `registerTriggerSource`, `ProceedingReader`, `registerProceedingReader`, `HypothesisTest`, `registerHypothesisTest`
- *what obligations offers the slots of lower packages (whole):* `bindingReader`, `commitmentsReader`, `liveDeadlines`
- *what an obligation holds:* `PassageUndetermined`, `ObligationVersion`, `Adoption`, `Withdrawal`, `Obligation`
- *codes:* `EntityUnknown`, `ObligorRefused`, `EnforcerMissing`, `NormUnknown`, `PortionUnknown`, `ClauseUnknown`, `CommitmentRefused`, `PassageUnknown`, `DocumentNotInUse`, `PassagesUnreadable`, `EventUnknown`, `FactUnknown`, `AmountHeld`, `RecurrenceMalformed`, `RuleUnknown`, `StatedDayRefused`, `StatusUnknown`, `MatterUnknown`, `ProceedingsUnreadable`, `HypothesisCited`, `FocusRefused`, `HypothesesUnreadable`, `NotAMember`, `ObligationUnknown`, `ObligationWithdrawn`
- *acts on obligations (whole):* `declareObligation`, `reviseObligation`, `withdrawObligation`, `RuleProposal`, `proposeFromRule`
- *reads of obligations (whole):* `readObligation`, `Place`, `obligationsOf`, `obligationOf`, `ObligationName`, `namesOfObligations`, `obligationKinds`
- *occurrences:* `SourceUnread`, `Occurrences`, `occurrencesOf`, `OccurrenceUnknown`, `OccurrenceUnread`, `OccurrenceGround`, `OccurrenceRead`, `occurrenceAt`, `StartedOccurrences`, `startedBy`, `ExceptionUnknown`, `NotAPayObligation`, `matchOccurrence`, `transitionsOf`, `stateKnownOn`, `OverduePosition`, `overdueNoticed`, `OverdueOccurrence`, `OverdueNow`, `overdueNow`, `ObligationPosition`, `ObligationChanged`, `obligationsChangedAfter`, `Arising`, `MattersOver`, `arisingIn`, `SightNotWhole`, `everyDutyMet`
- *setting money against an obligation (whole):* `SetAgainst`, `NotSetAgainst`, `setAgainst`
- *powers (whole):* `PowerRead`, `NotAnOffice`, `powersOf`, `PowerUse`, `NotAPower`, `NotAUse`, `ActStanding`, `usesOfPower`, `linkUse`, `HeldUse`, `heldUses`
- *what the assistant proposes (whole):* `ProposedSource`, `ObligationsProposal`, `OpenObligationsProposal`, `proposeToObligations`, `openObligationsProposals`, `ProposalUnknown`, `acceptObligationsProposal`, `setAsideObligationsProposal`, `OBLIGATIONS_WORK_KINDS`, `dutiesResting`, `dutiesOutside`
