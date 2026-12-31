# b17-binding: what is left

Built, committed, pushed on claude/sm-b17-binding. The types of substrate/norm-binding pass, and so does test/force-days.test.ts (its first run failed: a made-up imposition cited a paper that wasn't the imposing law's; one needless run by the writer's slip).

## To run (the last reader, once, with origin/main and 1261's final state taken in first)
- `pnpm check packages/substrate/norm-binding`: test/workers/binding.cases.ts and held-to.cases.ts have new expectations of exact days that have not run.
- The behavior changed behind an unchanged item, so also those that use its days: `pnpm check packages/slice/norm-answers packages/slice/case-checks packages/slice/determinations packages/slice/success-records`. Their old cases were searched for acts of several days; by reading, no norm or law in those found turns within the act but where the case expects "undetermined" already.
- No new code or type, so edge/words has nothing new from this.

## Before the pull request
- main is 33 commits ahead of the branch; take it in (through 1261's branch).
- `canon merged --dry-run` names seven packages "not stated", all by 1261's items, norm-binding's among them; this unit's own two are stated in owed/b17-binding.md. 1261 owes its page.
- Read once: read-1.md (sound; ba0ac5015 changes a comment of the contract alone, so nothing more to run for it).

## Elsewhere
- Port, for br-every-day: nothing to change. `daysInForce` adds the day before by itself; for the days that come from `bindingTurnsOn` that is now done beneath, for its own force days it still needs it.
