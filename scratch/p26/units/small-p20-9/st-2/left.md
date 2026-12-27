# st-2: waits to land with claude/w12-project-stances
claude/st-2 is at 6ffa40cbe, pushed, with origin/main merged in to 848 (849 is documents alone). No pull request of its own.
Next worker, on claude/w12-project-stances, once claude/w11-reevaluation is on main: merge claude/st-2 in (it merges without a conflict as of now), then origin/main; use pr.md of p18/wave12-pieces/w12-project-stances as the description and mend its NEXT WORKER lines and DATE.
Done in this landing: conflicts in app/plane own.ts and edge/words; doubled words for `moved` and the fact `act` made one each; edge/words' lists know FlagEventSeen, FlagLookSeen and `moved` of two packages; n2j59wvms mended (bringStances).
Checks passed: whole typecheck; slice/project-stances, slice/question-keeping, slice/inquiry, app/plane, edge/words.
Not run again: slice/question-reading, unchanged by the merge.
