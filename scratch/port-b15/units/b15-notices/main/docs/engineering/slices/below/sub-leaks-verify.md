# Blind check: sub-leaks

Judged against the canon, the contracts and the task, by reading and by new probes in workerd (the packages' own tests were not rerun). Paths are under `packages/substrate/`. "Probed" means the behaviour was seen; "read" means it follows from the code.

## Defects

**V1. A page of recorded changes can skip rows: the new position does not name one row.** `obligations/src/transitions.ts:184-210` (`positionOf`, `placeAfter`).
The position is obligation, occurrence, state and `recorded_at`, and `placeAfter` takes the last row that matches (`.at(-1)`). The table's own key is obligation, occurrence, state and `as_of` (`src/tables.ts:82`), and two rows with different `as_of` can share a `recorded_at` second. Probed: an occurrence goes overdue, pending, overdue, with the three `recorded_at` values set equal by hand. `transitionsOf` answers 4 rows whole but 2 when paged by 1; `overdueNoticed` answers 2 whole but 1 when paged by 1. Rare in use: it needs two firings, and an act between them, recorded in one second. The row-number position could not skip.
Breaks: `transitionsOf`' promise (a page "in the order recorded"); `overdueNoticed`' ("each once"); `6t0dsw`. Using `as_of` in the position names one row.

**V2. `overdueRaised` accepts a position made of an item whose day the caller may not see.** `time/src/scan.ts:141-145` (`fromSeen`), `:161-163`.
`fromSeen` asks only whether the event is seen, not whether the when it was raised from is. Probed: a meeting has a day only a hidden document states, and an undated testimony Bo may see. Bo's feed is empty, yet Ann's position for that item is accepted from Bo, and any id never made is refused. So hidden and absent differ. Bo needs the random id to try it, so the exposure is small.
Breaks: the contract (`time/contract.ts:1899`: a position "made of an item the call may not see, is refused"); `8vc2p7`. The fix must still accept an item whose date was corrected or whose event was put off.

**V3. `instancesFor` can skip an instance between pages.** `time/src/progressions.ts:757-760`. In the code before this change too; these lines were rewritten.
Rows are ordered by entity, then progression, but the position is compared as the text `entity|progression`, and `|` sorts after every digit. Probed: `ENT-2026-1000` and `ENT-2026-10000` are both answered whole; paged by 1, the second page is empty and `ENT-2026-10000` is never answered. It needs more than 9,999 entities in one year, which the id grammar allows ("four digits or more").
Breaks: the contract's page of the instances the entities are followed in.

**V4. An adoption whose adopting meeting was put off still binds when its start was given as a date.** `norms/src/binding.ts:33-52` (`adoptionSeen`, `adoptionStart`), against `norms/src/facts.ts:414`.
Only the start is read through `whenOf`; the adopting act is not. Probed: a vote dated 2025-01-01 is the act and the start is the date 2025-01-01. After the vote is `postponed`, the norm still answers `binds` on 2025-02-01, while recording the same adoption now is refused `adopting_act_refused`. The answer depends on which was recorded first. The new test covers only a start given as the event.
Breaks: `0sqc31` (until the new date is held, what rests on the meeting is undetermined); `ajxk3v`. If a stated start is meant to stand by itself, `AdoptionHeld` and `binds` should say so.

**V5. A match for a withdrawn tie is still answered until the next pass, now with `ties=0`.** `organisations/src/ties.ts:416, 431-438`.
Probed: declare a tie, run the pass, withdraw it, and read. Both matches are answered with `ties=0;entities=1;money_facts=1`: a match said to be made against no tie. The stale match was there before this change; the contradictory denominator is new.
Breaks: `tieMatches`' promise ("matching their standing declared ties"); `pkvndx`.

## Gaps

**V6. No test shows that a connection, relation or recurrence id of the earlier form still reads.** `ties/test/workers/asserting.cases.ts:53-61`, `time/test/workers/sight.cases.ts:340-376`.
The task asks for "the earlier form still read", and both `src/declare.ts` files promise it. The cases use `tie-99`, `tie-404` and `rec-404` only to be refused; only `att-` ids are held, in migration fixtures. Probed: `tie-7` pages and is withdrawn, and `rel-7` and `rec-7` are withdrawn, so the behaviour is right today and unproved.
Source: the task; `ties/src/declare.ts:87-89`, `time/src/declare.ts:53-55`.

**V7. The override's end is not tested with an event put off.** `norms/src/inforce.ts:304`.
The report names it among the reads fixed, but the three new tests cover a version's start, an amendment's effective date, an adoption's start and the search. Read: the code is right.
Source: `0sqc31`; the task's part 2.

**V8. `overdueRaised`' reading past one batch is not tested.** `time/src/scan.ts:168-185`.
The read now loops 200 rows at a time to fill a page past hidden rows. No case raises more than a few, so a fault at the batch edge would pass. Read: the code is right.
Source: `m3nb22`; the contract's page promise.

## Standards

**V9. A migration draws randomness from the engine.** `time/src/tables.ts:360` (`randomblob(8)`).
Ids for rows already raised are drawn in SQL, not through the randomness passed in, and are not entered in the store's id ledger, so nothing holds them as issued. The report states the reason (a migration is given no randomness); it is still a departure, and needs a recorded decision or another way.
Breaks: `kr2j97`; `dcw5xt` (never issued again) rests on chance for these rows.

**V10. Citations inside a test's body.** `obligations/test/workers/transitions.cases.ts:202-203, 257`.
They sit mid-test, and the test above has no citation of its own for them. The package has earlier cases of the same.
Breaks: `c5whws` (the citation sits directly above the test).

**V11. Five edited comments are left unwrapped,** at 132 to 157 characters: `organisations/contract.ts:1160`, `organisations/src/tables.ts:143`, `norms/contract.ts:1160`, `ties/contract.ts:714`, and `time/contract.ts:635` (just over 120).
An earlier commit (2eaa72eb) wrapped long comments in these packages. The formatter does not catch it.
Source: `vg78jc`, in spirit; a nit.

## Looked at and found sound

Positions of money `detectorResults` and organisations `tieMatches`; the check's count by sight; the placement's name in the walk; the three migrations, by reading; `whenOf` in the in-force read and the search; no state between requests, no lost promise; no old ids, TODOs or foreign SQL brought in. The decisions on `ENT`, `REL`, `CTR`, `MSR`, `THEME`, `CHK` and `GUD` follow from `dcw5xt`, checked in code for `MSR` (`readSet`), and for the rest from the contracts. The report's list of what is left in `kernel/provenance` is right for `receiptsAt` and `awaitingDetermination`.
