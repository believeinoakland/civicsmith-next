# sf-time: account

Branch claude/sf-time, worktree /home/user/sf-time, one commit, not pushed. Package changed: substrate/time. `pnpm check` passed (19 tasks), biome clean, key list current.

## Notice
- `n43kgk34e` (flaw, `mergeEvents`): holds as written. The new case fails on main's code (the outsider reads `concerns: []`) and passes now. To be closed by the pull request's number when it lands. No other notice is open on the package.

## Done
- `concern` holds one row for each attestation that states a concern (key: event, target, attestation). `concerns` of `Event`, `eventsConcerning`, `linkedEvents`, the search, the team's reading and the exploration (`src/neighbours.ts`) answer each entity once.
- The like, found and mended: the larger event an event is `within`. It was one column pair on the event, so a merge dropped the absorbed event's statement where the kept one had its own, and an outsider read null. It is now a table, `within`, one row per attestation. A call reads the first stated that it may see; a merge puts the absorbed event's behind the kept one's.
- Also mended in the same lines of the merge: an event that concerned the one it absorbs came to concern itself; one that concerned both events kept the absorbed id beside the kept one; a kept event within X, itself within the absorbed one, came to lie within itself (held, or by a `within` relation, which is now withdrawn with the merge's reason, as a relation to itself already was). These three were read in the code, not run, and have no case of their own ("one case, no more").
- An import: a source's row that states a larger event for an event held within another by somebody else's statement is now held behind that one, where it was dropped. Whoever sees the first reads as before.
- Looked at and left, being right: status and where (`event_stated`, one row per statement, the kept event's numbered last); what a status keeps of the day put off from; dates and choices (chosen again in order, so each call's day stays); participants (each its own row and attestation); relations (each its own attestation); aliases. Kind: one per event, stated by no attestation, so the kept event's stands for everyone, as the contract has it.
- (b): by construction, since each row stands with its attestation and its sight is judged at each read. Merges of three, a split afterward, a purge, a later limit and a copy put back need no code of their own; I ran no case for them beyond the package's existing ones. What a merge made on the old code has already dropped can't be recovered; nothing is installed.

## Contract
- No item and no comment changed. "Must act": none. (c) stays on the page docs/engineering/slices/port/owed/sf-time.md as a line for whoever next changes both packages.

## Tests
- One case added (concerning.cases.ts): the notice's, with who sees which, read by both, for `concerns` and `within`.
- One expectation changed (sight.cases.ts, "an event merged into one held within none..."): after three merges the session read within null, and now reads within `other`. A testimony said that the absorbed vote lay in `other`; the old code lost that at the second merge, though by its code another order of the same merges would have kept it (read, not run). A checker should look at this one.
- One case removed: the migration of `concern` from its first shape, a step that no longer exists.
- The package's suite was run whole three times, not once: first by mistake instead of one file, then by `pnpm check`, which failed on two cases, then by `pnpm check` after the mend.

## Technical decisions
1. A table for `within`, not a third part of `event_stated`: that table's migrations stay as they are. Cost: one more table.
2. `event` and `concern` each have one migration, to today's shape, as the task says. Cost: a store made from an earlier main can't be opened with this; none is installed. `h6t7f0` asks for a forward migration tested against the previous shape: the task's rule was followed.
3. A loop is judged over every statement held, seen by the caller or not, as before. Cost: a relation may be refused because of a statement the caller doesn't see.

## Questions for Bob
None.
