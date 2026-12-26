w9-import-lens: slice/import-lens has its own code, cut out above slice/import. Finished and committed on claude/w9-import-lens (worktree /home/user/w9-import-lens), not pushed, no pull request opened. 811, on which it stands, is merged, and origin/main (814) is merged in here without conflict: nothing to wait for.

DONE
- slice/import-lens: weighing, the applied statements, reruns and pairings, expungeAppliedWords with its feed, their tables, words for a model, tests and worlds, moved from slice/import (git mv for weighing.ts, rerunning.ts, weighing.cases.ts). Contract bound from its paper, which has left splits/contracts.
- slice/import: `ImportHold`, `registerWrittenOn`, `WrittenOnEdition`, `ImportSlotFilled`; startImport answers `{ importing, within }` and no longer takes bias, position, subjectNamed. An edition is expunged in one transaction: its own words and rows, the lens's by the slot, then removeEdition; any refusal undoes all; with the slot empty the act throws and nothing goes.
- app/plane: startImportLens after startImport, its package and readings. No handle of the lens is kept, since nothing takes one yet. registerProjects stays unfilled until wave 12; the contract says so.
- edge/words: codes/slice-import-lens.ts with the vocabulary "import-lens"; `text_malformed` of both packages now has REASON_TEXT_MALFORMED.
- docs: owed/w9-import-lens.md; slice-import.ts on paper keeps only what comes with import-arrivals; CLAUDE.md of both packages.
- Sizes: slice/import-lens 27,628 bytes; slice/import 96,414 (was 116,177): under 100,000, over 90,000 until import-arrivals takes its items.

CHECKS
- `pnpm check` passed for slice/import-lens, slice/import, app/plane, edge/words. The first run of the last two failed on one entry I had put in edge/words' test/unmet-types.ts; mended, and edge/words then passed. The whole was type-checked, once before the last touches to comments and that list and once more after main was merged in. biome is clean. `canon package-keys --check`: both lists are right. `canon merged --dry-run`: the merge would raise no contract notice.

CONTRACT CHANGES AND THEIR USERS
- slice/import: the lens's items left, users take them from slice/import-lens already. `ImportStart`, `startImport`: app/plane alone, in step. `TextMalformed` is said of one more cause (below). New: the four items above.
- slice/import-lens against its paper: `registerProjects` says that nobody fills it yet; `startImportLens` that the slot is filled once a package offers the reader; `expungeAppliedWords` that its reason may not begin with a web address. `ImportLens` is a handle of its own. slice/projects uses types only and type-checks unchanged.
- Must act: none, for both.

NOTICES to close with a glance by this pull request, all of the fold that divided the keys: n0z3rwbpw, n12q8j724, n6srfds31, n97se6fr0, ncxyk72p9, ng7phh881, nhmj5kf30, njy56kr6e, nkxhexw07, nnhaf0y08, np81abxry, npq4f5jpw, nt61wfkrj. None is open on slice/import any more. `canon notices --below` for the four packages lists 52 others, on packages beneath them that this unit doesn't change (tool/case-checker, slice/case-judging, slice/case-facts, slice/publication, slice/docket, slice/registers, slice/filings and more; app/plane and edge/words rest on every package). I did not read them: whoever lands this must see whether any asks something of the code used here.

FLAW MENDED
- readRerun threw where its edition was expunged while the signed text was being read. It asks for the rerun and the edition again after the wait. A test shows it; without the mend that test fails.

DECIDED
- A reason that nothing can cut later but with the whole edition is refused where it begins with a web address: the reasons of the three expungings and of fileMaterials (pv4be6, item 790). Three of the four are in slice/import, which 811 left without it. Tradeoff: a word before the link in four more places. All other reasons here can be expunged, and are taken.
- The lens's tests keep editions through slice/import-keeping and not by bringing a case in, so the arrivals unit has nothing to change there. Tradeoff: about 45 lines of the world repeat what import-keeping's own world does.
- slice/import's tests put a stand-in in the slot, since it may not rest on the package above; that the real rows go with an edition is proved in the lens's tests.
- Plumbing (outcome, values, shapes, positions, state) is written in both (item 595).

TESTS
- Moved with what they prove. New: the slot (empty, refusing, filled twice, accepted), the race above, an assertion that a reason beginning with a web address is refused for expungeImported, fileMaterials and expungeAppliedWords (expungeDocketEntry shares the first one's code and has none of its own); and that no act of the lens is done without a session, moved from slice/import's list, with expungeAppliedWords added. That an unreadable text is told apart from a failing bucket is now shown for importedDocument in slice/import, and for weighing and reruns in the lens.

FOR THE NEXT UNIT (import-arrivals)
- It takes the same ImportHold; adds registerCaseWatched and makes ImportSlotFilled speak of two slots (the paper has the words); expungeDocketEntry must take `reasonKept` of src/values.ts along.

QUESTIONS FOR BOB: none.
