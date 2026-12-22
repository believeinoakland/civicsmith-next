# Report: the contract of `slice/looks`

22 December 2026, branch `claude/contract-looks`. Contract only: no implementation, no test written or run.

## Done
- The package is scaffolded: `packages/slice/looks/` (`contract.ts`, `CLAUDE.md` with its keys generated, `package.json`, `tsconfig.json`, `test/tsconfig.json`), added to the root `tsconfig.json` and the lockfile. It is the first package of the `slices` tier.
- The contract declares every item (`export declare`), as the substrate's contract rounds did; nothing is bound.
- `pnpm turbo run typecheck --filter=@civicsmith/slice-looks` passes, and `biome check` on the folder. The titles of all 69 distinct entries cited were compared with the canon's current ones and agree. `canon stale --local` did not run: it needs `npm ci` in `tools/canon`.
- Notes: `looks.md` has what members would meet, what others must change, 13 decisions with tradeoffs, and 7 questions.

## Read
Every entry the package implements, with each child of its three groups; the entries cited inline, some by title and first lines only; every rule of the four standards groups, the bodies after the contract was drafted and checked against them; survey C whole; what surveys A, B, D, E, F and G say of looks, leads and the frontier; the contracts of its six dependencies, in the parts it uses. Of the old code: `observation-log`'s requirements whole, its code and `frontier.mjs` in part, and its tests by their titles only.

## Tests
Kept 0, dropped 0, added 0: a contract round. For whoever implements it, of the 50 titles read in six of the old module's twelve test files:
- carry over: each refusal, the summary row's four faults, "never looked" never stored, the answered-look rules, the fence for each kind of authority and for administrators, the missing-look table, a lead beyond reach answered like an absent one;
- drop: refusal numbers, served sentences, the door's stamps, the run log's migration, the read contract over tables;
- the other files (`declarations`, `declared-ops`, `figures`, `meaning`, `registrations`, `writers`) are not triaged.

New ones needed: a count or page that a hidden look would move; a carried message repeated; a summary for each level; purge and the two openings; expunged words.

## Contract changes
None to a merged package. No package uses this contract yet.

## Notices
None open on `7zf3ds`, and none taken.

## Changed from the old module, or from the survey
- Tallies are through the caller's sight (`1ddnn4`), where the old frontier counted every row.
- Connection derivations are to be recorded, against survey C T3, which would leave out one that found no pair. This needs a change in `substrate/ties`.
- The internet frontier also lists failed captures and runs' searches (Q2), where survey C T12 would leave the limit as it is.
- `kernel/dimension` is used only for `SearchLevel`, and `kernel/provenance` for `ActReader` and its handle.

## For the coordinator
1. `looks.md` items 1 to 14 for `../SUMMARY.md`. Items 5, 6, 9 and 11 are the ones a member is likeliest not to expect.
2. For Bob: Q4 (a purged document's looks), Q5 (capability for leads), Q6 (who may expunge words).
3. Technical, yours: Q1, Q2, Q3, Q7, all canon wording.
4. Before the implementation: `kernel/authority`'s `positionReader`; without it no shared lead can be read by a participant.
5. Before a complete meaning level: `substrate/ties`' feed of derivations. No package is yet named to hand them over; the notes propose `intake/acquisition`.

## Weakest points, for the blind check
- `readMissing`'s rules when the whole store was purged and the subject came in between the two openings.
- Filling a page only with what the caller may see, over a long run of hidden rows, may cost more than one call allows. The contract promises it and nothing has measured it.
- The rule for a purged document needs the log to keep, on each row, whether the document was then open to the team.
