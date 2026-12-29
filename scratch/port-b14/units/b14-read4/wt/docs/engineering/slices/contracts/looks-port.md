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
1. `looks.md` items 1 to 15 for `../SUMMARY.md`. Items 5, 6, 9 and 11 are the ones a member is likeliest not to expect.
2. For Bob: Q4 (a purged document's looks), Q5 (capability for leads), Q6 (who may expunge words), Q8 (who reads a capture that brought nothing in).
3. Technical, yours: Q1, Q2, Q3, Q7, all canon wording. Q1 and Q2 are to be folded before the contract is approved.
4. Before the implementation: `kernel/authority`'s `positionReader`; without it no shared lead can be read by a participant. Also `kernel/record`'s answer that an id was purged, and `kernel/store`'s instant of the last whole purge.
5. Before a complete meaning level: `substrate/ties`' feed of derivations. No package is yet named to hand them over; the notes propose `intake/acquisition`.

## Weakest points, for the blind check
- Filling a page only with what the caller may see, over a long run of hidden rows, may cost more than one call allows. The contract promises it and nothing has measured it.
- The rule for a purged document needs `kernel/record` to answer that an id was purged and whether it was then open to the team, and the log to keep, beside each row, the home of each capture it names.

## Fixes

22 December 2026, from `looks-verify.md`: 24 fixed, 0 rejected. A contract round writes and runs no test (`RULES.md` 6), and nothing is implemented for one to run on; the tests that would have caught each are listed below for the implementer. `readMissing`'s new rules were enumerated in a throwaway script over openings, entries and traces: a cause is always left, near an opening always two, after `since` always `nobody_looked`.

- V1 fixed: `answeredAfter` matches whichever of the two looks is recorded last.
- V2 fixed: a run's summary is worked out at the read from the looks the caller may see (`endRunLooks`, `registerAuthority`).
- V3 fixed: after `since`, a held trace rules nothing out and the subject reads `nobody_looked`, as `t3e882` has it and as for any hidden look; the case that left two impossible causes is gone.
- V4 fixed: near an opening the same rules name the causes, and only those the precision leaves open. All three are still named for a `positive_only` trace (`b59qa5`).
- V5 fixed: only `source_unreachable` counts. The departure from `de8atk` is in D7.
- V6 fixed: `LeadShare.reason` is nullable; sharing stays open after an expunging, and later reasons are expunged by calling again.
- V7 fixed: what purge and gated deletion do to sight is stated, judged when the document was purged and not when looked at; `kernel/record`'s reader is in the notes' table. The implementation waits for it.
- V8 fixed: `since` is the store's own instant of the whole purge; `kernel/store`'s change is in the table. The implementation waits for it.
- V9 fixed: `FrontierLooked.known` names each channel and any hunch; `FrontierSource` gains `known`, asked by subject.
- V10 fixed: `condition_misread` and `change_misread`. `text_undetermined` is allowed on `partial`, since some pages may have been read.
- V11 fixed: `run_ended` is gone; a late look is recorded, and the summary read then includes it.
- V12 fixed: `endRunLooks` answers `boundUnkept`; the run's owner states the bound (`weerrh`).
- V13 fixed by the second way offered: `Lead.state` says what `null` means, and the limit is listed (notes, item 8). Letting a run's looks set a lead's state would let one of many searches speak for the lead.
- V14 fixed: `Look.revisits` and `Look.lastSeen`; the consequence is in D2.
- V15 fixed by the second way offered: acquisition owes `extraction` and `derivation` for every reading, as the system's own look (`5cnh6y`). Latest needs no choice of method, since each row states the capture's state after it (`arfq6z`).
- V16 fixed: a `record` result is team-wide or a registered row; the limit is listed (item 7).
- V17 fixed: `LookDetail.values` and `LookBound.bound` hold codes, their shape refused otherwise, and may name nothing.
- V18 fixed: item 15 and Q8, for Bob.
- V19 fixed: `run_not_theirs`; what `request` and `step` cover is a stated promise.
- V20 fixed: `recordLeadLook` takes `at`; `LeadLook.recordedAt` stands beside it.
- V21 fixed in the notes: Q1 and Q2 say the contract is provisional on them and give the wording to fold. The canon was not touched; a comment in code never tells of open work (`253mer`), so the items are not marked there.
- V22 fixed: `qrmz9n`, `82rer0` and `40jnx4` cited where they bear, and in the notes.
- V23 fixed: the four ops say they admit the interface alone.
- V24 fixed: `LookBound.bound` is a `ForeignCode`; `NoText` is declared.

**Contract items changed.** `LookGiven`'s `LookBound` and `LookDetail` types, `Look`, `LookRefused`, `endRunLooks` (with `RunSummed`), `NotIndexed` (with `NoText`), `LeadShare`, `LeadLook`, `recordLeadLook` (with `LookAhead`), `FrontierSource` (with `KnownHow`), `KnownSubject`, `FrontierLooked`, `FrontierNotLooked`; and the promises alone of `startLooks`, `LookAuthority`, `LookResult`, `LogOpened`, `MissingCause`, `EarlierTrace`, `readMissing`, `registerAuthority`, `appendLook`, `SubjectLooked`, `textStates`, `answeredAfter`, `Lead`, `recordLead`, `shareLead`, `expungeWords`. No package's contract uses any of them yet (`grep packages/*/*/contract.ts`).

**Tests for the implementer, beside those above.** A late-carried absence answered by a capture already recorded (V1). A summary read by a caller who cannot see its present look, and one who sees none of its looks (V2). `readMissing` over every opening, entry and trace: some cause always left, `nobody_looked` alone after `since`, nothing impossible named near an opening (V3, V4). `unreachableSince` over each condition (V5). An expunged reason, and one written afterwards (V6). A purged, a deleted and a hidden document told apart (V7). A whole purge with no restart (V8). A proposed or hunch subject in `looked` and `candidates` (V9). Each refusal, by state (V10, V17, V19). A look after `endRunLooks`; a bound with no look (V11, V12). Found, gone, found again by two authorities (V14). A later method that reads nothing (V15). A look dated last week, and one dated tomorrow (V20).
