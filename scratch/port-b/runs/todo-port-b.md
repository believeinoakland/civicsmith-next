# Port B #1 (units E, G, H only; it governs over todo-p22.md for these)
- 26 December 2026: taken over from claude/p22-scratch. Worktrees /home/user/sm-22-<x>, made by tree-new.sh.
- Order: E and g1 side by side; g2 once slice/determinations is on main; H lands last, when no other landing waits.
- Bob's private rules are not on this machine (check.sh, F): told to Arch.
- 14:35 started small-p22-e, small-p22-g1. Then small-p22-h-first: builds and checks H, does NOT land; later `python3 land.py small-p22-h fl22-h land`.
- H built and checked, d52fc68cd, waits to land. PR 869 opened
- 869 = g1: auto-merge turned off; waits for 868 to merge and a blind read of 90176bccc, 4024e3c8e
