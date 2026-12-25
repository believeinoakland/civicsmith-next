# p14-feed: account

Branch claude/p14-feed at adc11c51, pushed, origin/main as of 395d0505 merged in; main has moved since (up to 3d767bfe) and is to be merged at landing. No pull request opened. The three faults left (A1, V10, V4) are mended; none that I know of is left.
`pnpm check` of ui/feed, edge/words, app/plane, ui/interface, ui/shell, kernel/authority, kernel/provenance and e2e/journeys passed on the merged tree; no walk was run. Biome is clean.

## Done since the last check (commits after 18bd1ad9: what the checker reads)
- A1: `questionNamed` (app/plane src/above.ts) asks `readQuestion` of slice/question-reading, no bundle. Whether a state is final is read from the current machine of `INQUIRY_TYPES`.
- V10: `InterfaceParts.openItems` of ui/shell is `Ask<OpenItems>`, `{count, whole}`. A count that lacks a source reads "3 or more", "0 or more" too, in the masthead and the rail, with why in its tip. The like of it, also mended: where `open_items` itself fails, nothing was shown, as for none; it now reads "0 or more". Two sentences in edge/words' outside/screens.ts; ui/interface/src/parts.ts hands the op's answer on; one test of the shell extended.
- V4: kernel/authority has `requestsAnsweredReader`: what the caller answered, with when, whatever part they have in the project since, while they can see it. `FeedStart.answered` takes it; `answered_request` has `at`. One test in kernel/authority; the feed's own case changed to it.
- The merge: conflicts in app/plane compose.ts, edge/words (acts, codes/index, refusals) and ui/interface (parts.ts, CLAUDE.md). The readers of ballots on administrators and of expertise take kernel/members' root, the others authority's.
- Found by the tests: `memberFacts` and `membersWithExpertise` are kernel/members' ops since the split, so ui/feed declares kernel/members; asking for a check was refused `not_a_dependency` without it.

## Contract changes since (users)
- kernel/authority: `requestsAnsweredReader`, `RequestsAnsweredReader`, `RequestAnswered`, new (ui/feed, app/plane).
- ui/shell: `OpenItems` new, `InterfaceParts.openItems` (ui/interface, in step).
- ui/feed: `FeedStart.answered`; `AnsweredShown`'s `answered_request` has `at`; `whatIAnswered`'s comment (app/plane, edge/words, in step).
`canon merged --dry-run`: the merge would raise no contract notice.

## Decisions since, with tradeoffs
- `readQuestion` works out more than the title and state used, for each question above an item; its answers are kept for one reading only. `questionOf` of slice/inquiry is lighter, but isn't what the coordinator allowed.
- A count that can't be had at all reads "0 or more" and not the last count known, which may be too high since.
- A setting aside whose subject the caller may no longer see is still told, without its subject; the contract now says so.

## Notices, for the landing
None is open on ui/feed, edge/words, ui/shell, ui/interface or kernel/authority; none was taken. `canon notices --below ui/feed,edge/words,app/plane,ui/interface,ui/shell,e2e/journeys,kernel/provenance,kernel/authority` lists 75: below4.txt beside this file, to be asked again at landing and each named in the description (item 533). Read earlier, and not touched by this unit: n2ajsad55, npkpqvx27, nvbbhjz0b, n317q9hgw, nc81j0dzq, nzc2vycb5 (item 556, exports), nt24c0r7d (recordReceipt). slice/inquiry's n67v3w6ae (BasisShown) and nsebscrpg (QuestionOrigin) are on parts of `readQuestion`'s answer that aren't used here; I read their ids and items, not their text.

## Questions for Bob
None new. Still open in the canon, built as the contract says: `vjyj15`, `qxqtgv`, `vy4vc6`, `5bycf2`.

## The first builder's decisions still standing (reasons: docs/engineering/slices/contracts/ui-feed.md)
1. A key pending is a Status item: `set_key_status` admits the operator, and kernel/notice refuses such an act as a To-do's. Against: an administrator may mute it. Owed by kernel/credentials.
2. A project with no active owner is a Status item, so that its members are told too. Against: mutable.
3. A producer that fails on any page shows nothing (`s9eqwz`). Against: its first pages are held back.
4. All a producer's pages share 8 seconds, and 50 pages at most; past that the class says `more`.
5. What another member may see is worked out from what kernel/authority says a sight is made of; `awayCredentials` is barred to a third package. Against: a change to sight must be made here too.
7. An untaken check may be passed on or put aside by anybody who sees its subject (`xpv23x`); a taken one put aside closes for all, and its owner reads so among what was lately resolved.
8. A purge clears a row by one id, so what names a project and a subject stands in two tables, read only together.
9. A feed's position ends when the set or order of its items changes; the feed is then read from its start.
11. A project cites what any of its bundles holds an unsevered edge to. Until slice/projects has code, none stands above anything; that part is untested.

## Left to others
The security level's item opening Security at the last 24 hours is ui/home's; the check for question runs is slice/inquiry's. Both in the unit's page.
