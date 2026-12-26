A calculation now says over which period its figures are combined, in which way, and which state of a figure counts; and its result names the figures it was made from, with their periods and standings, and those left out, with why. It is the part of harvest map §6 item 714 (Bob, 25 December 2026: one rule for all figures) that `substrate/analysis` owed. It is the unit claude/fg-analysis.

## What it does

- **The choice** (`Terms.figures`, `FiguresChosen`): the resolution (natural, asked for, or accepted when suggested), the way of combining, which state counts, and states chosen by themselves. It is made for each calculation; no team or project has a default. What is left out holds as nothing chosen.
- **It waits.** Where sources give different figures for the same thing and nothing settles which counts, or nobody has said whether money facts state one payment or two, nothing is computed: `figures_wait` tells every figure, none leading. `choice_unknown` refuses a state that isn't there.
- **The result** (`Results.figures`), input by input: how many figures counted, their standings, the days they reach, the first 100, and those left out with why. The export has a sheet for it.
- **No false zero.** A sum or a share of figures of which none counts is refused (`nothing_counts`).
- **`suggestResolution`** answers the coarsest of the inputs' resolutions, and a way by what is measured. It holds only once a member's terms carry it as `accepted`; so does a period in the assistant's proposal.
- A figure cited can say what it measures, its period and its standing (`InputRef.says`). A member's word on the periods of a table's rows is used in computing, and stands in a last column of the rows.
- A calculation becomes stale where a figure it counts is superseded, a table outside its inputs included.
- **An adjustment** counts only while the amount it adjusts does, whichever state gives that amount, as `substrate/money-sums` has it. Before landing, one that two sources give alike could be dropped from a sum; that is mended, with a case.
- **A question's leg on a calculation** (`slice/question-reading`) shares no origin through an input that was left out whole.
- One case of `slice/question-reading`, on a frozen table of uses, expected what `restsOn` told before 796: a law's document beneath a use is told now. It fails on `main` too, where `ci` ran only its types (the `ci` of 798 failed on it). The case is brought into step.
- `edge/words` has the sentences, and loses one that nobody says any more (`nec9m2046`); in `ui/subjects`, "worked out again" keeps the choice.

What is owed: `docs/engineering/slices/port/owed/fg-analysis.md`.

## How it was checked

- `main` is merged in, 787, 788, 796 and 797 among it. After that `pnpm check` of `substrate/analysis` and `edge/words` passed on the code as it is; that of `slice/question-reading` passed before the last change to how an adjustment is judged, and that of `ui/subjects` before the mends made at landing. Both are left to `ci`.
- Another worker read the unit blind against its contract and the canon. Its findings are mended, but for one that belongs in `substrate/money` (below); the mends had no second blind reading, nor had what was changed at landing: how an adjustment is judged, and `slice/question-reading`.
- New tests in `test/workers/figures.cases.ts`, with additions to the cases of calculations, workbooks, proposals and cases. `calculations.cases.ts` now expects the export's new sheet.

## Contract changes, and who must act

`substrate/analysis`. New: `FiguresChosen`, `TermsGiven`, `FigureSaid`, `FigurePeriod`, `FigureTold`, `FigureLeftOutWhy`, `InputFigures`, `FiguresWait`, `ChoiceUnknown`, `ResolutionSuggested`, `suggestResolution`. Changed: `Terms`, `Results`, `InputRef`, `CalculationGiven`, `AnalysisProposal`, `RefusedPart`, and the two refusals in `createCalculation`, `trialEvaluation` and `acceptAnalysisProposal`.

- `ui/subjects`: offer the choice; show it with the figures behind a result and those left out; and offer what is suggested, with its "accept".
- `slice/case-preparation`: a case carries what was chosen and the figures behind the result. An input left out whole is not among those computed over, and a table whose rows' periods a member said has one column more than its file.
- Nobody else: what is given may leave out all that is new, and an older calculation reads as one of which nothing was chosen. `canon merged --dry-run` raises notices to these two alone. `slice/question-reading` is brought into step here.

## Technical decisions, for harvest map §6

**Which figures a calculation counts, and how it says so** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). It carries out item 714 in `substrate/analysis`. (1) Another state of a money fact is brought in though the input doesn't name it. *Tradeoff:* whoever may not see that fact, or the document that says how settled a figure is, doesn't see the calculation. (2) Two tables are states of the same data by one vintage and period, or by the same columns, one whole period and different standings; two cited figures, where the words for what they measure agree, letter case and spacing apart. *Tradeoff:* a choice may be asked for that isn't needed, and figures worded otherwise aren't taken for states. (3) Two states can be set beside each other, as an election night's count and the certified one: the calculation waits, as `dk2vmd` says, and the member chooses both by name. *Tradeoff:* one more step, so that no early count is used unnoticed. (4) A sum of nothing is refused and not kept as undetermined, since who recomputes the recipe from a case would get 0. (5) A total must come to one figure, else it is refused; a default average is rounded to 12 places, half to even, as its recipe states. (6) Totals over a table with periods are of `bio-calc/2`: two amounts of one approximate month are undetermined. (7) A way is suggested from the kinds of money alone, and none for `debt` and `other`. (8) Older calculations are recomputed with nothing judged, so their keys and results stand. A change in how figures are judged marks one stale, asked again in each reader's sight. *Tradeoff:* one more read; and telling which rows counted takes longer than evaluating (1.3 s for 100,000 rows with a period, on a loaded machine).

## Left open

- No screen offers the choice yet, and a case has no place for it (`ui/subjects`; `slice/case-facts`, `slice/case-document`, `tool/case-checker`).
- The rule that an adjustment counts only while the amount it adjusts does is held twice, here and in `substrate/money-sums`; a function of `substrate/money` is to be its one holder (`nhxxe6ccj`). Both hold it alike: the case the notice names, in which they parted, is mended here.
- For the canon: `nj9e72` says that a calculation doesn't go by a chosen standing and resolution, and only counts and adds up. That is untrue once this merges; the unit's page says what stands.

Known faults of what this branch adds: none. No question was raised for Bob: `dk2vmd` settles that a calculation waits until the member chooses, and that several may be chosen is decision (3).

## Notices

Closed by this pull request, all on `substrate/analysis`: `n1tmjnj7r`, `n22qs9hxv`, `n2aj3pv7k`, `n3dra1fha`, `n55ydjba9`, `n6vd69n9m`, `n9499rgwc`, `nctrnjjx9`, `ned1hek6p`, `nkhd9k4wh`, `nsjfrhsxx`, `ntjh76kjx`, `nyxsj5w4z`, `n2wrjj1pq`, `nbfjwbfsj`, `nnzf6pbyj`, `nmbp3tgwf`.

Closed by this pull request too, on `edge/words`: `nec9m2046`.

Met, read (most by their heading and cause alone) and landed past, as none bears on what this branch changes:
- `ui/subjects`: `n8xx7bwvs`: a fiscal year among the periods of a check on money, in a screen this branch doesn't touch.
- `substrate/money-sums`: `nhxxe6ccj`: raised by this unit, above; its difference is mended, and the one holder is still owed.
- Of packages that this branch doesn't change, and that only `edge/words` words or a package beneath uses; each asks a change of that package's own code or contract, and is its own job: `substrate/entities`: `ndh0dt9nk`; `substrate/time`: `nmjqcv8ad`; `slice/public-read`: `nkj0kn8ec`; `tool/case-checker`: `nht6agymd`; `intake/acquisition`: `n49q578sx`; `intake/capture`: `ndjebgje8`, `nsqcq09ne`; `intake/review`: `n4nxwwng6`; `slice/action`: `nrc1mh7ag`, `nneeqyyyj`; `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`; `slice/determinations`: `np71q4whx`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/export`: `n7gkjtvqd`; `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/follow-readings`: `ne2em9a9w`; `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `n40ecwjhq`; `slice/import`: `nwyam7e8z`; `slice/network`: `nhznt452y`; `slice/operations`: `nek537473`; `slice/standing-acts`: `nkc4a04tp`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`; `slice/review-copies`: `nzp6r9we3`; `slice/projects`: `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
