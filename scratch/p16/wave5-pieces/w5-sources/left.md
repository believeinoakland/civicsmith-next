# w5-sources: what is left of the landing (25 December, 13:45 UTC)

Waits for pull request 676 (claude/w5-publication), which changes the same files: packages/app/plane/src/{compose,own}.ts, packages/edge/words/src/words/{codes/index,refusals}.ts, packages/edge/words/test/{read,unmet-types}.ts, packages/slice/docket/contract.ts, pnpm-lock.yaml. Its `ci` failed at 76102ce9d (share 3, tests of slice/public-read), so it needs a mend first. A trial merge with its head and with main had no conflict.

Done: the question for Bob is raised (qk9pwfqd5); of the 122 notices below the packages, read whole: those of inbox, sources, capture, review, kernel/record, kernel/provenance, substrate/time and found/formats; of the rest only the subjects, and a search found none that names intake/sources or intake/inbox (texts in n/). None seen bears on the branch; the wrong comments in slice/docket and slice/case-drafts (H3-9) mended here; `canon merged --dry-run` raises none; pushed. The account (account.md) holds; the description is written in pr.md beside this.

Left, once 676 has merged:
1. Merge origin/main in; `pnpm install` for the lock file.
2. `pnpm check` of app/plane, edge/words and slice/docket (changed by both). slice/docket and slice/case-drafts changed here in comments alone.
3. `canon package-keys --check --since origin/main`: now names only slice/assistant, whose list main has already brought up to date; it should pass after the merge.
4. `canon merged --dry-run`, and `canon notices --below app/plane,edge/words,intake/capture,intake/file-safety,intake/inbox,intake/sources,intake/withholding,slice/case-drafts,slice/docket,ui/intake` (the tools have no entry, and naming one makes the command fail). Bring the lists in pr.md up to date: slice/publication's ids closed by 676 go, new ones come.
5. Fill MERGE-LINE in pr.md, push, open the pull request with `gh api`, unsubscribe from its notices.
