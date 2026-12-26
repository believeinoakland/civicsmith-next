# w13-case-evidence: landing (26 December, 04:05 UTC)

Pushed at 5e59ae48f. No pull request is open: the branch holds claude/w12-project-stances and claude/w11-reevaluation (merged in as they were earlier), and neither is on main. No open pull request changes its files (407 and 410 are open on purpose).

## Done by the lander, after the blind check: the coordinator reads these two commits before the merge
`git diff 0cdfbf774..5e59ae48f`: the four flaws the unit had raised are mended, since they let promises of its contract fail and no job held the packages. n344h1a9j (slice/content observationFile), n6pntc9rk and nn4vka7ja (substrate/analysis), nw38hr10m (intake/sources daysGiven). tools/world: analysis reads captures through intake/file-safety, and slice-inquiry gives EVT to the question family.
account.md still says that V2, V9, V10 and A1 stand in part: no longer true. Correction to V10: no set can name an entity (freezeSet refuses one).
pnpm check passed: slice/content, intake/sources, substrate/analysis, slice/case-evidence; the whole tree typechecks; key lists right; `canon merged --dry-run` raises nothing.

## Left, once claude/w12-project-stances is on main
1. Merge origin/main in once (nothing conflicts by merge-tree, but pnpm-lock.yaml may), `pnpm install`, check only what both sides changed (stances' last commits change the contracts of slice/project-stances, slice/project-journal and slice/inquiry), `canon package-keys --check --since origin/main`, push.
2. `canon notices --below slice/case-evidence,slice/content,intake/sources,substrate/analysis,app/plane,edge/words`. Their texts of 03:40 are in all-notices.txt. Read: those of the packages of a case, content, analysis, sources, datasets, question-keeping, contradiction, inquiry. Seen by title or in part alone: docket, registers, filings, determinations, network, public-read. Read those and the new ones, and name each by its id in pr.md.
3. Open the pull request with pr.md as its description, its three NEXT WORKER notes and DATE mended. Unsubscribe from its notices at once.
