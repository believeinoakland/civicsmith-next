# Blind reading of s1 (f202be154) and s3 (40016e4f8...HEAD), written before any pr.md, design.md or commit body was read

## Must

M1 (s1). **No team's copy can be put back any more.** `slice/determinations/src/state.ts:74-84` (`makeSecret`, called by `startDeterminations`, start.ts:78) writes a row in the new table `pin_key`, whose class is `administrators_only` (`src/tables.ts:279`). `isNewCopy` (`kernel/store/src/restore.ts:142`, its contract at 1080) wants every table that isn't `never` or `leaves_locked` empty, so a new, empty Civicsmith that has only started is no longer one: `begin_restoration` answers `copy_not_empty`, for every team, whether or not a passage was ever removed. Worse than main.
- RUN: the case "while a copy is written every call of the package that puts it back is answered, and no other" of packages/app/plane/test/workers/program.cases.ts, alone in a throwaway file: fails with `begin_restoration: {"ok":false,"code":"copy_not_empty"}`. The same case with the one row of `meaning__slice_determinations__pin_key` deleted before `begin_restoration`: passes. So this row alone is the cause. Both files removed. ci would show it.
- Smallest mend: no table: pin under the secret that `KEPT` holds already (class `never`), or give `pin_key` the class `never`. A copy put back then has another secret, and `isOtherStanding` (figures.ts) handles that already, by place and document. The sentences on "for administrators" go (contract.ts head, state.ts, tables.ts, CLAUDE.md). (The other packages that keep such a secret, organisations and datasets, draw it at first need and not at the start; here pins are made in reads too, so that is the longer way.)

## Not must

s1
1. `src/norms.ts:233` `untold(...)` asks `normOf` of every norm at every `normTold` (each determination read, each open comparison), though it is used only where an answer is null. `normOf` reads the norm whole with its notes. Make it lazy: ask only where `read.inForce` or `read.binds` is null. One line. Read.
2. `src/comparisons.ts:153`: an open comparison tells what went of in force and binds, and not of the act's event, whose older day may count again (a determination tells it, `ActShown.removed`). Add the event's `removed`, or say so in the contract. Read.
3. `src/judging.ts`: `determine` refuses `norm_not_in_force` or `norm_binding_undetermined` by what is left, with no note; the norm's own page tells it. Read.
4. `src/figures.ts` `readPin`: a pin made before this keeps the standing's code and `why` in plain until a look replaces it. No case, record or comparison goes wrong. A stamp taken before the release fails once, as "moved". Read.
5. `src/standing.ts` `goingOf`: a letter twice relieved of a passage between two looks counts as two changes, so the determination reads undetermined, though a removal never puts a norm out of force. Consistent with two letters. Read.
6. success-records `carriedShown`: a harm carried now reads its determination whole too (`removedBeneath`), one for each outcome that waits. Few. Read.
7. Notes aren't held to `tellsOfSource` for a reader let in by a published case, though every other document named in a determination is (`Eyes.sees`); s3's escalation, action-keeping and action-dates do filter. The reader sees the letter and reads the same note on the norm, the event or the fact, so nothing new is told. One rule for all would be better (`projects` doesn't filter either). Read.

s3
8. `slice/projects/src/amounts.ts:60`: for each instance of a need with an amount, one more op, `moneyOf` with limit 1, only for its `removed`; it reads, judges, orders and compares every fact of the entity before it cuts the page. Up to 1,000 instances, at each `progress_of`, `gaps_of`, `instances_of`, `read_project` and a member's feed. Main reads those facts once already (`factsConcerning`, `factOf`), so by reading some twice the work. Smallest mend: an item of `substrate/money` that answers `factsRemoved` alone. Read, not measured.
9. `slice/question-reading/src/gone.ts:54`: `connectionsOf` with limit 1 derives all of a document's connections and whether each entity's derivation was cut, only for `removed`: a second time beside `earns.ts:304`, once a document, for questions about a document; `strength_of` does so for every finding beneath. Likewise `occurrenceAt` a second time for each occurrence. Smallest mend: an item of `substrate/ties` with the note alone, as `referencesRemoved` of entities is. Read, not measured.
10. `gone.ts` answers nothing for a leg on a calculation, though `targetRemoved` and `figuresRemoved` of `substrate/analysis` are in this base; the contract's list of legs doesn't name it. Read.
11. A need on evidence (`NeedProgress`, `needs: "evidence"`) and so `gapsOf.removed` have nothing of what the letters were read through; only a flow has. The contract says so. The question's page tells it. Read.
12. An escalation's edge met by an overdue date (`edges.ts`) and the to-dos of a date rest on the day that is left and say nothing; the date itself does. Read.
13. `reached.ts` `isAnyGone`: any fact answered no more, that of a document expunged whole too, now has every project with an amount read again. That changes main, for the better: the amount was left standing before. One reading a page. Read.
14. `left.ts`: a closing kept before this has stages with no `removed`, where the type now promises one. Whoever shows it must take none for empty. Read.
15. action-dates `clockHeld`: one more `eventOf` for each date listed that goes by an event; by id. Small. Read.

## What was looked at and holds

- `markOf`: `act`, `inForce` and `binds` without `removed`, so the text sealed is main's; `ownNow` likewise. `isReadWhole`, `normStated` and `readBy` take fields by name; `isCut` looks for `gone`, which no note has. A success's and an outcome's published form take named fields; the project's `moved` mark is of `DeterminationMark` and codes.
- `readPin` turns a pin of before into the new form, under the present secret, so it moves only as it did; `settled` keeps unseen ones as they were.
- escalation keeps `offices.kept`, which has no note; its outward mark is of acts. action-keeping keeps `ActionSays`, without `holderRemoved`. projects keeps gap names, counts and ids; a closing's gaps have an empty `removed`; the scheduler's reading asks for none.
- `readQuestion` in case-checks takes `drafted` alone; `chainOf` and `axesRead` have no note; citing hands on and compares by `composed`, not by what is shown.
- Every note is asked in the call's own context and judged in kernel/passages; `goneIn` goes by `sightOf`, so a leg or finding withheld gives none; an event withheld gives none in either unit.
- following: `heldChange` and `removed` of the same calls; no new statement but in memory.
- app/plane gives `time`; nothing else composes action-dates.

# After reading $S/p19/b5-s1/pr.md and b5-s3/pr.md (what is above was written before)

## One must more, found by s3's own decision 6

M2 (s3). Decision 6 says that whoever a published case alone let in is told of no letter that the case withholds. That holds in escalation, action-keeping and action-dates; **`slice/projects` doesn't do it.** `src/progress.ts:128` (`NeedProgress.removed`), `:232` (`gapsOf.removed`) and `src/instances.ts` (`InstanceRead.removed`) go out unfiltered. An instance read from what would tell of a source is left out for such a reader (`inPlaces` by `names`, `eyes.tells`), yet the need names the letter over all instances, those left out too; and an instance whose own fact went has that letter no longer in `from`, so it isn't left out by it. Who: a member who may see the letter, reading an opened project's progress once a passage went from a letter that its case withholds as a source: the project's page names that letter. Light in weight (they can read the same note on the entity's page, so it isn't told that the project used it), but the promise is in the description and `98qhc1`, and the package's own rule. Read, not run. Smallest mend: filter the notes by `eyes.tells([document])` in those three places (some 5 lines), or strike decision 6 for projects with the reason above.
The same rule is lacking in s1 (item 7); its description promises nothing there. If projects is mended, do determinations and success-records alike (`eyes.tellsOfSource`, `Showing.tells`).

## The tradeoffs, judged

s1
- The pins' secret in a table for administrators: can't stand (M1). Without the table the tradeoff named (by where it was said, until somebody looks again) holds for every copy put back, and is good enough: a statement of a standing has a place of its own.
- Two givings way, two changes: sound, as two documents are.
- following's note of the policy beside every version: sound; it errs to telling.
- `removed` apart from what a case is given: right, and it holds in the code.
- A refusal to determine names no note: sound; covers item 3.
- Not named: an open comparison is silent of its event's day (item 2). A line in the description, or the mend.

s3
- 1 holds in the code. 2, 3, 7 and 8 sound (8 covers item 12 but for an escalation's edge).
- 4: "one read more for each instance" is true, but that read goes over all the entity's facts (item 8); say so. nghpmpx7h is known.
- 5 sound; say that a document expunged whole has this effect too, which main lacked (item 13).
- 6: M2.
