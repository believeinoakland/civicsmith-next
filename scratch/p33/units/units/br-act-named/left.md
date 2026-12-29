## Left (resume here once pull request 1253 is on origin/main; it was open on 29 December, evening)

Both readings are done, their mends typechecked (found/rule-questions, ui/matter) and pushed; no test has run on them.

1. Fetch, merge origin/main in. Look at edge/words screens.ts and ui/subjects.
2. ui/subjects: `eventSaid` (src/timeline-page.ts) has kind, day, first who took part; add what it concerned (not the page's own subject), the other party and the larger event, by `names.entity`; see that the events' concerns are among the ids asked for. `eventNamed` of standard.ts and calculation-draw.ts (the latter with `names: null`) go through it. ui/matter's words can serve: screen.matter.concerning, concerned-untold, with-party, within-event, and-more; `whichEvent` in ui/matter/src/things.ts is the pattern. Then take "Left of A" out of act-named.md, and "`ui/subjects` doesn't yet" out of body.md.
3. One `pnpm check`, in the background, no limit under half an hour: found/rule-questions slice/determinations slice/filings slice/action-keeping slice/success-records (alone at its turn) ui/matter ui/subjects edge/words, and what the merge made anew and this unit changes. Not run yet: acts.test.ts, named.cases.ts, matter.test.ts ("an act is told by what it concerned").
4. biome on changed files, `canon package-keys --check --since origin/main`, push, pull request with body.md (ready, no auto-merge, unsubscribe).
