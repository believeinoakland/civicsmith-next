# w4-organisations-contracts: account

Done: three papers and the unit's page, committed as 8df79cfb on claude/w4-organisations-contracts (not pushed, no pull request). Nothing under packages/ changed, so no test ran.
- /home/user/w4-organisations-contracts/docs/engineering/slices/splits/contracts/substrate-organisations.ts, substrate-people.ts, substrate-interest-checks.ts
- /home/user/w4-organisations-contracts/docs/engineering/slices/port/owed/w4-organisations-contracts.md
- Scripts: /tmp/claude-0/s/818204523521/scratchpad/wave4/w4-organisations-contracts/make.mjs (with pieces.mjs and new/; "write" writes the papers), same.mjs (compares each item with the source), check.sh (tsc). Changes with reasons: report.txt there.

Shown by script: all 179 items stand in exactly one paper (127 organisations, 35 people, 17 checks), 153 with their words unchanged, 26 changed as listed. tsc over the three papers in the place of the contracts, with the papers of time and calendar: no error.

Sizes, formatted / bound (the binding is an estimate, generated with one import): organisations 85,578 / 88,994; people 27,966 / 29,634; interest-checks 16,289 / 17,033. Before the points of (c): organisations with the checks alone out 87,245 / 91,040; with people out too 72,291 / 75,095. Two checkers for organisations; 1,006 bytes are left under 90,000.

A second cut was needed: substrate/people (identity claims, person facts, a person as of a date, the source link). Ties stay: they are lines by the canon (h7483f), and three acts would stand twice. Proposals stay: they write a line in one transaction. Reasons are at the head of the page; what it changes in ORDER.md, README.md and organisations.md is under "Owed by others".

New, with users:
- organisations: OfficeAct, OfficeState, officesAsHeld, confirmOffices, correctOffice (ui/settings, ui/entry, ui/subjects, slice/filings, slice/action); DateAsked, BoundAsked, ValidityAsked, LineBasisAsked (screens); linesConcerning (checks, people), peopleWithLines, sectorFor, linesMark (checks), LineRestedOn, lineRestedOn (people); OwnTieCode, TIE_ITEMS, registerTieItems (app/plane); RemovedForGood, linesRemovedOf (ui/subjects); UnderHoldPosition, ExpungedDespiteHold, linesExpungedUnderHold (slice/action, by the root).
- people: package, readings, handle, start, claimKinds, SlotClosed, RegistrationRefused; ClaimBasisAsked, PEOPLE_FIND_FIELDS, PersonItemAsked, expungeOfPerson, removedOfPerson, peopleExpungedUnderHold, PEOPLE_EXPORT_CLASSES, peopleResting, peopleOutside.
- interest-checks: package, readings, export classes, handle, start, SlotClosed, RegistrationRefused, registerPositionReader; checkNoticedBy (slice/understanding).
Changed in substance: OrganisationsStart (contribute goes), lineKinds (identity goes to people), CheckNoticed (found), checkResults (what a position may tell), attestTies (comment), expunge (divided, what is kept). The rest are divided or name a package.
Must act: none.

Notices: open at the start: nrh79ka8y (j69h1r). It stays open, since kernel/store has no class for it; the page says what changes then, and that substrate/people alone waits. Raised, both seen in the code and not run: n210vpge2 on expunge (an expunging under a hold is told to nobody, 5qbxm3) and nb4vpjd8x on checkResults (its position holds every way an event matched, hidden ones too). Both are mended in the words; the job that moves the code closes them.

Decisions, with tradeoffs:
- That an office is confirmed is held in organisations, beside where it came from; entities learns nothing. A screen asks two packages.
- officesAsHeld takes offices and doesn't list them: entityDirectory does. Finding those not yet confirmed means going through the pages.
- A removal is told to a call that might see the thing if it still stood. Whom it was about is kept in a table for administrators alone; nothing is told of a tie or a source link.
- found moves only when the facts cited do, so that nothing hidden moves it; that a result's events say more isn't dated.
- No second slot for the test of hypotheses: people and the checks ask substrate/time (noHypothesisCited).
- Binding and BindingReader stay in organisations and people passes them on, so substrate/obligations doesn't change; two types stand in a package that doesn't use them.
- The checks know of new lines by linesMark, moved in the act's transaction; events and money are still read again at intervals.
- An attestation of ties is for one edition; attestTies commits before the act that calls it, so one refused afterward leaves what the member said.

What the builders must know, by piece (sources, tables, handles, worlds, tests) is under "Owes". Handles: slice/export takes People; slice/understanding InterestChecks. Worlds that must start people: substrate/analysis, substrate/obligations, slice/export; the checks: none. All thirteen worlds drop the line contribute, last. People's name goes first, with its four users.
Not looked at: two files of slice/inquiry walk organisations' dimension with every kind asked (persons.ts, origins.ts). By a search they name no kind of claim; the builder of people should see that they need none.

Possible questions for Bob, for whoever lands the unit; built meanwhile as recommended:
1. d5kpaf: who is told that something about a person was removed for good? The entry says that it must stay visible, not to whom. Recommended: whoever could have seen the thing, and nobody for a declared tie or a source link.
2. p8gvwb: what does it mean that an administrator "corrects" an office a member named? Recommended: they say which office it really is; the wrong one is offered no more, and what cites it stays.
