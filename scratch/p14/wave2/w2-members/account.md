# w2-members: account

Worktree /home/user/w2p-members, branch claude/w2-members (committed, not pushed; origin/main merged up to the merge of #486, p14-feed-needs and record-declared in it).

## Done
- packages/kernel/members made below kernel/authority: code and 11 tables moved, plus `under_hold` of its own. Git shows access, administrators, ballots, doors, members, pauses and four case files as moved; handles, args, values, tables, declare, state, start, readers and expunge are cut along the line. Contract bound to the paper word for word but for the cover, below (79.7 KB). The paper is taken out of splits/contracts.
- Built new from the paper: `startMembers`/`MembersAsked` (src/asked.ts), `waysToJoin`, `hostingHolder`, `membership`, `membersByHandle`, `lastDepartureReader`, `registerDepartureWatcher`, `expungeMemberWords`, `memberWordsExpungedUnderHold`.
- kernel/authority (71.5 KB) asks `MembersAsked` where it read the members' table, and passes the moved items on. Its contract is the paper's without the next unit's items (`ProjectLifecycle`, `LifecycleReader`, `lifecycleReader`, `ownProjects`, `ProjectOrigin`, `projectOrigin`). The paper kernel-authority.ts stays for that unit.
- app/plane starts both, lists both, gives each item its own root, and fills the departure watcher with fetch's `forgetMemberSignIns` and `armAttestations`.
- edge/words: vocabulary `members`; `authority` leads the passed-on codes to it, so no screen changes. One new act worded (`expunge_member_words`), two new codes (who decided the pairing). Wording of what stood is unchanged.
- Keys: the canon has the entries (za5the, xr1qja reworded); both CLAUDE.md lists are from `canon package-keys`.

## Beyond the packages the task names, since main would break
- `call` refuses an op whose owner isn't in `dependsOn`, and `ownFacts` is now members'. So intake/fetch and slice/contradiction name kernel/members in their declarations, as credentials and ai-accounts do for the exposure. credentials keeps authority too, for `projectStanding`.
- The stand-ins of `ownFacts` in the tests of slice/docket and slice/contradiction and in tools/world take the members' hold; tools/template lists the package.
- substrate/money's test world starts members in place of authority, of which it used only `contributeReader`.
- edge/words' tests: an op passed on is counted under its owner alone (test/bound.test.ts, test/compiled.ts). No assertion is weaker.

## Checks
`pnpm check` of the 14 changed packages, tools/template and tools/world: all pass. Two failed in the last whole run (load 27, other agents at work) and passed when run by themselves at once after: file-safety, as below, and slice/restore, whose object the runtime reset for a storage timeout. The whole workspace type-checks; biome is clean on the changed files.

## Contract changes against the paper
- `MemberFacts`, `memberFacts`, `ownFacts`: a member is given their own cover in their own session. Reason: 0mywrp changed on 25 December (item 543, Bob's answer to qdsff45df), as the paper's page foresaw. Users: ui/settings must act; slice/contradiction (sharing one's cover in a response) and ui/document (offering it) now do what they promise.

## Faults found and mended
- A founder whose handle is `admin` could not be named as a member in any act or read (arguments_malformed): not invited to a project, made an owner, or voted on. Both packages' parsers now take it. Shown by one case in each.
- Flaw nfgy0khx9 (what capabilities were set is kept when words are expunged): the mend from p14-feed-needs is carried into `expungeMemberWords` with its case.

## Notices taken (close with `canon notices-done <ids> --by <pr>`)
nff7mmk7k (xr1qja), n44x1xgev (0mywrp), nqpdcgc5e (5eypw9), ntbtedhy6 (0p9vnr), all on kernel/authority.

## A flaw raised, which stands in the way of landing
negpjgnty on intake/file-safety (56px7a): one case of test/workers/grade.cases.ts failed in both whole checks, at a different row each time, with the machine loaded, and passed when the package was run with less beside it, on the same code. The cause is not proven; `test/workers/time.ts` ends timers after 20 ms of real time, which is likely it. This unit changes only the lines that start that test world. By item 440 the notice is open on a package the unit changes, so whoever lands this decides: mend it first, or take it as none of this unit's.

## Must act (docs/engineering/slices/port/owed/w2-members.md; the dry run raises these two and no other)
- ui/settings: Your account tells from the cover whether the pairing is published. Until it reads `membership`, it would tell every member that the two may be published together, which is false for most. Take it before anybody installs from main.
- slice/action: read two feeds of words expunged under a hold.

## Technical decisions, with the tradeoff
- The watcher opens fetch's transaction in app/plane, under the root's own name and build. Tradeoff: the root writes through fetch's store handle until fetch offers a form of its own (owed, with the comparing of `LastDepartureReader`).
- `ownerlessProjectsReader` groups owners in one statement and asks `standing` of each. Tradeoff: one more read for each owner than the join had.
- `under_hold.project` of authority keeps its nullable column though it is always filled. Tradeoff: the type and not the table says so; no migration for a table nobody has.
- `nameKey` is `labelKey` in members; the state's variable is still `auth` there. Tradeoff: an old name, kept so that git shows the moves.
- `membersByHandle` matches the beginning as text, so `%` finds nothing. Tradeoff: no index narrows it; teams are small.

## Questions for Bob
None.
