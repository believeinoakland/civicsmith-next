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
