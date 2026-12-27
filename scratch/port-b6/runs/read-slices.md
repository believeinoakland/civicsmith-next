# Blind reading of the seams of the fifteen slices (claude/sm-b5-slices at a431a0184)

Read: the whole diff of src and contracts, and the packages at the other end of each seam, `slice/project-stances`, `slice/case-preparation`, `slice/citing`, `slice/docket-signing`, `kernel/passages`, `intake/withholding` among them. The findings were made before any earlier reading was opened; `pr.md` I had opened before this file was written down, though after the findings were made (my slip in the order). One finding (1) is shown by a throwaway test; the rest are read in the code, not run.

## The seams

- `substrate/analysis` `calculationRemoved` -> determinations (row, figure), question-reading (leg), reevaluation (cause), case-checks (calculation).
- `content` `PortionEarns.removed` -> question-reading. `question-reading` `strengthOf` -> projects; `basisRead`, `legRead` -> citing. `case-evidence` `ConnectionBehind.removed` -> case-checks (leg, and the mark `derivedMark`).
- `reevaluation` `Cause.removed` -> project-stances (`LookAgain`), determinations (ids), ui/question.
- `determinations` `determinationOf`, `consequenceOf`, `cureOf`, `figureNow` -> success-records -> case-checks (`removed`, beside `read`); `determinationOf` -> action, action-keeping, escalation; the mark and the stamp.
- `action-dates` `ClockHeld.removed` -> escalation (edges). `action-keeping` `holderRemoved` -> action, action-dates, escalation.
- `contradiction` `Disclosures.removed` -> case-checks; `ToDisclose` -> case-checks (digest of what is acknowledged) and docket-signing; `passagesNow` -> both; `keepAct`, `SideShown.standingRemoved` -> contradiction-acts; `SideMarks` -> case-checks, reevaluation.
- case-checks notices -> case-preparation (`CheckedOver`).

## Findings, the serious first

**1. A project's page names a letter that its published case withholds as a source. (sight; RUN)**
`packages/slice/project-stances/src/look-again.ts:61-75` (`tellsOf`) and `:120-123`; the note comes from `packages/slice/reevaluation/src/reads.ts:22-34` and `src/went.ts`.
`readStance` hands `Cause` on whole to a reader whom a published case alone let in. It asks `tells` of the cause's target and of what set it off, never of the letters in the new `Cause.removed`. So where the owner cleared the calculation and not the letter (or nobody judged the letter: `case-signing/src/thinking.ts` takes a thing not judged for one that tells), the reader gets the letter's id and the day. Determinations, success-records, projects, escalation and action-keeping's addressee each filter exactly this. `project-stances` isn't changed on the branch, and `b5-s4.md` says it "hands a cause on whole", so no part's reader had it before them. The same goes for its To-dos only as far as they show the cause (they give codes, so I see none there).
Shown: `$S/p19/b5-slices-read/look-again-leak.cases.ts` (run in a copy of the tree, in project-stances' own world): project opened to the team, letter marked as telling of a source, calculation not; passage removed; `dee`, who never joined, reads `lookAgain.causes[0].cause.removed = [{went:"passage", document:<the letter>, on:...}]`, with `withheld: false`.
Sure: certain. How bad: as light or heavy as the rule 98qhc1 is held elsewhere on this branch; the reader may see the letter itself, but is told here that this project's thinking rests on it.
Mend: in `foundOn`, where the cause is pushed, leave out of `cause.removed` each letter that `reader.eyes.tells`, and the key itself where none is left. Some three lines; no digest turns on it (the name and the stamp go by `cause.cause`). Then `b5-s4.md`'s sentence on project-stances changes.

**2. The same letter is told at two doors of slices that filter it at another. (sight; read)**
- `packages/slice/action-dates/src/proposed.ts:110`: `ruleDates` gives `goneOf(...)` unfiltered, while a stated date (`shown.ts:82`) leaves out what `eyes.hides`. `clocks_proposed` (`dates.ts:173`, `datesProposed`) answers any reader who sees the action, one whom a case let in too (`sight` is `"opened"`).
- `packages/slice/action-keeping/src/lists.ts:129-132`: `outlineOf` gives `holderRemoved` unfiltered, while `Eyes.addressee` (`eyes.ts:143-149`) filters by `tells`. `project_actions` passes whoever the gate lets in, `"opened"` included.
So the sentence of `pr.md` that whoever a published case alone let in is told of no such letter, "in ... action-keeping and action-dates", isn't true at these two. Sure: high, by reading; not run.
Mend: in `datesProposed`, which has the action, filter each `removed` by `eyes.hides(action, document)` (`beforeStarting` has no project's reader and needs none); in `projectActionsRun`, filter by the package's own `tellsOfSource` for a reader let in so. A few lines each.

**3. A leg on a duty met, or a power used, says that nothing went, where the case says it did. (two hold the same fact; read)**
`packages/slice/question-reading/src/gone.ts:98-99`. For every `derived_connection` it asks what the two ends *name*, by `referencesRemoved`; and `#named` answers nothing for an end that is no document. The ends of `duty_met` and `power_used` are a duty and an event (`case-evidence/src/connections.ts:95-112`). So where the letter gave the event's day or the duty's words, the connection may come to be underived or stand otherwise, and `LegShown.removed`, `StrengthShown.removed`, `what_if`, a project's need, `gapsOf.removed` are all empty; while `case-checks` tells both for the very same leg (`cited.ts`, `dutyBehind` and `eventSaid`). `pr.md` says "the duty's and the event's own packages do, and `case-checks` asks them": nobody asks for question-reading. The contract's own words ("of a derived connection, what the documents at its ends name") are kept, so it is a gap in what was decided more than a slip in the code.
Sure: high that it is silent.
Mend: in that case, for an end that is a duty what its own package tells (`passagesRemoved`, `obligorBinding.removed`, in force), and for an end that is an event `Event.removed`; and the sentence in the contract. It is given the handle of obligations already, not that of `substrate/time` (`contract.ts:205-233`), so the event's half wants one more given thing at its start and in `app/plane`; else a flaw notice on `LegShown` for that half.

**4. Notes are asked for at full price where no letter ever gave way. (cost; read, not measured)**
- `packages/slice/question-reading/src/gone.ts:71-99`: `Gone.ofLeg` has no guard. In every team, removal or not, each question page and each strength now asks again, for every leg of the whole chain: `normOf` for a standard, `occurrenceAt` for an occurrence (which works the occurrence out a second time), an op for each document. `projects/src/progress.ts:57` has the guard (`bundlesGaveWay(record, ctx).size === 0`), and so has `calculationRemoved`; question-reading holds the record too.
- `packages/slice/projects/src/amounts.ts:58-63`: `moneyOf` for each instance (up to 1,000) goes over all facts that name the entity, with no guard either. `pr.md` states the read, not that every team pays it at once.
- `packages/slice/projects/src/items.ts:90` and `:166`, `report.ts:180`: they read the condition for its gaps or its state and throw the notes away, having paid for `strengthOf` and `moneyOf`.
Mend: one line at the head of `ofLeg` and one in `amountRead`, by `bundlesGaveWay`. That takes the whole cost from every team that never had a passage removed, which is all of them today. The third: pass the `isKept` that is there, or a flag beside it; worth doing only if cheap. (`factsWent` of pull request 1006 replaces `moneyOf`: the guard then goes with it, if that item hasn't one.)

**5. Every page of every feed scans all evidence of all conflicts. (cost; read)**
`packages/slice/contradiction/src/given-way.ts` `shownByAny`: `named IN (...) OR json_extract(shown, ...) IN (...) OR ...` can use no index, where before the query went by `evidence_by_named`. It is called by `moved` (`consumer.ts:54-62`) for each page of six feeds, and by `restingReader`. It grows with what members ever gave to show a difference, which is few rows, so: low. Mend: ask `named` by its index, and the facts apart with `WHERE named IS NULL`, or only where a changed thing is a document or a fact.

**6. A held case isn't told which finding a conflict on a letter's old passage bears on. (seam missed by `passagesNow`; read)**
`packages/slice/case-checks/src/moved.ts:266-276` (`conflictMoved`) compares `sideKey` of the feed's side, which has the new name, with `pins.sides`, which hold the address as the leg cites it. They never meet, so a conflict that the case doesn't state yet comes out as `untold` (its document is near) and not as `conflict_moved` for the finding. It errs to the safe side, and such a case has mostly moved already by its passage. `conflicts.ts:200` was mended for this, `moved.ts` wasn't. Low. Mend: hold each passage pin under every name of `passagesNow`, only where its document is the one that changed.

**7. What waits for another case is left out of the notice. (read)**
`packages/slice/case-checks/src/slots.ts:81-86` asks for `determinations`, `undetermined`, `carried` and `ended`, not for `waiting`, though `RestsOnLeft` says "stated or left out, ... a determination or an outcome". Low: it is told once it waits no more. Mend: add `...waiting` to `named` (it is of the same type), or the words.

**8. One sentence isn't true against `main`.** "A mark made before this stays the same" (`pr.md`, `b5-s1.md`): on `main`, since 0c4f5aa53, `binds` answers `removed: []` always, and `markOf` there seals `binds` whole. Now `unnoted` takes that key out, so the text sealed is another, and a held case marked by a program of `main` in between reads `determination_changed` once. It is the same as before that commit. No team runs this program, so nothing is to be built: strike or narrow the sentence. (The earlier reading of s1 says "the text sealed is main's"; its main was older.)

## Looked at and right

- *Seals.* `derivedMark`, `markOf`, `ownNow`, the digest by which a conflict is acknowledged (`ToDisclose` by `sideDisclosed`), project-stances' stamps, `compositionDigest` of citing, success-records' `readBy` and `moved`, escalation's and action-dates' outward marks take no note. The order in `Making.left` is that of awaited steps in a row, never of parallel ones, so `CheckedOver` doesn't differ by chance.
- *Published editions.* `passagesNow` gives the cited name and the one since on both ways that docket-signing compares; rows kept in `CONFLICTS` before the letter's file gave way are still met by the first, those after by the second; `conflictsGone` by both.
- *A copy put back.* A pin of another copy's secret is told by `under` and compared by place. `passage_key` goes along (an `administrators_only` table leaves in both kinds of copy), and by it the rows with `went` are still met; `CONFLICTS` is read anew from the feed.
- *Nobody's reading.* The whole record's reading is one that sees all projects, and `passageToldOf` tells it whatever it tells any member; so `connectionWent` and `mentionsWent` of question-reading, by which a call isn't asked, hide nothing from a member. projects' scheduler keeps no note, nor does a closing.
- *Kept notes.* contradiction keeps none: it works them out of rows that stay. What was removed is in none of them.
- *Twice or lost.* Each joining keeps one note for each letter, with the last day.

## The tradeoffs of `pr.md`, judged after the earlier readings

- **`CheckedOver` covers the notice:** sound. Its contract promises all "that was wanted, shown", and it is kept nowhere.
- **`calculationRemoved` as an item of its own:** right; it ended the walk over the whole feed.
- **Whoever a case alone let in:** right as a rule, not yet kept (1 and 2).
- **`moneyOf` for each instance; an occurrence always asked again:** bearable only with the guard of 4.
- **The second reading of a question by `strengthOf`, only where a file gave way:** sound.
- **Of a duty or an event `case-evidence` tells nothing:** sound for the case, but the sentence hides 3.
- **A standing compared by where it was said in a copy put back; a letter twice relieved is two changes; one notice that may stand for good; the note beside every version of a policy:** sound.
- **A conflict on a passage that only overlapped is owed no more, by published cases too:** it is said outright now, and the note stands where the promise 1a89rd can't be kept, since no place is left. It is a loss for the public reader, who is told nothing. Nothing better can be computed; stated rightly.
- **The secret for passages in both copies:** covered by item 936.
- **The function of one note for each letter in some 20 packages:** no fault today, all alike in what they answer; worth one item in `kernel/passages` when that package is next opened.

END

## What was done with each (worker of Port B #6, 27 December 2026)

1. Mended: `causeTold` in `project-stances/src/look-again.ts`; the reader's test is kept in the suite (`look-again.cases.ts`). Its like was looked for in all that hand `removed` on: `determinations`, `success-records`, `projects`, `escalation`, `action-dates` (stated dates) and `action-keeping` (addressee) filter; `reevaluations` answers only who has joined; the others answer of the team's record and of no project. None else found.
2. `action-keeping` `outlineOf`: mended, and the office's holder there too, which `Eyes.addressee` hides by the same rule (on main already). `action-dates` `datesProposed`: no fault. Its starts are `startsIn`, which gives `{ at }` or `null` and never an event, so `removed` is always empty there; only `beforeStarting` counts from an event, one the caller names, and it reads no project.
3. Mended, both halves: `substrate/time` is given. An event that the letter alone attested is told by `eventsRemoved`. A leg on an occurrence now tells of its duty too, as `case-checks` does.
4. Mended, all three.
5. Mended.
6. As described it couldn't happen: a side that is a passage makes a lead, never a duty, and `conflictMoved` left every lead out. Beneath it lay a real fault, on main: a lead held irreconcilable is owed by a case (`isOwed`) and was passed over. Both mended, with a case.
7. Mended.
8. The sentence is gone from `pr.md` and `b5-s1.md`.
