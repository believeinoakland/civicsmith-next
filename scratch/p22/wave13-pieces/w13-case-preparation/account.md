# w13-case-preparation, both parts: done, and the landing waits for claude/w13-case-checks

Branch claude/w13-case-preparation, local at 6b43315b7, **not pushed** (origin has 18f292a86); no pull request. In it: main to 873 (0f8cf2e6e, slice/determinations included) and claude/w13-case-checks at 6bc6539d3. It lands after that branch; what its blind check still changes is merged in first.

**Done.** Every item of slice/case-preparation's contract is bound, nothing is left declared.
- Part 1: tables, states, `stateOf`, checking, preparing, settling, ending, closing, the consumer.
- Part 2: `expungeFromPreparation` and its feed; `preparedFor`, `preparedWithheld`, `recheck`, `lastLook`, `readOwedFile`; `heldFindings`, `heldStateOf`, `heldMovedAfter`, `preparationsResting`, `preparationsWorkedAfter`, `preparedCaseSeen`; readings and rebuild; both kinds of item; the walk of the table of states.
- slice/network: `NetworkStart.worked.preparations`, three feeds a project, one case widened. Its givers: app/plane, tools/world-drafts, and the tests' worlds of slice/review-copies and slice/restore.
- edge/words: refusals, four acts, two kinds of item, codes. app/plane: start, package, readings, rebuild, resting reader, readers of weeks, src/prepared.ts.

**In this last run,** the two branches merged, and:
- slice/case-preparation goes by `CaseFault.unmade` and `CaseMoved.expunged`; its own guess (`isPlaceless`) and its own read of the evidence's feed (`quotesExpunged`) are gone. Whether something was expunged is asked before the commit that clears a text.
- app/plane gives slice/determinations the held cases (`heldCasesOf`), in place of the stand-in that answered none. Both slots of slice/case-checks keep the joiner's fillers that have nothing: `registerDeterminations` is slice/success-records' and `registerOutwardActs` slice/action-dates', neither with code on main. My two copies of these fillers are deleted.
- edge/words: causes are led to `case-checks.cause`; test/read.ts lists `not_held` for slice/determinations (this package has its own words for it); a second listing of slice/case-checks in package.json is out.
- Conflicts settled by hand: compose.ts and own.ts (both sides kept, checking before preparing), pnpm-lock.yaml (made anew by pnpm), tools/world-stances/src/reevaluating.ts (case-checks' version, one starter each for docket, signing and import). This package's tests take `docketSigningOf` from there.

**Checked.** `pnpm check` of slice/case-preparation, slice/network, app/plane and edge/words passes, and Biome on them. On the way: one case of holding.test.ts met the storage timeout under load, passed alone, then in the whole; edge/words failed once on `not_held`, mended. After the last pass one comment line of app/plane's compose.ts was reworded. Dependents are left to ci.

**Contract changes.**
- slice/case-preparation: one passage of prose (the order of preparing: judged in one turn, then one transaction). Must act: none.
- slice/network: `NetworkStart` (`preparations`), new `PreparationsWorked`, a comment on `WorkCounted`. Must act: none.
- `canon merged --dry-run`, slice/case-checks' changes included: the merge would raise no contract notice.

**Notices to close with the pull request.**
- Met here: n6h98r47s, n1ns85q53, ncq1cdkmv, nd8qpwt1t, n87qzr6va (open); nfthv3npe, n5gadgtdt (no longer listed as open).
- Open on slice/case-preparation but for the other two packages (owed/w13-names.md, "Owes"): slice/case-checks nrqwadcb6, n1psj4xka, npg7vb2t8, nq3g8n7s6, nxvmjcb0z, n7e1g96ge, nx91ycmhc, n6538aa8d, nnzwed7d9, n94ktr9yw, njt9s1e25, nh7s4k1g3; slice/case-evidence n457ejwd5, n99pzm20s, ne8n4vd3r. None may stay open with this landing. Not looked into here: whether those units met n1psj4xka, npg7vb2t8, n7e1g96ge, nx91ycmhc, nnzwed7d9, n94ktr9yw, n457ejwd5, n99pzm20s and ne8n4vd3r, which their pages don't name.
- On slice/network: nzga4vztz (a week sealed late). claude/sm-22-c changes src/gather.ts for it, so it is left to that branch; it and this one both change slice/network's contract.ts.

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

**Not tested here:** that a comment's expunging clears a text kept under a hold (slice/case-checks tests that it is told; here only the evidence's is); that `readOwedFile` never gives a real member's original (a digest not listed is refused, which is tested; that none is listed is slice/case-evidence's promise); `heldCasesOf` with a real determination.

**For Bob:** nothing.
