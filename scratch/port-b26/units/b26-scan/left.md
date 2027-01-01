# The scan and the days that other sights read (n370tc324), claude/sm-b26-scan: built, pushed
Ran: test/day-by-sight.test.ts once, 3 of 3, first run. Types of calendar and all above it: 227 tasks, 0 failed. `biome ci --changed`, `package-keys --check`: pass.

## To run (whole suite, once)
substrate/calendar. Nothing else uses `overdueRaised`. `sight.cases.ts` has one expected value changed (walked by hand, not run).

## Not done, and why
- What was raised stays told after the document awaited is placed, or something placed later is withdrawn, as before: the contract names what ends it, and these aren't among them. By the words "whoever is told reads it overdue" one could want these ended too; that is another change of the contract.
- No case holds the branch for a paper limited to several projects with one of them kept away (only an AI's sight has that), nor two days of one attestation that differ in who sees the meeting canceled.
