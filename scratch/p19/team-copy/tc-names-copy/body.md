The words that may name who gave something now leave in a complete copy, locked with the parts of the members who may read them (pull request 761 brought the last of them). The copy still said that it leaves them out. Now it says what is true: whatever nobody locked in time stays out, about a source or about who gave something. It is the last of the four units of `docs/engineering/slices/port/owed/tc-names-contracts.md` (harvest map §6 items 556, 736, 737, 753 and 767).

## What it does

- `slice/export`: `giver_words` leaves the complete list of `COPY_LACKS` (`src/lacks.ts`). The code stays, for the reduced list and for copies made before. The contract's words follow. Ten citations of `vkn739` take its new title.
- `slice/restore`: its contract says that these words come back locked, in the parts, and why their tables come back empty.
- `edge/words`: every sentence on asking for, signing for, beginning, locking and opening a copy names these words beside what is held of the sources; so do the refusal `sources_unready`, what a reduced copy leaves out, and the two sentences shown where such words aren't here after a move.

What was built otherwise than the page of the contracts is in `docs/engineering/slices/port/owed/tc-names-copy.md`: four sentences of `edge/words` that the page doesn't list.

## How it was checked

- `pnpm check` of the three packages passed on the branch.
- Another worker read it blind against `5871np`, `j69h1r` and the contract of `slice/export`. Its three findings, all on sentences, are mended; `pnpm check packages/edge/words` passed after that. Those mends had no second blind reading.
- Main was merged in without a conflict. Both sides had changed `edge/words`, so its check was run once more, and passed.
- After the builder's run, doubled spaces were taken out of one comment in the contract of `slice/restore`; its tests weren't run again for that, and `ci` runs them.
- No test was added: one value of a list and sentences changed.

## Contract changes, and who must act

- `slice/export` `LacksCode`, `TeamCopyKind`, `beginExport`, `completeExport`, `ExportBegunCode`: comments alone. The value of `COPY_LACKS` has one code fewer for a complete copy. Nobody must act.
- `slice/restore` `NotCarried`: its comment alone. Nobody must act.

`canon merged --dry-run` says that the merge raises no contract notice.

## Technical decisions, for harvest map §6

**What a copy says of the words that may name who gave something** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `slice/export`, `slice/restore` and `edge/words`, for items 753 and 767. (1) A complete copy no longer lists these words among what it leaves out; `sources_unlocked` covers them, and is said of every complete copy, whether or not anything stayed out. *Tradeoff:* nobody but the members concerned can tell from it whether it was something of a source or such words. (2) The code `giver_words` stays, for a reduced copy and for a complete one made before. *Tradeoff:* a code that no new complete copy gives must go on being worded. (3) Four sentences beyond the page were changed too (`complete_begun`, `sources_unready`, `screen.team.copy-lacks`, `lacks.reduced`), since each would have named only a part of what is locked or left out. *Tradeoff:* claude/tc-program writes the last one anew. (4) "Words that may name who gave something" means what `5871np` lists. The name of whoever told a member something, in that member's own account, isn't among them and travels open in both kinds, as Bob agreed (item 774 (a)); the sentences don't say so. *Tradeoff:* a reader of the sentence alone could think that this name stays out of a reduced copy too.

Nothing to fold.

## Left open

- claude/tc-program puts a sentence for each `LacksCode` in the place of `lacks.reduced`, and lets a complete copy be taken. Until then none can be.

Known faults of this branch: none.

## Notices

Closed by this pull request: @OWN@. What items 769 (b) and (d) and 774 (a) added to them was built so already and asks nothing more of these two packages.

Met and landed past. Each is on a package that the three only use, and on a matter that this branch, which changes what a copy says of itself, doesn't touch:
@PAST@

Questions raised for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
