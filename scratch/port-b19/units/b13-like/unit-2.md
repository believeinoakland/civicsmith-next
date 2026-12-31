# Unit 2: which acts a provision covers, `substrate/obligation-forms` and `substrate/obligations` (see common.md)
**Can begin now.** Built already: whether the source was in force on the day that sets an occurrence off (1089, `isOwed`, `notOwed`); its end before the due date (1141, `sourceEnded`); who is told, by the readings of projects (1196, src/whom.ts). Of the amount limits nothing.

**Contract:** `git apply docs/engineering/slices/contracts/like-cases-unit-2.diff`. Forms 35,627 to 48,369 bytes, obligations 96,520 to 94,994: `SourceUnread`, `NotOwed`, `EventOutside` and `Occurrences` move to the forms and are passed on, so no user changes. With the diff applied the compiler names only what is unwritten: `src/condition.ts`, `moneyFactsIn`, `CONDITION_UNDETERMINED`, `found/calc` in package.json and tsconfig, and `outside` in src/occurrence-reads.ts. **It does not name `powers` of `heldUses`, nor `outside` in `occurrenceAt`'s detail, since both are optional: forget neither.** Rulings: contracts/like-cases-units-1-2.md, unit 2 (4, 5, 6 and 10 are new or changed).

**Files, obligation-forms:** src/condition.ts (`conditionStands`, the table, by `relate` of found/calc), about 90 lines; src/fields.ts (`onlyWhere` in `readFields`; `moneyFactsIn`), about 60; src/lists.ts; package.json, tsconfig.json, lockfile.
**Files, obligations:**
- src/fields.ts:180 and :393, src/held.ts:166 and :193, src/behind.ts:104 ask `moneyFactsIn`; src/money.ts, src/matching.ts and src/acts.ts stay with the performance; src/model-uses.ts gets the shape
- `condition_refused` where fields are judged (declare, revise, accept), and not again of a condition left as it stands
- a new src/condition-read.ts: of an event (its `aliases` too), by `factsConcerning` and `statesOf` of substrate/money, the amounts of the kind, phase and stage as this call sees them, and the limits. About 120 lines
- src/occurrences.ts: `deriveOccurrence` and `deriveAll`, in this order: outside; source not in force that day; canceled; source ended before due (but undetermined where its match would have been in time); amount can't be told; the rest. `isNotOwed`, src/how-far.ts and src/overdue-now.ts go by the same function
- src/occurrence-at.ts, src/occurrence-reads.ts, src/matching.ts (a match to an event outside is refused as `occurrence_unknown`)
- src/transitions.ts `recordPart`, src/rests.ts (`Rests` keeps how the event lay and by which facts; `takenBack` gets a third way), src/whom.ts (the limits of the amounts' documents join the readings), src/force.ts (the like of `forceSeen` for the facts). `stands` is worked out **for each reading**
- src/powers.ts `heldUsesRead`: `powers`

**edge/words**, own lines: four reasons, `condition_refused`. **slice/plans** src/phases.ts `readFrom`: leave out those whose reason is in `CONDITION_UNDETERMINED`, and call the list not whole.

**Waits (ui/subjects, Port #32):** a duty's page says the condition, the amounts and those outside; a form to state limits. Until then a condition is reached by the op alone.

**Canon:** `gswtca`, `0ek1dp`, `j6qqy8`, `dbfx2f`, `0f52ww`, `xpbt1b`, `tkkqcg`, `8ghvb1`, `5jqvyt`, `ar2gpe`, `5zj7n7`, `p80hn5`, `8vc2p7`, `6t0dsw`.
**Must not touch:** slice/action*, slice/case-*, slice/filings, slice/norm-answers, ui/subjects, substrate/datasets (unit 3), substrate/money.

**Cases that prove something nothing else does:** the table of `conditionStands`, a line each (pure); `readFields` with a condition; a limit refused; an event outside that has a member's match: in `outside` with it, `occurrenceAt` refuses with it, and it counts again once back within; overdue, then outside: one `discharged` recorded, told once, no live deadline, nothing more at the next pass; back within: recorded anew; an amount limited to one project: its member reads "outside", anybody else `amount_not_held`, and neither is told of the other; undetermined by the amount, and the source ended; `heldUses` by power, where the limit would have cut the whole office; in plans, a phase isn't set off by an occurrence whose amount isn't known. Some 12 cases.

**Size:** some 700 lines of code, 500 of tests. **Risk:** the highest of the four. `recordPart` and the readings changed several times on 28 and 29 December, and a fault there loses a deadline or tells of a hidden document: one reader for that part alone. It may be written in two steps (forms, derivation and reads; then the recording), but lands at once: without the second, a duty with limits would record wrong changes.
**Who above is affected:** edge/words and slice/plans must change; app/plane nothing. slice/case-checks, slice/case-evidence, slice/filings and slice/question-reading take one outside as one no longer given, by `occurrence_unknown`, unchanged. Of substrate/analysis, patterns, datasets, slice/understanding, reevaluation, watches and action-dates nothing is asked (the page's table of 27 December; of these only the callers of `occurrenceAt` were looked at again).
**Notices closed:** nqabaj7kx (`gswtca`); nh6zfbtq2 (`2pb6vf`) for this package. n9s40my49 stays for unit 8.
**For Bob:** nothing. The session's, technical, to state in the description: that an occurrence undetermined by its amount reads `discharged` once its source ended (ruling 4).
