# b26-cure: what stands and what is left
Committed by package and pushed (claude/sm-b26-cure). Merged in: claude/br-1392-a 75e5c96f73, claude/br-1392-b 781e0debc8. origin/main not taken in anew.

## Ran (each new or changed file by `pnpm once`)
- Passed: slice/norm-answers was-told, ui/matter event-withdrawn, slice/determinations event-withdrawn, slice/breach-effects event-withdrawn.
- One needless run: slice/breach-effects event-withdrawn failed once on my own made-up data (a page captured from the web can't be limited to a project). The code was not at fault; mended, it passed.
- Types: the five changed packages pass, tests among them. Of what stands on them, **app/plane fails, 4 errors, and with it what compiles its source**: src/compose.ts 2372 and prepared.ts 65 lack `now` of `HeldCases`, compose.ts 2378 lacks `offices` of `NormAnswersStart`, 2401 gives a context where an id is asked. None is in a file or a type that this unit changed; by the names they come of the two merges. Not mended.
- biome ci: no error. package-keys: slice/filings written anew after the merges.

## To run
Whole suites, once, after the reader: slice/norm-answers, slice/determinations, slice/breach-effects, slice/filings, ui/matter, edge/words.

## Not done
- **app/plane's types** (above), before anything lands.
- No case for: a record made after the withdrawal (`tellsRecord`, `replacedFor` of slice/breach-effects; it takes a reader let in by a published case alone), saying that a part was put right while the event is withdrawn, an event joined into another since withdrawn (slice/norm-answers `eventNow`, n9hjqb81m). By reading alone.
- Old cases of slice/success-records, slice/plans and the case packages that read a cure were searched only for withdrawn events (success-records and case-checks have one each, neither of a cure or a harm), not read whole. That `cameOf` of slice/case-words is untouched is by reading: it goes by the edition's own text.
- `canon merged --dry-run` names many packages with "who must act is not stated", from the merges and from the branch beneath: not gone through, only this unit's page (owed/b26-cure.md) was brought up to date.
- nk597bfwe; sevvc7 (raised here). ndepy6ha9 still carries a second report that isn't mended: not to be closed.
- The size: some 165 lines net without cases, over the mark of 130 (told to the coordinator while it was built).

## Contracts, in bytes
slice/norm-answers 91,954; slice/determinations 99,963 of 100,000; slice/breach-effects 37,109.

## Lines in files that Port has open
- slice/norm-answers contract.ts: `wasTold`, and its import.
- slice/determinations contract.ts: `event_withdrawn` of `CureShown`, `withdrawn` of `ActShown`, `toldBefore` of `determinationSight` (type `Telling`). To make room, shorter with no promise meant to be lost: the head (the gate's table, a finding pinned, which act it is, asked once, what a search finds, a line), and the comments of `FigureRead`, `CureShown`, `ActShown`, `NormShown`, `Stirred`, `DeterminationHeld`, the expunging, what the consumer does, its To-dos, the feed's entries, `determinationLine`, `determinationStands`, `restsOnHeld`, `determinationsMark`, `figureOnDetermination`.
- None in slice/norm-answers src/handed.ts, src/laid.ts, nor in the other files it named.
- Elsewhere of Port's: slice/norm-answers src/before.ts (new), noted.ts, reading.ts, spelling.ts, tables.ts; slice/determinations src/beneath.ts, reading.ts, spelling.ts; slice/breach-effects contract.ts, src/above.ts, cures.ts, eyes.ts, harm.ts, recording.ts; ui/matter src/harm.ts, rule-seen.ts, standing.ts. slice/escalation: none.

# After the third reader (head b8ae5892cc)
To run, once, at the joint: slice/plans too (src/ changed). Lines added in Port's files: ui/matter src/cures.ts (`earlierRighted` and an import); slice/determinations contract.ts (two phrases: the register's row of the table of what may be told, and `Stirred`); slice/norm-answers src/before.ts, src/reading.ts (`eachHad`). Notices raised: nwz2hvms2 (slice/success-records), nm6bf6dz9 (slice/action-keeping).
Done since this page was written: app/plane's types, the dry run.
