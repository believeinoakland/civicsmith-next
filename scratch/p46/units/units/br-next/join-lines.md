# Lines written by hand in the join after item 1392 (claude/br-next), for a reader
**Merges 1 and 2:** claude/br-handed-day 9f9d92cc40 (010b2088e5), claude/br-owners-told 165bc71e1d (0bf67053f4): no conflict, nothing joined by hand, no line asked for by their left.md. Nothing ran.
- docs/engineering/slices/port/owed/br-next.md: new, who must act for these units.

**Read where the two meet, no change needed**
- slice/norm-answers `handedWaiting` (owners-told) takes `mayAgree` of `handedShown`, which br-handed-day makes false where the day can't be: nobody is asked to agree to a word that counts for nothing, and is asked again once the day is put right. The made-up papers of determinations' handed-waits cases give 10 March and the word 11 March: still true.
- ui/case docket-filed.ts: the mark of an entry taken back (owners-told) beside the acts that br-case-links gives it back. listed-back, outcome-over and docket cases count neither.
- No older case holds a whole `OutcomeCarried`, `HandedShown` or item that the other branch adds a field to (by search).

**slice/success-records: do over.ts and outcomes.ts (`isCarriedSince`, `holdsFor`) judge alike who withdrew an event that a hidden paper still holds?** Yes: to that member neither ever differs by the paper.
| | waits (`holdsFor`, `isCarriedSince`) | published (`over.ts`) |
|---|---|---|
| the event by which a letter is the office's own | the cure stands no more (`not_the_office`) | over, `not_the_office`: both by `cureOf` of the call |
| the act's own event | doesn't hold (`event_withdrawn`) | not told as over, with the paper and without it: a withdrawn event doesn't say whether the act was put right |
| a harm of such an act | doesn't hold (`stirred`) | the same: nothing known to be over |
| carried only since the withdrawal | not listed | `outcomeSeen` is `null`, so "couldn't be looked for", as of any outcome that the owner doesn't see |
One difference on purpose, the same for every reader: waiting, an outcome of a withdrawn event is refused; published, it isn't called over.

**Merge 3: claude/br-judging fa23715f4c** (26f013ad68; holds br-signed): no conflict, since 13156572a3 had joined br-case-links. Nothing written by hand.
- `bodyOf` of ui/published has both sides as br-signed's left.md asks. entry-to-come.test.ts draws an entry with no kind: the page then says that the entry doesn't say it; the case asserts nothing of that, so it holds.
- ui/case imported-docket.ts looked at, as br-signed asked: it shows an entry in brief (a name or a sentence), never the file, so it says neither the kind nor "contesting". Not changed.
- No new case of the first two merges has a thing's number before a month, so found/recognisers' new reading moves none.
- kernel/record-declared and slice/project-stances: the lines stand in b25-withdraw.md (8 and 20).
**Merge 4: claude/sm-b27-typed-told 3cc3a0279f** (d3cccc6402), **merge 5: claude/sm-b27-unpaid 2e8dd3e8de** (ac8a66603e), **merge 6: claude/sm-b27-removed 05b0360ac8** (0d84d0471a): no conflict.
- **Two commits of sm-b27-unpaid that the reader of this join reads:** d49c9de05c (no exception for a duty that cites no amount) and 2e8dd3e8de (a made-up value that no case reads goes).
- ui/question asks intake/withholding: its list for `misnamed` has the owner.
- br-hold-follows and sm-b27-removed in intake/withholding: tried by merge-tree, contract.ts joins by itself; only the key list in CLAUDE.md conflicts, and is written by the program.
**By hand, after merge 6: "can't be told" beside a money fact (nmnshfj79, s9p9w3)**
- slice/case-facts contract.ts `FigureTold`: `amountEntered`, `periodEntered` may be `null`; the comment written shorter (99,996 bytes, as before). src/calculation-shape.ts: the form takes `null`; a row that is no money fact is refused with a mark of `null` too.
- slice/case-checks src/calculations.ts `enteredOf`: `null` where the words cited can't tell.
- slice/case-document src/content.ts: `foundBy`, and `figureLine` by it, with typed-told's own two sentences.
- tool/case-checker src/specification.ts: one sentence, what `null` says.
- slice/case-checks test/workers/figure-entered.cases.ts: two expected rows and its name; new: slice/case-document test/figure-untold.test.ts.
Commit: 51f0f83f1c. figure-untold.test.ts passed by `once`, first run. figure-entered.cases.ts not run since its change: once, after br-hold-follows, which changes slice/case-checks too.

**Merge 7: claude/br-hold-follows 16d87dfee9** (d081d7a037). One conflict, packages/intake/withholding/CLAUDE.md: its line of names keeps `removalTold` and `wayOfText` both; the program finds the list right.
**26b720400e, by hand: `movedSince`** (nak7qjn3r, its first report)
- slice/success-records src/moved.ts: `mayTell`, by `projectChangesSeen` with the project's own sight for what was done on a stance; and `isFlagTold` for the record's flag on a question, which is the same fault and which the notice doesn't name (`flagOf`, as case-checks does). The flag's part has no case of its own.
- What may not be told is no move, and the slot answers `again`: a new optional field of `SlotMoved` (slice/case-checks contract.ts), by which slice/case-checks src/moved.ts judges the case again and gives no cause. Without it such a look would have been lost, or the case told as one of which nothing can be told.
- own-acts.ts `ownSight` is exported. Case: look-not-told.
- nak7qjn3r stays open for its second report (a case tells an owner who withdrew an event of a hidden paper).
**Merge 8: claude/br-doubt e5c6eea1f8** (holds origin/main's handover pages), **merge 9: a290189e32** of claude/br-next-read, **merge 10: claude/br-name-free 1aeee87908** (36bc297035): no conflict.

**Arch's three mends, each to be read by somebody else**
- **df7a52afed (1 and 2):** slice/success-records src/over.ts gives `null` for one outcome that the owner can't see, or of which it can't be told now, and goes on with the rest; slice/case-checks src/late.ts hands each on. `OutcomeOver` has `says`, the words that the edition states, `null` once they were expunged here; ui/case src/docket-owed.ts draws them first. The key by which an entry answers such a disclosure is as it was. Cases: one new in outcomes-over, two added to in outcome-over (case-checks, ui/case).
- **02ae3a986c (3):** two comments of slice/docket-signing contract.ts.

**Passed by `once` since their last change:** case-document figure-untold; success-records look-not-told (second run; the first failed, since a rejected version leaves a success untold, which was my set-up's fault), outcomes-over; case-checks outcome-over, figure-entered; ui/case outcome-over.
**`canon merged --dry-run`,** once, on df7a52afed: "The merge would raise no contract notice."
**Merge 11: claude/sm-b26-joint e829451b89** (2cbfc3f712): one test file of tool/team-copy, no conflict. Types of the whole repository green on it. The dry run wasn't repeated: no contract and no page changed since df7a52afed.
