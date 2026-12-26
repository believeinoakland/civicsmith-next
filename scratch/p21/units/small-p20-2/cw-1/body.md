**What it does.** The words by which a source says what a figure measures, or how settled a figure or a table is, are refused where they hold a telephone number or a street address (`vkn739`), as `substrate/money` already refuses those of a fact.

- `substrate/datasets`: `declareTable`, `stateTableData` and `takeUpTable` refuse such words of a table's standing with money's two codes, `phone_in_text` and `street_address_in_text`, and name the field.
- `substrate/analysis`: `createCalculation`, `trialEvaluation` and `acceptAnalysisProposal` refuse them in `measures` and in the standing's words of a cited figure, and name the field and the input. `proposeToAnalysis` refuses a proposed structure whose standing holds them, before anything is held.
- The three texts that tell a model what to send say to leave such a part out.
- `edge/words` names the two fields.
- `found/jurisdictions`, whose `contactFinder` does the finding, is now a dependency of both packages' code.

**How it was checked.** `pnpm check` of `substrate/datasets`, `substrate/analysis` and `edge/words` passes, and `edge/words`, the one package that `main` changed too, again with `main` merged in. `ui/subjects`, `ui/find` and `slice/question-reading` type-check. New assertions stand in cases that were there: `tables.cases.ts`, `calculations.cases.ts`, `proposals.cases.ts`. The key lists are the canon's.

**Contract changes, with who must act.** `canon merged --dry-run`: the merge would raise no contract notice.
- `substrate/datasets` `declareTable`, `stateTableData`, `takeUpTable` (they gain `ContactInText`), `TableSaid`, `isTableSaid` (comments) -> none: `substrate/analysis` is brought into step here, and `ui/subjects` and `ui/find` show a refusal by its code, which has words.
- `substrate/analysis` `createCalculation`, `trialEvaluation`, `proposeToAnalysis`, `acceptAnalysisProposal` (they gain `ContactInText`), `RefusedPart` (gains `measures` and `words`), `FigureSaid` (comment) -> none: `edge/words` has the new words here, and `ui/subjects` shows the refusal by its code.

**Decisions** (for a harvest map §6 item; decided by a session under Bob's delegation, items 208 and 243; none of it Bob's words).

> **What a source says of a table or of a cited figure is quoted without a telephone number or a street address.** In `substrate/datasets`, `substrate/analysis` and `edge/words`, for `vkn739`. (1) *Reading* of `vkn739`: such words are quoted from a source, so the rule covers them as it covers a fact's in `substrate/money`; the act is refused with money's two codes, and the member quotes without that part. The source keeps it. *Tradeoff:* a few words that only look like a street are refused too, since `contactFinder` goes by shape, as its contract says, and says nothing of whose an address is. (2) What the assistant proposes for a table is judged as it is received, so nothing of it is held first. *Tradeoff:* the whole proposal is refused for one phrase; the model is told beforehand to leave it out. (3) Where a figure has several such words the first is told, `measures` before `words`, input by input. *Tradeoff:* a second one is told only at the next try. (4) `isTableSaid` tells the shape alone, having no jurisdiction to judge by; the acts judge the words.
>
> Nothing to fold.

**Notices this closes.** `nppw6xk5n` (`substrate/datasets`, `TableSaid`) and `n610djqsb` (`substrate/analysis`, `FigureSaid`).

**Notices it lands past** (item 533). None is touched here, and none can be met at once by this branch:
- `ntrh36ef9` (`declareTable` of `substrate/datasets`): telephone numbers and home addresses in a declared table's own cells. It waits for a design of its own, since a table is named by the fingerprint of its cells and joined by them.
- The rest are on packages this branch only reaches through `edge/words`, and stay with their own jobs.
  - Home addresses, telephone numbers and photos in what is published, by Bob's later ruling: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`, `nh4r66rgp`, `nn0bvdwv0`, `nht6agymd`, `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`, `nmkxs8sep`, `nwmx1y059`, `nzp6r9we3`.
  - `slice/registers`, its known flaws and files of different periods: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`.
  - `slice/filings`, its known flaws and changed requirements: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.
  - The docket, its known flaws, court orders and withdrawals: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nftkqxdkn`, `nhznt452y`.
  - Litigation holds: `nrc1mh7ag`, `nneeqyyyj`. Determinations that read undetermined: `np71q4whx`. An administrator's powers: `nkj0kn8ec`. Marking a question: `n5pfr92cg`.

**Left open.** Nothing in this unit. **Known faults.** None in what this branch changes beyond the open notice `ntrh36ef9`, which was there before. Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
