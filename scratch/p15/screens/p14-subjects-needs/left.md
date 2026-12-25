# p14-subjects-needs: what is left

Waits to land behind pull request 469 (claude/w1-405, open, ci passed 24 Dec). The others open (396, 400, 401, 403, 405, 406, 407, 410) are taken as left open on purpose: all from the morning, nothing done on them here.

State: branch claude/p14-subjects-needs at 62404464, clean, pushed. origin/main is NOT merged in yet (it stands still for 469). `git merge-tree` with main at 5c0096dd showed no conflict, and main changed nothing in substrate/entities or edge/words since the branch began. 469 touches neither package's shared files (it changes edge/words, found/, intake/acquisition).

Next worker, once 469 is merged:
1. `git merge origin/main`; both sides change no package in common, so no package check is due unless there is a conflict.
2. `canon notices --below substrate/entities` again (it exited 0 before the merge), and `canon merged --dry-run` (no notice raised before the merge).
3. Push; open the pull request with the description ready in pr.md beside this file, title "A directory of the people, bodies and offices the record holds, by kind, newest or by name"; unsubscribe from its notices. Don't merge or turn on auto-merge.

Known faults: none. Question for Bob: qsxxe19zt, already raised; don't raise it again.

The unit's account is account.md here, as amended by the task text: A1 and V1 are fixed, and qsxxe19zt is raised.
