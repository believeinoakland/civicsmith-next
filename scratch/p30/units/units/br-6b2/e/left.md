# br-6b2, part E: left
See the end for HEAD, tests, and who read what.
- Two read ../body.md before the pull request is opened (it decides what is published). close.txt has the notices met.
- For Arch, in body.md "For the canon": 1 to 5. The third sentence of 3 (an act of which no paper gives the day) is new with E.
- 10d: owners choose rules on a screen; the other notices of rules show their sentence alone there.
- The world `tools/world` changed (D: `published` takes facts), so ci runs many suites once.
- **To be decided by the coordinator: a check of a case with rules is slow.** On an idle machine `checkCase` of a case of four documents and one rule takes 12 to 15 seconds of computing, `prepareCase` 27 (without rules, 1 to 3). A Durable Object is given 30 seconds by default, so a case with several rules may not come through. Profile: a third is `workingOf` of slice/norm-answers, worked out anew in each round, since what it finds (`Found`, src/state.ts) is dropped whenever the asking code waits; a fifth is the store judging the text of each statement (`judgeText`, `tokensOf` of kernel/store), at every read. Cheapest mend: keep `Found` until something is written, whoever waits; it needs a look at what isn't in the store (the place's profile, whom a project is hidden from). Not done: it is beneath many packages and would be read by nobody. No notice raised; `e/p2.cpuprofile`, `e/an.py` have the figures.
- For the same reason the tests of slice/success-records take a quarter of an hour, and time out under crowding.
