# flb2-r5: what is left to land it
Waits for pull request 913 (claude/sm-b2-c2, auto-merge on): both change packages/edge/words/src/words/screens.ts. 914, the unit beneath, is on main.
State: branch pushed at 3cb168028 (3eeea9493 plus a contract comment on NoteCode business_days_open and a line in the page). origin/main NOT merged in; a trial merge had no conflict. No pull request yet.
Done: open pull requests read (913 alone overlaps); notices read; `canon merged --dry-run` gives one notice, on slice/action-dates; package-keys --check was clean; question qp61ywgwg raised on 687gyk (don't raise it again).
To do, once 913 is on main:
1. git merge origin/main in (once). `canon package-keys --check --since origin/main`; write and commit what it names.
2. `pnpm check packages/found/civil-time` (its contract comment changed, not checked since), edge/words and ui/subjects (both sides changed), and found/jurisdictions only if main changed it. Typecheck only after conflicts.
3. Push. Run `canon notices --below found/jurisdictions,found/civil-time,edge/words,ui/subjects`; bring "Left open" of description.md into line (nh596912c and nh1gf1m87 may be closed by 913).
4. In description.md (this folder) replace the line CHECKS with what step 2 gave; open the pull request with it by gh api, title from the task; unsubscribe at once. No auto-merge.
account.md here is the builder's first account; what the verifier's findings changed since is in description.md and in the unit's page, which govern.
