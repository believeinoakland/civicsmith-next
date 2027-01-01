# Reader C, who may learn of a hidden paper (1 January 2027). Head 039fc5f83, pushed
**The two doubts on 268bd78009 are settled and the second was a leak, mended. In this branch's own code nothing else that I read tells of a hidden paper, but for one way named under "Stands, for the coordinator". Two leaks lie in Port's packages (notices raised).**

## Port's two doubts on 268bd78009
1. **Do all rows name one id? Yes.** `mergeEventsRun` moves every attestation of the absorbed event, withdrawn ones too (`UPDATE attestation SET event = keep WHERE event = absorb`), and `eventWithdrawn` reads the rows of the standing event alone. No order decides; since my mend one id is worked out for all rows.
2. **May a joined id tell of a joining by a hidden paper? Yes, it did.** Ann withdraws X; Cy, who reads X by a hidden paper, joins it to Y, which Ann can't see. `EventWithdrawal.event`, `eventPutRight.withdrawn.was` (id and aliases) and a determination's act then named Y to Ann; and nobody can join an event that they don't see, so it proved the paper. **Mended, 039fc5f83:** `idThen` (time src/put-right.ts) gives the id that the event had as the last of what the call sees was withdrawn; `eventTold` (determinations src/spelling.ts) is used wherever a determination or a comparison shows its act.

## Lines changed in Port's packages (slice/determinations alone; success-records and case-checks: none)
- src/spelling.ts: `eventTold` and the import of `CallContext`. src/reading.ts `actShown`, src/listing.ts `listed`, src/comparisons.ts `comparisonRead`: `eventNow(...)` became `eventTold(...)`, with their imports. test/workers/event-withdrawn-joined.cases.ts: one case more.
- success-records `eventIdOf` only filters a list and shows no id: right as it is.

## Paths of item 1, by reading
| Path | Outcome |
|---|---|
| joined, then withdrawn | one id, with a hidden paper and without |
| withdrawn, then joined; the other event hidden | leaked, mended |
| withdrawn, then joined; the other event seen | see below |
| parted after the withdrawal | tells nothing: whoever could see the two may part them, withdrawn or not (`joiningOf`) |
| split | the withdrawn rows stay with the old event, whose id doesn't change |
| brought back | the event reads again under its standing id |
| the withdrawn paper purged or expunged | the act is shown to nobody, either way |
| a determination's stamp (`seenOf`) | moves with every withdrawal, since the flag's names are in it |

67028c50d3: the sentence is true in all its cases.

## Stands, for the coordinator
**Withdrawn X joined to Y that Ann does see.** X's id opens Y for her (and her determination's act is Y), so she can tell that somebody still saw X. An old case of this branch wants it so ("another joined into it while a part was withdrawn"). It can't be closed without keeping a joining from people who read the other event; I left it and say it in pr.md, ruling 21.

## Item 2
- **Joint and withdrawal where they meet:** the joint's rewritten functions of time (`documentsNamed`, `isOpen`, `movesOn`, `askedOf`, `withdrawEventRelationRun`, `relateEventsNow`), question-reading `isUntoldMove`, project-stances `setOffBy`/`turnsOn`, reevaluation `eventTold`, case-checks `questionMoveTold` agree with it. Every statement that reaches `attestationSeen` reads `withdrawn_at`; the others don't ask the gate.
- **action-dates, plans, escalation:** a date counted from a withdrawn event says that its event can't be resolved, the same either way; a passing that only a hidden paper dates is told to nobody who can't see that. **Export:** `eventsListed` leaves it out. **ui/action, ai, case, find, matter:** "an event" with no name, the same as for a hidden one.
- **filings:** leaks. `occurrenceTexts` says "withheld" only where a hidden paper holds the event. Notice raised. `keptEvent` calls the day withheld though nothing is: untrue, alike either way (same notice).
- **breach-effects:** truly tells, by `isDatedAfter` and `isBefore` over the whole record's day more than by `shownIn`. Notice raised on `cureOf`.
- **A law's page silent on a withdrawn vote:** notice raised on `substrate/norms` `takenBack`; the line stays in pr.md.

## An occurrence that goes since its event was withdrawn, beside one whose event was canceled (by reading)
| What rests on it | Canceled | Withdrawn |
|---|---|---|
| the duty | the occurrence stays, owed no more; a change is recorded and told | the occurrence is none (`occurrence_unknown`); `recordPass` derives only what the trigger still gives, so NO change is recorded, and the last one stays as it was |
| a finding | `occurrence_moved`, and the day's move | marked: the leg is `gone`, and `event_withdrawn` comes by the event, which the question keeps as what started the duty |
| a determination on that finding | marked | marked, by the same two causes (`finding_reopened`) |
| a prepared case | judged again | judged again, by the question's feed and `derivedMark`; its leg is to be cited anew (`cited_again`) |
| a letter | not marked by the finding: `basisMoved` goes by the question's state and conclusion alone | the same; the sentence has nothing behind it when it is checked again |

So nothing that rests on it is silent, but the duty's own list of changes is. `gone` has no date here and so counts as one move for ever: closed once, it isn't raised again after a return and a second withdrawal; `event_withdrawn` is.

## Who must act
`canon merged --dry-run` on 039fc5f83: "The merge would raise no contract notice"; the six packages are no longer named, since the joint brought the pages of its parts. Our branch changes no contract of found/images, found/redaction, intake/withholding, slice/case-evidence or slice/renditions: those belong to the landing 1390. slice/question-reading has two comment lines of ours, which the owed page names. Nothing added there.

## Tests, each file alone, once, on the code of 039fc5f83; no needless run
- substrate/time withdrawn-joined (new): passed. slice/determinations event-withdrawn-joined (one case more): passed.
- Types of time, determinations, success-records and what they rest on: pass. biome ci and package-keys: pass. time's contract: 99,982 bytes of 100,000.

## Not reached
1. Not run: ui/subjects event-withdrawn and matched-to; slice/reevaluation event-hidden; event-withdrawn of determinations, success-records, reevaluation, project-journal, case-checks; substrate/time withdrawn and withdrawn-around (code under them changed by 039fc5f83); every whole suite of left.md.
2. Item 3, the search of the OLD cases for what this branch makes untrue: not done. `EventWithdrawal` gained `event`: a made-up answer that holds one (ui/subjects) was not looked for by eye, but the packages' types passed on edec5c830.
3. Types of the packages above time and determinations since 039fc5f83: not run. No type changed, only values and comments.
4. The occurrence table and the two notices rest on reading, not on a test. No case holds a law or a duty beside an event that was joined after its withdrawal.
