# looks-403: pull request 403 on today's main

Branch `claude/looks-403`, worktree /home/user/looks-403, main at eb30cc030 merged in. Four commits: the merge of `claude/p11-looks`; (g) by itself; main merged in; the page. **Not pushed, no pull request opened.** It waits for no other branch.

## Done
- (a) After the merge the diff to main named the branch's 38 files and no other. Now it names 36: with (g), `slice/registers` `src/filter.ts` and `src/tables.ts` are main's again. Conflicts were in imports (compose.ts, filter.ts) and in words (registers' CLAUDE.md and contract.ts), where both sides were kept.
- (b) `LOOKS_PACKAGE` is first in the forgetters given to `startWithholding`. app/plane registers `forgetLookWords` with withholding's handle straight after that start, before file safety starts. Nothing can be expunged earlier: withholding throws while a named forgetter is missing.
- (c) A typecheck of all packages passed right after the merge. Nothing written since 403 reads a look's address or a reference's words without allowing for `null`. The feed's renamed position and the rung `terminal` are main's. No code changed for (c).
- (d) The words say no more than 5d3t3q: a capture's address and a passage's place stay.
- (g) `sourceOf` names no source for `register` or `follow`. `slice/registers` has no `counted`, no `filterDigest` and no call of `forgetLookWords`; its hold is asked of the import's own bundle, as on main. That every file asked for is logged (sygewt) came whole. `told` in looks' src/rows.ts lost its branch for an act, which nothing reaches now.
- (f) docs/engineering/slices/port/owed/looks-403.md stands in place of p11-looks.md.

## Tests
- `pnpm check` passed on: slice/looks with slice/registers (final code); slice/steps with app/plane; edge/words with ui/find and ui/intake. The page and the merge of main came after; that merge brought one CLAUDE.md of slice/filings into packages, so nothing was run again. Biome is clean on the changed packages.
- looks: the case "the address asked of a register goes with the import" is now "an address taken from a document goes with it, cut back before or not; one asked for an import or a follow stays when that act goes". The proof that a cut address still goes with its source moved to a document's link.
- registers: the case of an expunged import now says that the log is the same before and after, the number asked for in it.

## Contract changes (canon merged --dry-run: no contract notice)
- slice/looks: new `forgetLookWords`, `AddressSeen` and the rule "what is taken from a source"; `SubjectSeen` and `ResultSeen` may read an address as `null`, with `withheld`. Comments alone: LOOKS_PACKAGE, UnderAct, UnderLink, ReferenceSubject, Look, registerAuthority, carryLook, cutLookAddress, WordsItem, FrontierLooked. Users of the changed shapes: edge/words, ui/find, ui/intake, slice/steps, all in step.
- slice/registers `expungeRegisterWords`, comment alone: the addresses asked of the register stay in the log. One citation (rrsk3k) has its present title.
- slice/steps `StepLook`, comment alone.

## Notices, for whoever lands it (`canon notices-done <id>,... --by <number>`)
- Met here: `njkw330j4` (slice/looks); `neef2n7at` (slice/registers `planImport`, row 8 of faults-now.md).
- slice/looks, read, nothing asked of the code: `nj5mye2b5` (the code does what 5d3t3q now says), `n2mks7crd`, `n6c1xqkwh`, and `npn44n0kg` (7senfn; "register" is among the authorities already).
- Stay open: `n5xgxk5p4` (its first point is held, its second is wave 9's); the others on slice/registers (wave 9); `nddaazns5` on slice/steps, which I read and which asks nothing of the comment changed here.
- faults-now.md, rows 6 and 8, are mended by this; I did not edit that file.

## Technical decisions
- `forgetLookWords` given an act's id is not refused: it removes nothing and keeps the id among the forgotten. Tradeoff: a wrong caller isn't told; the contract says that nothing calls it for an act.
- A count or an import still under way when its import is expunged is ended first, and that look is logged with its address, as (g) wants. Tradeoff: one more row naming what was asked.
- The decisions (a) to (n) in 403's description hold, but for (h), (k) and (l), and in (a) the words on an import.

## Questions for Bob
None new; `qm0f8pp6d` and `qny0exanm` cover what is held.
