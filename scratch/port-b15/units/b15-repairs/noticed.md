# Whoever can't see a match is told, too, that the duty came overdue (`nsqbx2hye`)

On paper only. Read in `claude/sm-b15-repairs` (1287 inside), 30 December 2026. Nothing was run for this. `substrate/obligations` alone changes. Canon: 6t0dsw, m3nb22, 8vc2p7, ar2gpe, nee22w, 5zj7n7, y3fgrd, c6qy4p.

## What goes wrong

The consumer derives each occurrence once, with the sight of the whole record (`recordPart` -> `deriveOccurrence` -> `governingMatch(ctx)`). By reading it then asks only two things anew: the source (`force`) and the amounts (`lies`). What met it is the same `dates` for every reading (`by` in `deriveOccurrence`). So:

1. Ann matches E, which Bo can't see. The one row, "met", rests on E, and `restsSeen` keeps it from Bo. Nothing is recorded for him. His page says "Overdue"; his changes, `stateKnownOn` and `overdueNoticed` stay at "pending" for good.
2. Bo takes back F, which he sees, while E stands over it. His page says "Overdue"; his changes end at "met". From that difference he can infer E.
3. E is seen by both, but its day comes from an attestation that Bo can't see (`Rests.dated`). As 1.
4. The source ends before the due day, and E, met in time, alone keeps the duty open (`isOpenByMet`). Bo's page says discharged; he is told nothing, and his live deadline stays.

`liveDeadlines` is right in 1 by luck: it falls back to his "pending".

## The rule

**What was matched is asked by reading, as the source and the amounts are, and each change is told to the readings that come to it (`Rests.told`).** A reader is told what the duty comes to by what they see, on the pass that finds it so, and nothing else. No row is then kept from anybody because of a match that they don't see: they have their own.

- The projects that a match's event is limited to (each attestation of it), or the documents of a payment's facts and the attestations of the events that date those, join the projects that readings are made of (`readingsBy`). Every match of the occurrence counts, one corrected or taken back too, since each reading has its own that governs.
- **The widest reading is always derived with the whole record's sight.** Where nothing is limited it is the only one, and all is as today. A match hidden for a reason that no limit tells is then kept back as today, and never makes a false "overdue" for whoever sees it.
- A row told to some still names the match it rests on, and `restsSeen` still asks whether the call sees it.

## Readers against states

A is the project that E is limited to. Ann is in it, Bo isn't. F is open to all. "-" is nothing new. The due day is D.

| What happens | Ann's page | Told to Ann | Bo's page | Told to Bo |
|---|---|---|---|---|
| first pass, before D | pending | pending | pending | the same row |
| E matched before D | met | met, matched | pending | - |
| D passes | met | - | overdue | **overdue, due_passed: Noticed once** |
| E matched after D, both told overdue | met or met late | that, matched | overdue | - |
| E taken back before D | pending | pending, to A alone | pending | - |
| then D passes | overdue | overdue, due_passed | overdue | the same row |
| E taken back after D | overdue | overdue, source_changed, to A alone; Noticed | overdue | - |
| F matched, then E over it | met | met by F; for E nothing, the state is the same | met | met by F |
| then Ann takes back E | overdue (F was corrected by E) | overdue, to A alone | met | - |
| or Bo takes back F, E standing, after D | met | - | overdue | **overdue, source_changed; Noticed** |
| the same before D | met | - | pending | pending |
| E, seen by both, dated in time by an attestation limited to A, and late by an open one | met | met, to A | met late | met late |
| the source ends before D, E met it in time | met | - | discharged | discharged; his live deadline ends |
| the amount can't be told | undetermined | as today, resting on no match | undetermined | the same row |
| an exception is matched | discharged | discharged | discharged | the same row: a member's exception is seen by all |
| E is opened to all after D | met | - | met | met, matched; his deadline ends |
| E, once open, is limited to A after D | met | - | overdue | overdue; the "met" he was told goes from him, as today, since he can't see E |
| Bo joins A | met | - | met | what A was told; his own "overdue" goes from him (the contract's rule for the source) |
| the duty is withdrawn | as it stood | - | as it stood | -; and it leaves Noticed |

**Neither learns of the other.** Ann's rows are told to the readings with A and Bo's to those without; `Told` is answered by no read. Bo's rows, their causes and days are those of a record without E. Three things keep that true:

- **The cause goes by the reading.** Rows are grouped by state, match, what dated it and cause. Otherwise one "overdue" for {A} (taken back) and for {B} (day passed) would tell one of them the other's cause.
- **Two rows of one state in one pass.** The table's key is obligation, occurrence, state and `as_of`, so the second waits for the next pass, up to an hour. The one whose cause is `due_passed` goes first, and where one has to wait the pass is marked due again (`markDue`), so it is seconds. The other comes of an act that its readers made or see, but for two hidden matches "met" in the same pass: there one reader's row is some seconds later. No answer says why.
- **The last change of a reading** is the last one told to it whose match, and what dated that, it sees; not merely the last told to it (`isTheirs`). Otherwise "met", hidden from Bo, would count as his last.

That an act on any duty starts a pass at once is so today: Bo's "overdue" may be recorded at Ann's act instead of within the hour, as at anybody's act on another duty.

## Older rows

No column, no migration, no new field. `told` stands in `Rests` already.

- "met", resting on E, no `told`: read as now, by whoever sees E. For Bo the row before it is his last, so the first pass after the release records "overdue" for him, dated by that pass: late, once, true as of then. It isn't dated back (ar2gpe).
- A row marked `isTakenBack`: read as now; for Bo it doesn't count. The mark is written no more, but the type keeps it, since rows and copies hold it.
- What followed such a mark and rests on none is told to all, as now.
- A copy put back that an older release made reads the same way.

## What rests on it

- **Live deadlines:** no change of code. The latest row told to the call and seen counts, and now there is always one that is their own. 4 above is mended by that.
- **`transitionsOf`, `transitionsFor`, an occurrence's `transitions`, `stateKnownOn`, `changeSeen`:** no change of code; by `transitionSight`.
- **`changeLimits`:** a change told to Bo's reading and not to Ann's larger one is "seen by nobody" (`limitsTold` -> null), as the contract says. `slice/plans` alone asks it: a plan's notice about such a change goes to fewer, never to one more.
- **The feed (`obligationsChangedAfter`) and `slice/reevaluation`:** told once an occurrence and pass, as now, whoever's change it is; so once more for Bo's "overdue". It names the duty alone, applies no sight, and is internal: one more look at the questions that rest on it.
- **`overdueNoticed`** has no reader on `main` yet; `slice/understanding` shows `overdueNow`, which derives at the read and is right. A position naming an "overdue" that a call no longer goes by, since it joined A, is refused (`position_malformed`), as today for the source. Whoever builds the reader starts again from `null` on that refusal; to be said at the item.
- **What went is told** (`changeRead` in `src/removed.ts`): an "overdue" told to A alone after a taking back names no match any more. Its days are those of the rows that Bo has, so he is told of no document that his own rows don't name.

## The least change

| File | What | Lines |
|---|---|---|
| `src/occurrences.ts` | What met it, and the state by its dates, go into one function of a sight within `deriveOccurrence`; `by(force, lies)` takes that sight, and `Standing` gives back `match`, `dated` and `evidence`. Evidence is read with the whole sight, as now. `takenBack` leaves the answer | +45 -25 |
| `src/transitions.ts` | `limitsOfMatches`: the limits of all that the occurrence's matches name and are dated by. Added after the source's and the amounts' in `readingsBy`, so no reading of today loses its place among the first four | +25 |
| `src/transitions.ts` | `last` by reading as above; `isMade`, `on` and `isOver` go; groups by state, match, dated, evidence and cause; due_passed first; `markDue` where a row waits. What is owed no more (`back`) rests on no match | +35 -35 |
| `src/transitions.ts`, `causeOf` | After a change that took the duty back, a return is `source_changed`, though a match is there again | +1 |
| `src/rests.ts` | The question about the match and its dates out of `restsSeen` into one function, for both | +8 -4 |
| `test/workers/transitions.cases.ts` | One case, that walks the table; and "answered only to a call that may see what it rests on" expects Bo's overdue `pay` | +90 -5 |
| `CLAUDE.md`, `like-cases-duties.md` | The paragraphs on a match taken back, and on `nsqbx2hye` | +8 -8 |

About 210 lines added and 80 taken out, some 150 of them outside the tests: the figure in work.md holds. `isOver` stays in `src/matches.ts`, since `src/stands-on.ts` asks it.

**The contract:** 98,119 of 100,000 bytes. Of `transitionsOf`, "Whether its source was in force then, and how its event lay to its trigger's condition, is answered for each caller" becomes "Whether its source was in force then, how its event lay to its trigger's condition, and what met it, is answered for each caller" (+15). At `overdueNoticed`: "Whoever can't see what a member matched is told by what they see; a position naming a change that isn't told to the call any more is refused, and it begins again." (+160). About 98,300. No type changes. Must act: none.

**Cost:** one read of an occurrence's matches in each pass, which is made already. More readings only where a match is limited: at most 17, each asking for its match alone.

## Settled, with the reason

1. **By reading, not "to everybody who can't see E".** A row told to whoever doesn't see E would go from Bo the day E is opened to him, though he was told (ar2gpe), and it can't tell two hidden matches of two projects apart. `ForceRests.to` was that, and was given up for `told`.
2. **The taking back needs no mark of its own.** `isTakenBack`, `isOver` and `isMade` stood in for what `told` says. Two ways to say one thing are two ways to be wrong.
3. **More than four projects.** The contract's rule holds: whoever is in some and not in all goes by the first four. Such a member may be told "overdue" though they see the match, which is no row of anybody's that they may not see. Bo, who is in none, is always told right. The matches' projects come last so that nobody's reading of the source changes for a hidden match.

## The like, not in this change

Found while reading, of the same item and cause. The canon joined them to `nsqbx2hye` itself (30 December), so the change above does not close that notice whole: either they are built with it, or it is closed for the match and these two are raised anew.

- **The day that sets a duty off.** Where Bo sees the event, but not the attestation that governs its day in the whole record, `triggerSeen` keeps every row from him, though his page derives the duty by the day he sees. It would be mended by deriving the whole occurrence by reading, the trigger as that reading has it: some 60 lines more, on top of this.
- **Measured evidence.** Where a calculation that Bo can't see meets the duty, "met" is kept from him and nothing else is recorded. The slot (`OccurrenceEvidence`) doesn't tell whom a calculation is limited to, so no reading can be made of it. It needs that of `substrate/analysis` first: two contracts.

## For the blind reader

- Can `limitsOfMatches` miss a project by which `eventOf` or `factOf` answers a member otherwise? It is the one place where a miss shows: then nobody is told wrongly, but Bo is told nothing.
- An event merged into another, or split, after it was matched: are the attestations asked those under the id it stands under now?
- In a shared plan, an act that rests on Bo's "overdue" is one that Ann can't see the change of. Is what `slice/plans` then shows her right?
- "met" for A by E and "met" for B by another letter, both in one pass: is a row some seconds later a hint that counts?
