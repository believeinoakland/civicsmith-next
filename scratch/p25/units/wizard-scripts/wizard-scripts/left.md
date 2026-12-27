# wizard-scripts: for the writer of part 2 (part 1 is written, committed and pushed)

Tool: `/tmp/claude-0/s/434858177031/scratchpad/p19/wizard-scripts/wizard-scripts/c <canon command>` runs the canon in the worktree.

## Built (packages/slice/wizard-scripts)
- `contract.ts` whole (43 KB). Part 1's items are bound; part 2's are `export declare const`: WIZARD_SCRIPTS_READINGS, wizardScriptsRebuild, shareScript, takeInScript, approveScript, finishWizard, timesFinished, SCRIPT_WORK, askForScript, proposeScript, openScriptProposals, acceptScriptProposal, setAsideScriptProposal, expungeScriptWords, scriptWordsExpungedUnderHold, SCRIPT_ITEMS. Bind each; none may stay `declare`.
- `src/`: values (bounds, parsers), tables, declare, state (ways to rows), standing (`restand`), judge (faults, `cleaned`, `within`, `usable`, `drafted`), acts (`Act` = judge + standing; `note`, `write`, `digestOf` are for you too), reads, start.
- `test/workers/scripts.cases.ts`, 9 cases, all pass; `world.ts` gives the interface's screens, acts and library, which a case may change.

## What you must know
- Tables laid out: version, body, act, reason (append-only), standing (derived), finished (mutable, unused as yet: wizard, times). Yours to add: proposals and their texts, under_hold. The branch is unmerged, so step 1 of a table may still be changed.
- `VERSION.how` already takes `taken_in` (`of_name` the team) and `proposed`; `write` maps them to their acts, and `restand` handles `approved`, `retired`, `text_expunged`. For an expunging of every version, note one `text_expunged` act for each version (`restand` compares the act's version with the one in use).
- `standing.used_by` is who put the version in use: for the item.
- `finishWizard`: `state.transact(null, ...)`, so that the store's own attribution names the package and not the member. Its weight is on the ground `observation`; no dry run. It needs a script in use, or an id of `LibraryReader`.
- `approveScript`, `shareScript` have `SCRIPT_TARGET`, so the case on `needs` gains two rows. The states' walk (case 3) is still to gain `awaiting`: awaiting -> draft, awaiting -> retired -> approved -> draft, text of the one in use removed -> draft.
- `takeInScript` finds one already held by the text of those awaiting, worked out when asked: keep no digest of the file (item 925). `shareScript` leaves out trips to the team's own scripts, is `reasoned` with `effectOutside: true`; its file has at most SCRIPT_LIMITS.file characters.
- `proposeScript`: `ActsReader` is asked for no other class than a member's (`offered` gives the assistant no act), so there judge screens and words alone.
- `start.ts` gives the producer to `kernel/notice`; the test world binds `own.work([])` and `own.items([])`: give them SCRIPT_WORK and SCRIPT_ITEMS.
- `ScriptItemCode`'s `broken_since_unknown` is the `why` of `raised.at: null`.
- app/plane: `screens` from the keys `screen.<id>.title` of edge/words (one place there, not a second list; see that the ids match ui's, sub-screens too), `acts: (ctx) => offered(ops, ctx)`, `library: () => []` until ui/wizards ships its scripts, `team`, authority's readers, `scriptWordsExpungedUnderHold` to the package that keeps the holds, the rebuild and readings to export and restore.
- edge/words: 10 ops of part 1 and yours, the codes, the item, and the fact `step` (a number, counted from 1) if it has no word yet.
- Fold as the task says; then `canon package-keys` (CLAUDE.md has the markers, empty). Also for the canon: the acts of `1zf3sf` (see the unit's page).
- The page: docs/engineering/slices/port/owed/wizard-scripts.md; bring "In work" up to date.

## Contract changes to others, notices
None. The package has no canon entry yet, so it has no notice; run `canon notices --below` once it is folded.

## Decisions, with tradeoffs
1. A revision never adds a screen or act, nor repeats one more often than recorded: that would be the editor by hand. Tradeoff: a new step means recording again onto the script.
2. No version is written with a fault but missing words. Tradeoff: a copy of a script whose side trip is gone is refused until the original is revised.
3. "Tells a member what to conclude" is judged by structure: a draft beside an act above `reversible`, or beside none. Tradeoff: some acts are `reasoned` only because nobody assigned a rung (bw2r6f), and take no draft either.
4. Broken is worked out at each read. Tradeoff: no instant since when.
5. A gone side trip breaks nothing (`tripsGone`). Tradeoff: the guide has to leave it out.
6. Retiring is taken back by using a version. Tradeoff: a wordless draft retired is gone on with by a copy.
7. A list's position is the last script's id, unsealed: no script is hidden from a member.
8. `shareScript` is beyond the task's list: without it no file exists that `takeInScript` could take. It records the giving, as slice/guides does. Tradeoff: one more act; the coordinator may drop it.
9. Civicsmith's scripts are copied from the text the interface sends, with the digest of that text: a member could send another, and it would only read as changed.

## Possible questions
Technical, on 3f44sq: is point 3 enough? Recommended: yes, no word check. None for Bob.
Part 2 is done: see account.md.
