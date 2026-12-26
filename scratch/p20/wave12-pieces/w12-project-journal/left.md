# w12-project-journal: part 1 of 2 is finished (26 December). For the writer of part 2

Branch claude/w12-project-journal, pushed. In it: claude/w12-project-stances (with claude/w11-reevaluation), origin/main up to 836. The unit's page: docs/engineering/slices/port/owed/w12-project-journal.md (decisions with tradeoffs, must act, what is owed); go on in it, and in CLAUDE.md, "How it is built".

## Built (src/), 22 items bound
- `state.ts`: head = which place answers each fact, and what goes through states, for ALL parts. `State.of(handle)`, `State.joining(hold)`; slots `confidential` and `checker` wait for your two register functions.
- `acts.ts`: every act's shape, yours too (`interviewed`, `shared`, `claimed`, `step_tied`, `found_tied`, `withdrawn`, `expunged`); `textsOf` (for journalWords), `wordless` (for the expunging), `KIND_OF`.
- `tables.ts`: ACT (index of acts; rebuild it with `rowOf` of documents.ts), REMINDER, OWN and OWN_WORDS (by act; expunge OWN_WORDS alone), UNDER_HOLD (an order of its own, so own words leave no gap in the feed), KEPT ("last"). All class `never`; put ACT, UNDER_HOLD and KEPT in `inPart`.
- `documents.ts`: `writeAct(state, tx, ctx, project, {holds, bundle|null, body})` is the only writer; `held(...)` reads a bundle's acts; `filesOf` gives all files of a bundle with given acts (for the expunging: rewrite with `wordless`, then `expungeHistory` of the versions before). Body `withdrawn` also moves the state.
- `edges.ts` (yours included), `surface.ts`: `surfaceRead(body)` is what a TeamText's `read` is given; empty for withdrawn, expunged and for a report on one question, so `read` answers null there.
- `eyes.ts`: `eyesOf` for reads, `actingIn` (asks contribute), `takingPart` (doesn't: withdrawAccount); `Eyes.of/told/step/written(act, text, isWithdrawn)`; `Left`.
- `milestones.ts`: `new Milestones(eyes)`, `.inOrder()`, `.shown(one)` for milestonesNow and both items; `stepKept(eyes, step)` for interviews and ties; `writeMilestone`, `newMilestone` for bringJournal. `selection.ts`: `chosenShown` for selectedNow, `writeChange` for bringJournal, `named`-like passages by `passagesNamed`. `reports.ts`: `reportsKept` for lastReport. `reminders.ts`: rows with `joined_since` for remindersLeft. `flags.ts`: journalFlags and lookAtJournalFlag are bound.
- `pages.ts`: `pageOf(state, project, "rising"|"falling", entries, page)`, `orderOf(n, at)`.

## Left for part 2
- All items still `declare`d in contract.ts; provide their ops in `start.ts` (PARSE and declarations in `declare.ts`, with shapes for looks that admit the assistant), register the producer of items.
- `registerRowKind` isn't needed; `rowOf` has `of_account` = what is corrected, or quoted from (find claims quoted from an account by it).
- Test world (`test/workers/world.ts`): `understanding`, `acts` and `items` of the start are `null as never`: start `slice/understanding` and `slice/standing-acts` there (the latter with a fetch of its own, since tools/world's has its gate filled), and `own.items(PROJECT_JOURNAL_ITEMS)`.
- The gate over all ops: add yours to `reports.cases.ts`, "every read and act asks the gate". One test of own words with some and with none.
- app/plane (give `whole`, as project-stances has it), edge/words (new: `taken_off` of `Milestone.stands`; facts `field` with name, why, reason, day, on, text, note; `milestone`, `act`, `bound`, `size`), slice/restore's test, the notices, `pnpm check` of the whole package once.

## To know
- Never run two test files at once: the machine's memory fills. One file takes 15 to 40 s: S/t.sh test/<file> here prints the results; S/it.sh prints items without re-exports.
- The record carries an edge it had already without judging it, so a member who sees less can write over the others'.
- `localDay` wants an instant to the second. find's `selectionHeld` forgets a set with an expunged document: move a set by a question's change.
- slice/answer-check takes `InterviewQuestion` from slice/project-journal already.

## Contract changes (Must act none for each)
- `ProjectJournalStart`: `whole`. `Milestone.stands`: `taken_off`, with its line in the table before it. `journalFlags`, `journalWords`: `sourceWithheld`, from the branch before.
## Tools changed
- tools/world: `finds: true` lets a test start slice/find by hand (reruns the tests of six packages in ci). tools/world-stances: `stepsOf` stands alone.
## Notices (on slice/projects; close by the pull request's number): n5431r6pq, njmekaycm, nsnvkcmt9 ask nothing of the code; nn956x4st, its share: PROJECT_JOURNAL_READINGS, yours.
## A gap for the contract beneath: `JoinedSinceReader` can't tell of one who left twice (the page, "Owed by others"); decide it when you write `remindersLeft`.
## Questions for Bob: none.
