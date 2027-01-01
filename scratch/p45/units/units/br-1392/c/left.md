# Left by c (claude/br-1392-c, on 01d38abdf4 with commit 0)
## Lines for files that aren't c's
- edge/words test/read.ts: `member_not_active: ["kernel/credentials", "slice/litigation-holds", "substrate/people"],` (the code is now shared by a third; words stand in refusals.ts already).
- app/plane: NOTHING. `startPeople` is given `...common`, which has `activeMember`. Its types are green.
- acts.ts, refusals.ts, screens.ts: nothing. New in people-screens.ts: `screen.apart.{given-unread, others-unread, readers-not-active}`. One has a placeholder ({members}); say.test.ts has no list that it belongs to, as read.
- ui/subjects src/ops.ts (withdraw's file): `holderAt`, `personAt`, `structureAt` are asked by nothing there any more; they may go, with their owners in the `misnamed` case, once withdraw is in.
- ui/subjects CLAUDE.md (withdraw's too): untouched. Line 30 should say that the judge of one name is ui/apart's, and the chooser alone is here.
## Chosen, and worth a look by the reader
- choosing.ts and people-rows.ts didn't move WHOLE: the judge did (who somebody is, who shares a name, what is said of it, the names and dates it says). What stayed: the chooser's drawing, which passages and laws share, and the rows of People. They are screens' parts, and y247nv says that ui/apart draws none.
- choosing.ts re-exports `lookForWhom` and `Found`, and parts.ts the names and dates, because standard*.ts and timeline*.ts (withdraw's) import them there.
- ui/projects src/known.ts and looking.ts hold a SECOND JUDGE (its own `folded`, `alikeIn`, `askKnown`, `knownSaid`), come with b25-single. `n93g8msyj` is met by it. The package is d's, so it isn't touched: d or the lander moves looking.ts to `lookForWhom`/`alikeIn` and the chosen one to `askChosen`/`chosenApart`. Until then y247nv ("the one place") isn't true of it.
- ui/document (part 6 of n5q042jw6): two lines with `apartIn`/`apartSaid`; a's page.
- A tie's or a statement's list asks, for each different subject, two looks more, and up to three where the name is shared. On Declared bias only on the lens itself and in an open set.
- Where more than 200 hold the words of a name, whoever is shown is told by what is held of them all the same.
- linkSourceToPerson: a handle of a wrong form is still `arguments_malformed`; one of a right form that nobody active holds is `member_not_active`, each named in a fact `name`. Links kept with such a reader aren't changed: the source's page says that nobody active has the handle. Whoever later joins by that handle could still read one: closing that would need a change of who may read, not asked here.
- npeghwa7q (ui/intake file.ts) isn't begun.
## Ran, by `once`, and passed
ui/apart test/chosen; ui/settings test/people-apart; ui/intake test/people-apart, test/given-names; substrate/people test/link-readers. intake's source.ts changed after its people-apart passed.
Types of the whole repository: green. No suite ran.
## To run, lowest first
substrate/people, substrate/datasets and slice/export (their test worlds alone changed), intake/source-parts (tools/world), edge/words (bound, say), ui/apart (holders.test.ts moved there from ui/subjects, unrun), ui/find, ui/subjects, ui/intake, ui/settings; ui/interface.
## Joining
pnpm-lock.yaml and the root tsconfig.json have ui/apart by hand; `pnpm install --frozen-lockfile` took it. ui/intake src/ops.ts loses `subjectsNamed`.

## Added by the coordinator (07:05), for whoever mends after the first reading
- Port B #26 asks: an empty press of a look-up says nothing in ui/settings ties.ts:273, bias-writing.ts:324 and 388, ui/intake source.ts:957, ui/case finding-document.ts:60. It should say "Type what to look for first.", as ui/projects does on 01d38abdf4 (the sentence exists).
- Part 6 of n5q042jw6 (two of one name on ui/document) by ui/apart: after branch a is joined, since the page is a's or Port B's.
