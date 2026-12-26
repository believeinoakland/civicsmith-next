# w12-project-stances: landing (written 26 December, about 08:10 UTC)

Pushed on claude/w12-project-stances at 84f009b6c, with origin/main merged in to 858 (which is claude/w11-reevaluation); worktree /home/user/w12-project-stances. No pull request is open. claude/st-1 and claude/st-2 are in it.

## Done in this round
- `signing` is given to startReevaluation in tools/world-stances and in slice/project-stances' own test world; app/plane gave it already. `renditions` is an empty stand-in in both, since nothing is filed or signed there: a world above that files or signs in the docket has to start slice/renditions, which needs a forgetter in tools/world.
- src/items.ts asks no more whether an edition was deleted (`EditionStanding.deletedBy` went with 850).
- edge/words: `refusal.fact.act` is "Act", as claude/w11-reevaluation settled it last.
- `pnpm check` of slice/project-stances, slice/reevaluation, app/plane, edge/words passed (one case of app/plane at a second run: storage timeout under load). After it came 124f06604 of claude/w11-reevaluation, whose tests of slice/reevaluation were not run again here; the whole tree typechecks with it, and app/plane passed with it.
- The fault that st-1/left.md held the landing for (askStanceWords by the purged document) and n2j59wvms are mended by claude/st-2.
- `canon package-keys --check` is right; `canon merged --dry-run` raises the four that pr.md names.

## Left
1. Only if main moved past 858: merge origin/main in; `pnpm install`; typecheck; check only what both sides changed; push.
2. Ask `canon notices --below slice/question-keeping,slice/question-reading,slice/project-stances,slice/project-journal,slice/inquiry,app/plane,edge/words` once more, and add to pr.md what is newer than 08:00 UTC of 26 December: every one of the 33 open then is in it.
3. Open the pull request with pr.md as its description; mend DATE. n0jrss1sq, nqmnfy0rr and nhz76abt1 are closed already, so it doesn't name them to close.
4. Tell the writers of claude/w12-project-journal and claude/w12-projects of owed/st-1.md and owed/st-2.md, which no notice reaches.
