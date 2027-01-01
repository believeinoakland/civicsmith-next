# Left by d, builder 1 (claude/br-1392-d, §10 and §11 done: 5b5973c630, d39067b23d)
## Lines for the lander (files nobody here may edit). WITHOUT THEM: types of edge/words, ui/* and app/plane are red at refusals.ts, and the cover names of an installed team stay where they were
**edge/words src/words/refusals.ts** (the ops' own; alone red: `cover_held`, `cover_taken`):
```
  cover_held: ["This member has a cover name already.", "A cover name that is held can't be changed."],
  cover_taken: ["Somebody else has this cover name, had it, or is invited or proposed under it.", "Choose another name."],
```
**edge/words src/words/acts.ts**
```
  give_cover: [
    "Give this cover name",
    "The member has it from now on, and is told. They and your administrators see it beside their handle, and nobody else does unless it is published. It can't be changed afterward.",
  ],
```
and make three older ones true: `begin_export`: "...and words that may name who gave something" gets ", and which cover name is whose"; `ask_for_complete_copy`: "...and so do words that may name who gave something" gets ", and which cover name is whose"; `lock_my_part`: after the first sentence "An administrator's also locks which cover name is whose."
**edge/words src/words/screens.ts:** `screen.account.cover-unseen` is drawn nowhere any more (`screen.account.cover-none` of low-screens.ts stands for it): remove it.
**app/plane src/compose.ts**
- import `COVER_GIVEN_ITEMS, membersLocked, membersRebuild, registerCoverGivenItems` from kernel/members.
- line 1051: `itemsOf(MEMBERS_PACKAGE, [...ACCESS_ITEMS, ...ADMINISTRATOR_ENDED_ITEMS, ...COVER_GIVEN_ITEMS])`; after 1053: `kept(registerCoverGivenItems(members, memberItems));`
- the list of locked owners (1648): `membersLocked(members),` last. Without it no complete copy begins (`sourcesUnready`).
- `install` (3324), first line: `membersRebuild(members).rebuild(null);` It runs at each start while no copy is being put back; once moved, it only looks.
- the call of `rebuildsOf` gives `members`; **own.ts** `rebuildsOf`: `readonly members: MembersRoot;` and `membersRebuild(made.members),` in the list.
**ui/settings src/ties.ts (c's):** after `said("screen.ties.sees-court")`: `said("screen.ties.sees-copy"),` with `// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows`. The sentence stands in low-screens.ts.
**intake/source-parts contract.ts** line 1 to 30 and CLAUDE.md speak of sources and givers alone: one clause, that the administrators' parts hold the covers too. Not edited: no branch has it. Comment alone.
## For builder 2
- low-screens.ts: add your sentences among mine, by the alphabet. ui/settings src/ops.ts has one new line (`giveCover`).
- BUILDERS.md's third list asks for nothing: ui/settings asked kernel/members before (settings.test.ts already names it to `misnamed`).
- `pnpm -w once` runs though the types of refusals.ts are red; read the types of your own package by `grep "^src\|^test"`.
## Chosen, worth a look by the second reader ("who learns what they may not?")
- The founder has no row in `covers`: their cover is their own handle, as before. A founder alone is so asked for no passphrase on that ground.
- Locked for administrators alone. A member's own isn't in a part of theirs: `seesAny` would have every member asked for a passphrase at each complete copy.
- Now every administrator is asked for one as soon as one member has a cover, and is told "Something you may see stayed out of a copy" where no administrator chose.
- (mended by reader 1: that cover is in `candidates`, class never; `ADDITIONS.cover` is always empty.)
- `cover_taken`: an invitation does NOT look whether a cover is held already (it never did); giveCover does, by what members have and what they joined by. `INVITATIONS` never leaves, so after a reduced copy only the covers given since are known.
- The cover is given while a part may still be opened: the one held stays, the part's is not taken. The page says so before.
- `own_ties` and the others are said of every copy, whether or not there was any.
- ui/home src/home-areas.ts: one word, `cover_given` under Members.
## Found beside it, not mended (packages of no branch)
Credit by cover stands beside the handle in the open in a copy, in slice/case-evidence and slice/filings: two flaw notices raised today (ids in ids.txt). Until then `cover_names` isn't wholly true for whoever was credited by cover.
## Ran, by `once`, and passed
kernel/members test/covers; ui/settings test/cover-names. Both hold on the code as pushed. Types green: kernel/members, kernel/authority, slice/export, slice/restore, tool/team-copy, ui/settings but for refusals.ts. No suite ran.
## Older cases mended, unrun
kernel/members readings, put-back, ended; slice/restore whole.cases; tool/team-copy taking, complete, putting-back, support; ui/settings settings.test; edge/words say.test.
## To run, lowest first
kernel/members, kernel/authority, intake/source-parts (only if its comment changes), slice/export, slice/restore, edge/words (bound, say), tool/team-copy, ui/settings, ui/home, app/plane.

# Left by d, builder 2 (on d39067b23d; head ac7d979404; nobody but the builder has read 12cbef3a2d and after)
Commits: 12cbef3a2d covers (nydpfe3qt, ndepy6ha9); fa6a0c4485 the empty file (1-18, 4-10); 78dd42411f nw1p4hg6t; 4406ee55cc n0pdprcp6 and n9kwmdb60's sentence; a457e74dee n4v5zecds 6-5; 15b659ce97 merge of c at fc0d77a9a6; ac7d979404 ui/projects to ui/apart.
## Lines for the lander
None new in app/plane, acts.ts or refusals.ts (`accept_step`, `decline_step` have their words). `coverReader` of kernel/members takes an instant now: app/plane passes the reader on as it is. Types of edge/words and what stands on it stay red by `cover_held` and `cover_taken` alone (builder 1's lines), so app/plane's own types were not reached.
pnpm-lock.yaml: ui/projects has ui/apart by hand; `pnpm install --frozen-lockfile` took it. Key lists are right since 01d38abdf4.
No longer drawn anywhere (searched): `screen.subject.posts-recorded` and `posts-more` in subject-screens.ts; the lander removes both.
ui/case src/docket-sign.ts: one line put after one that f leaves as it is, two lines under f's change. Join by hand if git can't.
## Chosen, for the second reader
- **Covers: no second and third locked table.** No cover is kept in case-evidence or filings; who chose it, the level and the instant are, and the roster is asked at each read for the cover the member had THEN (`coverReader(member, at)`). One given anew by `giveCover` is later than every older choice, so it never stands in an old one's place. An administrator's opened part brings all back at once. `credit_words.name` is dropped; a stamp loses `author.name` (each a step 2 of its own table).
- Where the cover isn't here: a credit by cover is in force no more and its member is asked again (case-evidence); for "everything else" the team is credited, as for who chose nothing. An approval's stamp reads `name: null`, "By a cover name that isn't shown here" (reader 1: the same to everybody but the approver).
- **A third place of the kind: none found.** Looked through: substrate/organisations `tie_disclosure` (class `never`), slice/review-copies (the stamp goes into a file and isn't kept; drawn words are `never`), slice/counsel-packets, hold notices (stamp not kept), slice/case-preparation `case_text` (`never`), case-signing, docket, docket-signing, import (the level alone).
- **What can't be closed:** a published edition and a letter captured as sent name the cover, and the record says who wrote or approved it. Whoever compares them may tell whose it is. The page of copies, the codes and the program say so now.
- nw1p4hg6t: what only another project may see is told to nobody, the owners included; the copy shows nothing of it. A flag cleared since is told to nobody either. `questionMoveTold` itself is untouched: src/copy-moved.ts beside it.
- n0pdprcp6: `null` is "not known". Owners alone see it on the screen; the op's answer has it for whoever worked in the project (they may open the copy).
- 6-5: a step for a question stands on the project's page with the way to that question's page, where both acts are. One for the team asked over this project is decided here.
- ui/projects: what an objective is about is told apart only where the name is shared, as elsewhere. Before, posts stood beside each.
## Open
- **clearGone under a litigation hold (slice/review-copies): not taken.** The first half is some 40 lines: give `gone` its document, ground and member in `feedPage`; pick, of those whose id stands in the kept JSON (`keptOf`), one that was destroyed, else one that was locked; run `dealWith` within `askHoldOf(shelf.store, { over: { form: "whole" }, follows, ground }, ...)` and read the row again after the wait. The other half is what makes it larger: the locked copy follows ONE document. If another that it quotes is removed later as unlawful, `destroyLocked` doesn't find it, since the store knows a copy by the id it follows and by key columns, and the keys here are project, draft and piece. Following only the first would keep unlawful words locked, which is worse than today. So the documents quoted must be remembered with the draft as it is locked (a table of class `never`), and `gone` read on for them though no copy is drawn. Then `destroyLocked(tx, draft, ground, by)` reaches them, the draft being a key. Over 120 lines with its cases. `whatWent` of branch b doesn't help: it reads a prepared case's pins.
- **3-9 (neb56w8ns, and part 4 of n5q042jw6): not taken.** The sentence alone isn't enough: `photoSays` of ui/document src/keeping.ts goes by `PhotoShown.copy`, the case's copy, which of a photo that a member called public is made without touching its coding. The docket's copy is made only as it is asked for (`makeDocketCopy`, from `carry`), so nothing knows at the marking that it can't be. To do: `markPhoto` (src/marks.ts) has the docket's copy made too where `homeAreasOf` answers areas; `PhotoShown` gets that copy's state; `photoSays` says why and `screen.document.photo-other-file`; no edges are asked for where the picture can't be drawn. ui/document is no package of d's.
- n6ba6t6mm: its cause in slice/renditions is mended (1-18, 4-10 and the half of 4-6 beneath); 4-6's page, 4-7, 4-8, 4-17 stay.
- n9kwmdb60 and the first half of n4v5zecds stay open, as designed.
- slice/filings contract.ts has 99,995 bytes: nothing more goes in.
## Ran, by `once`, and passed (on the code as pushed)
slice/filings cover-apart; slice/renditions empty-file, still-shown; slice/review-copies move-untold; slice/case-checks copy-move-told; ui/case still-shown (failed twice by its own made-up data, mended each time); ui/projects steps-suggested, told-apart. empty-file passed before still-shown's column was added to the package. kernel/members covers.cases.ts has five lines more since its pass: due again. No suite ran.
## Older cases mended, unrun
slice/case-evidence credits.cases.ts; kernel/members covers.cases.ts; slice/review-copies composer.ts and world.ts; ui/case looked-before; ui/projects projects.test.ts (known.test.ts is told-apart.test.ts now).
## To run besides builder 1's, lowest first
kernel/members, slice/renditions, slice/review-copies, slice/case-evidence, slice/case-checks, slice/filings, edge/words, ui/action, ui/ai, ui/projects, ui/case; then what the record calls due above them (case-preparation, counsel-packets, docket-documents, restore).

# Left by reader 1 (read-1.md; c at 0e013b42ab merged in)
What the reader found and mended is unread by anybody else: d624ab057a, the merge ebbf800cb0, and 82c92d9e17 (one case).
- **Lander:** `cover_taken` above has other words now. No new line in app/plane: `membersRebuild` moves the additions' covers too.
- A pairing published by a yes ends as another cover is given; a no stays. An open proposal to invite somebody as an administrator is over in a copy put back, as invitations are.
- kernel/members with c's `memberSinceReader`: both read the member's one row; `joined_at` leaves in the open, so it answers the same in either kind of copy put back, while `coverReader` answers `null` there until a part is opened or a cover given. Neither changes what the other answers.
- Inherent, and said on the page of copies, in the program and on Your account: a published case or a captured letter in the same copy, beside who wrote or approved it, still tells whose cover it prints.
- Older cases mended, unrun: none beyond the builders' (kernel/members covers and slice/filings cover-apart are theirs, changed and run).
- New: ui/action test/cover-file.
- Ran by `once` and passed on 82c92d9e17: kernel/members covers, slice/filings cover-apart, slice/review-copies move-untold, ui/action cover-file. slice/case-checks copy-moved.ts changed in a comment alone. Types green but for refusals.ts (cover_held, cover_taken); app/plane not reached.

# Left by reader 2 (read-2.md; head 7118394a1a)
Nobody but reader 2 has read 7118394a1a: slice/contradiction (table step 2 of `response_words`, `coverShared`), kernel/members `isHeldByAnother`, the two sentences and where they are drawn.
- **A third place of the kind was there** (slice/contradiction), against "none found" above. No notice stood for it; none was raised, since it is mended here.
- Lander: no new line in app/plane (`common` gives `cover` to startContradiction already; its types weren't reached). slice/contradiction contract.ts has 99,994 bytes.
- Older cases mended, unrun: slice/contradiction projects.cases (`cover` is `{name}`), and the worlds of slice/contradiction and slice/contradiction-acts (`cover` given).
- New: slice/contradiction test/cover-shared.
- Ran by `once` and passed on this code: slice/contradiction cover-shared, kernel/members covers, ui/settings cover-names. Types green for the packages opened but for refusals.ts. No suite ran. The step that empties `response_words.cover` is read, not run on old rows.
- To run besides: slice/contradiction, slice/contradiction-acts, ui/document.

# Left by reader 3 (read-3.md; the list of every place that holds or answers a cover stands there)
- Mended: ui/settings src/ties.ts alone (`attributionField`), where a tie is declared or told to a project: the sentence `screen.letter.cover-compared`. Unread by anybody else, seven lines. ties.ts was c's file; c is merged in and has nothing newer.
- Nothing else found. No new line for the lander.
- Ran by `once` and passed on this code: ui/settings cover-names (a case more). Types of ui/settings green. Nothing else ran.
- For whoever gives the locked copies of a litigation hold their reader (`nameLockedReader`, no caller yet): rows removed before these steps may hold an old cover beside a key that names the handle.
