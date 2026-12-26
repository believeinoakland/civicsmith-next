`slice/case-preparation` with its code whole: a project's owner checks a draft's case, prepares it under a check that holds, and the package follows it until it is signed, ended or void. A prepared case is judged again whenever anything it states may have moved; what can't be told reads `undetermined`, and a void is for good. It gives signing, determinations, litigation holds and withholding what they ask of a held case, and has its items, feeds, rebuild after a copy is put back, words and start. `slice/network` counts the weeks spent preparing a case. The harvest map's wave 13 (§6 items 525, 528, 529).

**Checked.** `pnpm check` of slice/case-preparation, slice/publication, slice/network and slice/restore; `pnpm typecheck` of everything after the merge of `main`. [After slice/case-checks is merged in: slice/case-preparation, app/plane, edge/words, slice/review-copies, tools/world-drafts.] A blind check found five faults (V1 to V5), all mended after it, so the mends were checked by their own tests alone.

**Contract changes.**
- `slice/case-preparation`: prose, and the comments of `HeldState`, `readPrepared`, `recheck`, `heldFindings`, `heldStateOf`. Must act: none.
- `slice/publication` `foreseeEdition`: its comment; it leaves out `case_not_drawn` and opens no transaction. Must act: none.
- `slice/network` `NetworkStart` (asks for `preparations`), `PreparationsWorked` (new), `WorkCounted` (comment). Must act: none; every giver is changed here.

**Mended on the way.** `slice/restore`'s test of a whole copy fails on `main` since pull request 873 (`substrate/time` keeps `deletions_read`, which never leaves): its list names that table now.

**For harvest map §6, technical decisions.** *A void is written by whoever first tells it.* The contract said both that a void is for good and that a read changes nothing; they met where a cause is told by no feed. By canon `4v8k5m` whatever tells a member or the signing package that a case is void writes it first; `heldStateOf` and `preparationsResting`, asked within others' transactions, tell a void only by what lasts, and else `undetermined`. Tradeoff: a determination may say for up to ten minutes, a day in a quiet team, that its finding's check can't be told, before it says void, and reads undetermined either way; and such a case counts as resting on its documents until then, so one can't be limited. *Three readers of weeks for each project, not one* (against the contracts' page; a reading): each package counts its own positions. Tradeoff: three feeds more a project. *The last judging stands right before the recording transaction,* with nothing awaited between. *What can't be read is `not_held` with `undetermined`; what is found to fail is `case_not_ready`.* *`readOwedFile` goes by the files kept at preparing.* *The rebuild leaves a published, unclosed case to the consumer, and outcomes are told again.* The rest, each with its tradeoff, are on docs/engineering/slices/port/owed/w13-case-preparation.md.

**Left open.** Until `slice/success-records` fills `registerDeterminations` of `slice/case-checks`, the program prepares no case, as that contract says: a stand-in would leave a determination out unsaid. `registerPreparationHolds` waits for `slice/litigation-holds`; until then a hold is taken to stand. Not tested here: `heldCasesOf` with a real determination, and `determine` on a held first edition end to end.

**Known faults:** none.

**Questions for Bob:** none.

**Notices met:** n6h98r47s, n1ns85q53, ncq1cdkmv, nd8qpwt1t, n87qzr6va; judged met, with the reasons on the unit's page: n1psj4xka, npg7vb2t8, n7e1g96ge, nx91ycmhc, nnzwed7d9, n94ktr9yw, n457ejwd5, n99pzm20s, ne8n4vd3r; met by slice/case-checks: nrqwadcb6, nq3g8n7s6, nxvmjcb0z, n6538aa8d, njt9s1e25, nh7s4k1g3.

**Open notices it lands past,** on packages it only uses and whose flaws it doesn't touch: [from the last `canon notices --below`; as of 26 December 16:00 the list is below.txt, less 1jgapv and 4jh774.]

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018Bhceer4LJ92To82zpmQx6
