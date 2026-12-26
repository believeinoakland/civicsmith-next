# claude/w11-reevaluation at d38c628a0 (pushed): ready but for 850 on main
Main merged in up to 854/855, with 850 at ecbb34738 (its ci failed: share 2, slice/citing, three cases that answer `question_moved`). No pull request yet. The mends of 50ecd77a3 were read by their author alone.
Done: key lists clean; `canon merged --dry-run` asks nothing of this unit; the 76 notices below read once, none bears on the branch; 407 and 410 are the only other pull requests.
Left, once 850 is merged:
1. Merge origin/main in. `pnpm check` only app/plane and edge/words if that merge changes their files; else ci runs them.
2. `canon package-keys --check --since origin/main`; `canon notices --below packages/slice/reevaluation,packages/app/plane,packages/edge/words > notices.txt` in this folder; read only ids not in notices.txt as it was; then `python3 -I fill.py <this folder>` writes pr-body-filled.md from pr-body.md.
3. Push, open the pull request with pr-body-filled.md and the title given in the task ("slice/reevaluation has its code: what moved under a finding, and who looked again"), unsubscribe. Don't merge.
For the coordinator's records, not on the branch: rows 148, 161, 203 of OWED.md and rows 128, 390 of faults-now.md are met by this unit.
