# Left by d, builder 1 (claude/br-1392-d, §10 and §11 done: 5b5973c630, d39067b23d)
## Lines for the lander (files nobody here may edit). WITHOUT THEM: types of edge/words, ui/* and app/plane are red at refusals.ts, and the cover names of an installed team stay where they were
**edge/words src/words/refusals.ts** (the ops' own; alone red: `cover_held`, `cover_taken`):
```
  cover_held: ["This member has a cover name already.", "A cover name that is held can't be changed."],
  cover_taken: ["Another member has this cover name, or had it.", "Choose another name."],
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
- `ADDITIONS` (open in both kinds) holds the cover of somebody proposed or invited as an administrator UNTIL they join; then it is emptied. So a copy from before and one from after, held side by side, may let somebody guess. Nothing in one copy pairs them.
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
