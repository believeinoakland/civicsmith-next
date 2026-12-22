# `slice/operations`: report on the contract

22 December 2026, branch `claude/contract-operations`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/slice/operations` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its 14 keys generated, root reference, lockfile). `contract.ts` is written with `declare` items and no `src/`: watches, named requests and sweeps; what a look found, in two steps around the safety check; stopping, taking over, history; the pause and the due list; proposals; unwatched sources; six slots; the feed of news; eight kinds of item. The notes are `operations.md`: 28 things a member would meet, 14 choices, what others must change, 8 technical questions.

**The brief and what was found.** The task speaks of the package's `CLAUDE.md` and `contract.ts` as existing, and its steps 3 and 4 of an implementation and tests; "contract only" and "run no test" govern.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). Of the old test files, only the names of `monitoring`'s tests were read (the first nine of each of its 19 files), not their bodies; `link-sweep`'s seven files were not opened, and what is said of them comes from its requirements. For the build:
- carry over: the removal window and what clears it; a move compared at its target; which frequency governs, and the quiet steps; settings appended and never edited; an ended address neither due nor listed as owed; request fallbacks in order; the matcher over pathological terms; scope at a `/`; one hop; the budget with listing pages counted; an address filed before; anomaly and silence at 3 and 4 runs; ratifying as owner and as member; a claim across a cut run; a held-back look never a failure;
- drop: refusal numbers and sentences, declared ops, relays, the gathering file and its one writer, epochs, the docket, action clocks, Drive shell lists, counters;
- new: every answer with another project's watch, request or sweep of the same address present and absent, equal field by field; new bytes held, cleared, refused and withdrawn between the two steps; a pause in the middle of a run; a member leaving in the middle of one; an expunging with watches in three projects; each slot unfilled and unreadable.

**Checked.** `turbo run typecheck` on the package passes, and `biome check` is clean on it. The titles of the 120 entries cited were written from the canon as it stands. No other package was changed.

**Contract changes elsewhere.** None made. Asked for in `operations.md`. Four block the build: `intake/capture` (a standing order's formats; how many documents wait; a document's address without sight), `intake/acquisition` (how a document is watched, for the scheduler), a reader of listing pages in `found/html-capture`, and `kernel/authority` (whether a project is active). `claude/below6` is changing the first two, so it could take them.

**Notices.** The package has none open.

**Decisions.** The 14 choices, and points 11 to 28 of `operations.md`. The three that most deserve a second look: each project has a watch of its own on an address, against the letter of `j323sj` (T1); any member who sees an act may stop it (T3); an expunging stops other projects' watches.

**Questions.** T1 to T8, all technical. None new for Bob.

**Provisional,** as told: who takes over a sweep (`zk9t2b`, question `qwt7vb1b2`); sites with no https (`f79d4s`, `qepzek48a`); a file no scanner can clear (`57ccjg`, `qt5nee3gx`); and `2kmeh7` and `kgdkx4`, provisional in the canon. A withheld source's grade is not touched.

**Not read.** The old sources but for the heads of `named-requests`, `link-sweep`'s schema and matcher; old `following`'s requirements only where they meet this package. Of the contracts it rests on, the parts used here. Of the entries cited, those the package implements were read whole; some others by title alone.

**For the blind check, where a fault is likeliest:** anything by which a call could learn of another project's act (`Watch.schedule`, `failing`, the archive item, which rests on fetch's count over every act, `proposedWatches`, `already_held`); `checkNow` under an act that does not run; the two steps where a verdict is withdrawn; what a look sets on two versions at once; `takeOverAct` on a sweep whose project has no active owner.
