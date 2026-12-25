# fc-match-reasons: what is left to land it

Branch claude/fc-match-reasons is pushed, clean, on fbf554bca; main is NOT merged in yet. No pull request yet.

WAITS FOR
1. Pull request 680 (claude/w5-sources, auto-merge on, ci under way since 13:45 UTC): it changes three of the same files, edge/words/src/words/refusals.ts, intake/capture/contract.ts and intake/withholding/contract.ts. 676 has merged.
2. The coordinator's decision on n0bhe129h, which this branch widens (see "Known fault" in pr.md): land with it open, or mend kernel/record changeState and the rest first.

DONE by the landing worker
- n07n6945f mended here (kernel/record `expungeableUnseen`; `cutReviewed` without `isSeen`; comments; a case in kernel/record's cut.cases.ts). `pnpm check` of kernel/record, intake/review and intake/withholding passed after it. Don't run them again unless the merge changes them.
- The question for Bob is raised: qrfn5ddzx. Don't raise it again.
- pr.md in this folder is the description, with two places in <...> to fill in. The notices on the packages changed here were read in full; those on packages only used were searched for what this branch changes (addresses, matches, reasons), not read through: allnotices.txt holds them all.

THEN
1. `git merge origin/main`. Known conflict: packages/slice/registers/contract.ts, the comment of `expungeRegisterWords`. Keep main's sentence on the addresses in the log of looks, and this branch's "nor is a web address and nothing more". The rest merged by itself before 680. Then look for `beginsWithAddress` in packages (680 may use it) and for new words that say a reason "begins with" an address.
2. `pnpm check` only of packages both sides changed: edge/words and slice/registers, with what 680 adds (intake/capture and intake/withholding, perhaps intake/review). `pnpm typecheck`, as there was a conflict.
3. `canon package-keys --check --since origin/main` (it named slice/assistant and slice/filings, only because the branch is behind main), `canon merged --dry-run` (no notice raised before the merge), and `canon notices --below intake/capture,intake/review,intake/withholding,edge/words,kernel/provenance,kernel/record,slice/registers`, compared with below.txt.
4. Push, open the pull request with pr.md, unsubscribe from it, and stop: the workflow merges. The coordinator closes n41zqmz2g and n07n6945f.

## Decided by the coordinator, 25 December 2026

It doesn't land while it widens `n0bhe129h` (Bob, item 525: no known fault). The mend is small: a reason that is an address and nothing more once its spaces are taken out is refused as one is that has none, wherever this branch refuses an address (a reason with any other word stays accepted), and the reason of a match is cut by the same reading. One case. `qrfn5ddzx` stays true or is said to have changed on the page. Close `n0bhe129h` with the pull request if nothing of it is left.
