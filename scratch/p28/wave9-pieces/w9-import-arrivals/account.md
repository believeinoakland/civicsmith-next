# w9-import-arrivals: both parts done, on branch claude/w9-import-arrivals (pushed, no pull request yet)

State: 820 (import-lens) is on main and merged in here. Ready for the blind check and landing; it waits for nothing.
Checks: `pnpm typecheck` whole passes (187 tasks). `pnpm check` passes for slice/import-arrivals, slice/import, app/plane, slice/import-lens, edge/words. Biome is clean, and the key lists are what the canon says.
The unit's page: /home/user/w9-import-arrivals/docs/engineering/slices/port/owed/w9-import-arrivals.md. Both papers have left splits/contracts, so none of the family is there.
Sizes in bytes: slice/import-arrivals 47,651; slice/import 57,898 (was 96,410; 127,565 before the family was cut); import-lens 27,628; import-keeping 82,875. Nothing stands in the way of 100,000 any more.

## Done
- slice/import-arrivals (part 1): bringing a case in, its files, mandates, items, armImports, importsStandingBehind; storage for all of it.
- slice/import-arrivals (part 2): the five ops of the docket, the consumer `import-dockets`, expungeDocketEntry (by number, read or not; asks for the password) and its feed entriesExpungedUnderHold (src/expunge.ts). Entries `document_deletion` (a move) and `response_withdrawn` are read.
- slice/import: its paper's contract whole. No scheduler, items, fetching, provenance, safety, reviewing or acts in its start.
- app/plane: startImportArrivals after the lens; its package and readings in src/own.ts; IMPORT_ITEMS bound for IMPORT_ARRIVALS_PACKAGE; importsStandingBehind(arrivals).
- edge/words: codes/slice-import-arrivals.ts, with vocabularies `import-arrivals`, `.bringing`, `.bringing-waits.why`, `.bringing-failure`, `.docket-watch.why` (were `import.*`; no screen asks for them); its own words for `nothing_there` and `text_malformed`.
- slice/import-lens, not named in the task: its tests' world loses the two lines by which it gave slice/import its items, which no longer compiled. No source or contract of it changed.
- Tests: what needs a publisher or a bringing in is in import-arrivals (parts bringing, checking, docket, files, and the rest). slice/import has a world of its own that keeps editions through import-keeping. Cases that proved both were divided.
  New cases, in slice/import: registerArrivals (empty, throwing, filled twice; `watched`, `awaited`, `forgets`), and acceptancesRaised inside the accepting cases. In import-arrivals: a listed reason expunged for an entry never read, with its holds, refusals and feed. Unused devDependencies and references of both packages are out.

## Contract changes against the papers
- slice/import: `registerCaseWatched`/`CaseWatched` became `registerArrivals`/`ArrivalsAbove`, one slot of three answers: `watched`; `awaited` (a new check waits for keys to be read); `forgets` (a publisher's words expunged go from what is being brought in, in the same commit). By the paper alone the last two, kept by 811, would have been lost. User: slice/import-arrivals alone.
- slice/import-arrivals, `Bringing`: how the check stands is read each time, and one that ended keeps when it did, since checkOutcome tells the last check alone. `startImportArrivals` names ArrivalsAbove. No users.
- Must act: `slice/import` * -> none; `slice/import-arrivals` * -> none. `canon merged --dry-run`: the merge would raise no contract notice.

## Notices to close with a glance, by the pull request
All on z2tgwv, of the fold that divided the keys (one with item 827, words alone): n15nvzjwy n5ycfrzhk n6tb87vpz n6tw9m28h n7h3q8rmc nbcx168j9 nct2zn6ym ndqayw8y4 nfkpfbhqm ns1rzscvv nt01j4y3v ntkyx28je nv971n4bf nyz0ahjs2.
`canon notices --below` also lists 13 on yvtns2 (slice/import-lens), which are 820's to close by its page, and others on packages beneath; whoever lands looks at those (77 were open in all).

## Decided, each with its tradeoff
- A bringing in handed to a check reads `done` from checkOutcome at once; `import-bring` writes it afterwards, for one short run more.
- completeWith: file safety, not the record, tells whether the document is released. One that goes out of use between the reading and the commit is still taken; its bytes are the case's own by digest.
- acceptancesRaised: `mark` is of the last move, the latest time anything of it stands since, and whether one is suspended. A second finding suspended later is told anew.
- The item producer reads slice/import's raised acceptances one at a time, by that package's own positions: more calls, no positions of its own to keep.
- expungeDocketEntry: the member's reason is kept beside the entry (`gone_entry`), and the history tells who, when and the ground, as the paper's ActAbove has it. So the history of such an act shows no reason, where it did before the cut.
- slice/import's tests take the check's and publisher's side by import-keeping's writing handle: no page is asked there, and what pages do is proved in import-arrivals.

## Owed by others
- slice/public-docket (wave 10): the kinds `deletion` and `court_order`, and an entry `withheld`, leave it. Until then import-arrivals refuses all three as entries not read here.
- slice/litigation-holds (slice/action today): reads entriesExpungedUnderHold.

Questions for Bob: none.
