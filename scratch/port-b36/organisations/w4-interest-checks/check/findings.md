# Findings: the change from 826ed1c68 to 209bcfec3

None. Read: the diff of both commits, src/checks.ts, told.ts, tables.ts, passes.ts, the new case, CLAUDE.md, contract.ts, the cited entries and the four standards groups.

# From the account

A1 (gap) packages/substrate/interest-checks/src/checks.ts:943 (pathsTo), 1140-1163 (holdFound), 527-536 (judging).
The account leaves open that one match's chains are all built, held and written at once. startInterestChecks promises that a pass "reads all that the record holds of whomever a check leads to, however much" and works within its budget. The rows no longer bound this; memory still does. Probe paths-size.mjs (a copy of the same steps in plain Node, not workerd): 300 by 300 separately sourced lines through one person hold 48 MB and write 7 MB in one transaction; 500 by 500 hold 131 MB, past the 128 MB of an object, and write 21 MB. The next run holds the kept chains as well. The object would fail at that person at every firing, so no later unit is evaluated and the pass never ends. It takes hundreds of lines between the same two people, twice over, each on its own document: far-fetched, but the promise has no such bound.
