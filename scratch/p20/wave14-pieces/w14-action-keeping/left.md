# w14-action-keeping: left by writer 1 for writer 2

Branch claude/w14-action-keeping, worktree /home/user/w14-action-keeping; main (845) and six-determinations are merged in.
Read first: packages/slice/action-keeping/CLAUDE.md "How it is built" (who answers each fact, the states, the tables, the five steps of a write).

**Bound (part 1):** ACTION_KEEPING_PACKAGE, ACTION_ID, ENTRY_ID, ACTION_TYPES, ACTION_TEAM_TEXTS, ACTION_PAGE_MAX, startActionKeeping, kindNow, correspondence, responsesOf. Everything else is still `declare` (your part, with ACTION_KEEPING_READINGS and actionKeepingRebuild).
- `startActionKeeping` must still provide `projectActions` (declare it in src/declare.ts by `look`, `PAGE_SHAPE`).
- src/fold.ts the table as data, `stateAfter`, `standsAfter`, `mayMove`, `answeredBy`, `sendingStands`. src/held.ts `heldAction` (whole, no sight), `placeHeld`, `standingOf`, `lettersOf`. src/eyes.ts `Eyes.on(state, ctx, held)`: `thing`, `determination`, `step`, `entity`, `project`, `read`, `addressee`, and `withheld` at the end. src/kinds.ts `tierShown`. src/letters.ts `entryShown`, `correspondenceShown` (entryOf, entriesOf), `readAs` (an office in lists).
- src/parts.ts `Keeping`: turns `AsWritten` into what is kept and puts the words away (its third argument finds words that stand already: give it the current part's slots from `wordsIn`). The JSON of each part: `ActionParts`, `EntryParts`, `EntrySays`.
- src/derive.ts `derive(state, tx, action)` after the rows; src/bundle.ts `writeBundle.make` (first of all, gives the id) and `.follow` (last); `outcomeOf`.

**To write:** openAction, writeAction (only there `derive` is called, but for the rebuild), sightOf, actionOf, actionsHeld, projectActions, claimStands, mayGoOut, toldOfAction, linkedTo, actionsNaming, placeOf, actionOfAct, deedsOf, the feeds, repliesMarked, expungeHeldWords, the readers for the root, READINGS, the rebuild.
- start-of-writing.ts beside this file is a scratch case that makes an action, records letters and reads them through both ops: it ran green; openAction and `entry` can be taken from it. Not for the repository.
- An act's id is drawn from `randomness`; a deed's `owed` is `yes`/`no`/`unsaid` at the start and for `reply_owed`, else null. `said.entry` and `words.entry` are "" for the action itself. A slot is unique within an act.
- Expunging: `expunge(tx, WORDS, {act})` or `{entry}` with `action`; state the part `expunged` (value true) of each entry named, or whose recording act was; a deed `expunged` (it moves `ActionSeen`); `under_hold` when hold.stands is not false; then derive, follow, and `expungeHistory` of the versions before the live one where name, asks or outcome went.
- Rebuild: `derive` finds no `standing` after a copy is put back and works it out act by act. Empty the five DERIVED tables first, and set `kept.position` past any given before: I meant the clock's milliseconds, since no number that was given travels.
- A search by thing: NAMED (`to`, `rests_on`, `advances`, `seeks`, `held`, `sent`, `receipt`, `said_by`, `arisen`); marks: MARKED; followers: ACTION.follows_action.
- `writeBundle.follow` throws on a refusal of the record: what may be stated is judged before, by slice/action. A new edge must be seen by the act's member; one already there is carried.

**Tests:** test/kinds.test.ts alone so far. Owed: one test that walks the table of states through writeAction (permutations: a sending and its reply in either order come to the same); correspondence and responsesOf through writeAction (sight: opened, counsel matter, hidden project; another entity's words; paging); expunging; the readers; a copy put back. My scratch check of the fold (fold.ts beside this file) gave the same state for every order of two sendings, two replies, a silence and "owed".

**The world:** tools/world-actions/src/beneath.ts (determinationsOf, successesOf with its slot open, stepsOf, docketOf, stancesOf, aboveOf, preparedOf for the prepared cases). Still to add: guides, drafts (tools/world-drafts comes with claude/w13-case-checks), a project with one of each; a line on it in tools/template/README.md. It is in pnpm-workspace.yaml, biome.json, ci.yml, turbo.json. tools/world-stances got `docketOf` and `stepsOf` (two lines; w12-project-journal, w12-projects and w13-case-checks reshape the same file: keep theirs at the merge, with both names).
Fill `registerOwnActs(successesOf(w), ownActsReader(held))` in test/workers/world.ts.

**Contract:** no change. Two gaps reported on docs/engineering/slices/port/owed/w14-action-keeping.md, left as they are: no `successes` handle in the start; `kindNow` doesn't say in whose words `stages` are.
**Notices:** slice/action-keeping has none open. `n5w9a03y0` (on slice/action) is met by `actionsResting`, yours.
**Decisions with tradeoffs:** on that same page. **Questions for Bob:** none.
**App/plane, edge/words, "Must act", canon package-keys (up to date now):** nothing done.
