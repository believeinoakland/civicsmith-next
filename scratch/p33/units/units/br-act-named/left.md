## Left (resume here once pull request 1253 is on origin/main)

1. Fetch, merge origin/main in. Look at edge/words screens.ts and ui/subjects.
2. ui/subjects: `eventSaid` (src/timeline-page.ts) has kind, day, first who took part; add what it concerned (not the page's own subject), the other party and the larger event, by `names.entity`; see that the events' concerns are among the ids asked for. `eventNamed` of standard.ts and calculation-draw.ts (the latter with `names: null`) go through it. ui/matter's words can serve: screen.matter.concerning, concerned-untold, with-party, within-event, and-more; `whichEvent` in ui/matter/src/things.ts is the pattern. Then take "Left of A" out of act-named.md, and the line in body.md.
3. One `pnpm check`, in the background, no limit under half an hour: found/rule-questions slice/determinations slice/filings slice/action-keeping slice/success-records ui/matter ui/subjects edge/words, and what the merge made anew and this unit changes. New tests not run yet: found/rule-questions acts.test.ts, slice/determinations named.cases.ts, ui/matter matter.test.ts ("an act is told by what it concerned").
4. biome on changed files, `canon package-keys --check --since origin/main`, push, pull request with body.md (ready, no auto-merge, unsubscribe).

`casesAccepted` of app/plane (src/prepared.ts): read, type-checked, tested by nothing until B.
