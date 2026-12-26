WAITS: claude/w13-case-checks, joined and with the mend of n0txc87x1 (it waits itself for claude/w10-docket-family on main). Cases: all of packages/slice/case-preparation/test (preparing, holding, signing, resting, expunging); the type-check and tests of app/plane and edge/words.

# w13-case-preparation, both parts

Branch claude/w13-case-preparation at 18f292a86, pushed; no pull request. In it: main at 848, claude/w13-case-checks at 746e7b9d4. What is left: left.md beside this.

**Done.** Every item of slice/case-preparation's contract is bound, nothing is left declared.
- Part 1: tables, states, `stateOf`, checking, preparing, settling, ending, closing, the consumer.
- Part 2: `expungeFromPreparation` and its feed; `preparedFor`, `preparedWithheld`, `recheck`, `lastLook`, `readOwedFile`; `heldFindings`, `heldStateOf`, `heldMovedAfter`, `preparationsResting`, `preparationsWorkedAfter`, `preparedCaseSeen`; readings and rebuild; both kinds of item; the walk of the table of states.
- slice/network: `NetworkStart.worked.preparations`, three feeds a project, one case widened. Its givers: app/plane, tools/world-drafts, and the tests' worlds of slice/review-copies and slice/restore (a line each; else they don't compile).
- edge/words: refusals, four acts, two kinds of item, codes. app/plane: start, package, readings, rebuild, resting reader, readers of weeks, src/prepared.ts.

**Checked.** `pnpm check` of slice/case-preparation (16 cases) and slice/network: their tests pass, the first with case-checks' one-line mend applied and not committed; without it they fail. That command ended red on the type-check of slice/docket-signing and slice/import-keeping: the docket's family isn't in. app/plane: of this unit's lines only `checking` is missing. edge/words: no type error in this unit's lines; its tests can't start yet. The tests of slice/review-copies and slice/restore were type-checked, not run.

**Contract changes.**
- slice/case-preparation: one passage of prose (the order of preparing: judged in one turn, then one transaction). Must act: none.
- slice/network: `NetworkStart` (`preparations`), new `PreparationsWorked`, a comment on `WorkCounted`. Must act: none, all givers are brought into step here.

**Notices.** Met: n6h98r47s, n1ns85q53, nfthv3npe, ncq1cdkmv, nd8qpwt1t, n87qzr6va, n5gadgtdt. Raised on slice/case-checks by part 1: n0txc87x1 (stops the tests), n2w78vzyw, n9fr7r48z.

**Decided,** each with its tradeoff on docs/engineering/slices/port/owed/w13-case-preparation.md. The weightier:
- three readers of weeks and not one, against the contracts' page: each package counts positions by itself. Cost: three feeds more a project.
- `recheck`, `lastLook`: untold is `not_held` with `undetermined`; found to fail is `case_not_ready` with no state.
- the files a text states are kept at preparing, and `readOwedFile` gives no other. Cost: a list more.
- the item for a void check goes by the written void. Cost: up to ten minutes late, a day in a quiet team; the state itself is told at once.
- a member outside the project gets one item a calculation, with no case or project in it.
- a case whose state can't be told inside the transaction that limits a document counts as resting on it. Cost: a limit refused that could have been allowed.
- the rebuild has a published case that was not closed closed by the consumer, and outcomes told again.
- the last judging stands right before the recording transaction, not in it (part 1).
- `contribute` and `activeMember` of the start are unused.

**Not tested here:** that `readOwedFile` never gives the original of a member's own document over a real one. It gives only files listed by `composeCase`, and a digest not listed is refused, which is tested; that no original is listed is slice/case-evidence's promise (`MaterialHere.files`).

**For Bob:** nothing.
