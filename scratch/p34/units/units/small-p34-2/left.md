# small-p34-2: what is left

Branch claude/small-p34-2, on claude/br-joint-34 (as of 27de930432) and origin/main (28b9ee32b7). No pull request.

1. **Not run, since claude/br-joint-34 changes them:** the checks of slice/docket, slice/docket-signing, slice/case-drafts, slice/case-checks, ui/case, edge/words. The changed ones typecheck, with app/plane and slice/reevaluation. Once that branch is on main: origin/main in, then for each file changed under test/ first `pnpm -w once` (slice/docket test/docket.test.ts, which runs publishing.cases; slice/docket-signing those of preparing-filings.cases and placing-filings.cases; slice/case-drafts those of proposals.cases and removing.cases; slice/case-checks test/person-facts.test.ts; ui/case test/docket.test.ts), then `pnpm check` of the six. New or changed cases in these have never run.
2. **Read** by one reader, whole (findings.md). Their own commit 480c0ef983 has been read by nobody.
3. **For Arch, to fold in `6mfsp9`:** the last sentence ("And on a case's docket nobody can say where anybody can get a document, so one that isn't found public counts as not public there.") is no longer so. `nxc8sps1a`, `npccwqyzk`, `nkff4rsbg` (slice/docket) and `nq6wz0hav` (slice/docket-signing) are not this unit's; see whether claude/br-joint-34 closes them.
4. **Must act** (set-aside.md): ui/case and ui/matter show what was set aside, with the act that takes one up. Not built here: part 3 of set-aside, as is the project's list (Port B's).
5. The words of a proposal that cites a thing since gone (slice/case-drafts): real, not small, raised as `neeqbgg9j` on `takeOutWords`.
6. slice/docket's contract is at 99,147 bytes of 100,000.
