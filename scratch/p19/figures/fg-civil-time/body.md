Meets the line of `docs/engineering/slices/port/owed/rulings-figures.md` on `found/civil-time` (harvest map §6 item 714): the periods that figures are combined over. What is owed after it is in `docs/engineering/slices/port/owed/fg-civil-time.md`.

## What it does

- **`found/civil-time`**
  - `civilPeriod({date, unit, jurisdiction})`: the day, week, calendar month, quarter or year that holds a date. A date that may lie in several is undetermined, with the first and the last of them (`candidates`) and how they were found (`trace`). Only a week needs the jurisdiction.
  - `namedPeriod(start, end)`: a period named by its two days, such as an election cycle.
  - `comparePeriods(a, b)`: whether the first lies within the second, whether they are the same, and whether they overlap without being the same. Each is "yes", "no" or undetermined; compare with `=== "yes"`, since an undetermined answer is truthy.
  - `civilPeriodUnits`: the units from fine to coarse.
  - `fiscalPeriod`, where a date spans two fiscal years, now gives its `trace` beside the candidates. It lacked one, against `h2szh7`.
- **`found/jurisdictions`**: a profile may say on which day a week begins (`week_start`), with its citation, status and basis; places that disagree withhold it. Only the test profile has one so far.
- **`edge/words`**: the words of the four new reasons and of the units (`civil-time.period-unit`).

## How it was checked

- Before main was merged in, `pnpm check packages/found/civil-time packages/edge/words` passed: 157 tasks, 0 failed. `found/jurisdictions` passed its own check when it was built, and is unchanged since.
- main was then merged in without conflict. `edge/words`, the one package both sides changed, was checked again: 157 tasks, 0 failed.
- A second reader's three findings were real and are mended, each with a test: each end of an interval is held by itself, an imprecise end falls only where a local day begins, and candidates come with their trace.
- A scratch script, not committed, compared 972 pairs of EDTF values in three zones with every reading counted day by day: no difference.
- `canon package-keys --check --since origin/main`: the three key lists are up to date.

## Contract changes and who must act

`canon merged --dry-run`: the merge would raise no contract notice.

- `found/civil-time`: additions, and none must act. `ReasonCode` has four more codes; its user `edge/words` is brought into step here. `fiscalPeriod`'s undetermined answer has one more optional field, which its user `substrate/money` need not read.
- `found/jurisdictions`: additions, and none must act. `ProfileFaultCode` has `week_start_invalid` and `ConflictCode` has `week_start`; no package uses either.

## Technical decisions, as the text of a harvest map §6 item

> **How two periods are compared, and which day a week begins on.** 25 December 2026, a session, under Bob's delegation; it follows item 714. `found/civil-time` finds the day, week, month, quarter or year that holds a date, and says whether one period lies within another, is the same, or overlaps it. Each answer is yes or no only where every reading of both periods agrees, and is otherwise undetermined, with why. A date that is uncertain, approximate, partly unspecified or a season lies somewhere between its bounds, by whole days, and each end of an interval by itself: "2026-03?" lies within March, and whether it is the same as March is undetermined. A period with no zone is read in the other's; days of two zones are compared by their instants, so whoever wants days alone gives the first and last day. A period that lies within another also overlaps it, unless they are the same (a reading of `avgcqd`). A quarter is the calendar's; a body's fiscal quarter is given by its two days. On which day a week begins is a researched fact of the place's profile, never assumed. The main tradeoff: until a source is found for Oakland, no figure there can be combined by the week, where assuming Sunday or Monday would have answered at once and perhaps wrongly.

One smaller tradeoff: days of two zones are gone through one by one where both periods are loose. Two loose centuries in zones that never share a midnight ("19XX" in Los Angeles and in Halifax) take about 2.7 seconds. In one zone nothing is gone through.

## What is left open

- On which day a week begins in Oakland and its county. Two web searches found no law that names it. Until then a week there is undetermined (`week_start_absent`), as the contract says.
- For the canon: `cgwq62` could name the day a week begins on among a profile's researched facts. The sentence is in the unit's page.

No fault of this unit is known. No question is raised for Bob.

## Notices

- Closed by this pull request: `nq4sp2nja` (`3gq50j`, on `found/jurisdictions`). How files of a register stand beside each other asks nothing of a package that holds places' facts.
- None is open on `found/civil-time` or `edge/words`.
- `canon notices --below` also names notices on the packages whose words `edge/words` holds. Each is about that package's own code, which this branch doesn't touch: it adds words for `found/civil-time` alone. Those of item 714 on `substrate/money` will use what comes here, and are met when its sums are written anew. By package:
  - `slice/public-read`: nkj0kn8ec (y830vm)
  - `tool/case-checker`: nq2hqr0zk (mtb4xp)
  - `intake/acquisition`: nr3kac6vw (contentOf), nnht6tt7j (PlaceOutside), n0zwtcdgs (xjdx5a), n1n934d00 (cjsybp), n3cx6qkb4 (rvqh7x), n7zyr13hm (edrfst), na52qc09t (hptb16), njvvn30w9 (a6w5vr), nnhw9c918 (ex1kd2), nt0sv4cvt (xycnc7), nt7g2rpeq (6x5p7p), nz97qgqbb (ve4433), nzg5cefm2 (602wa6)
  - `intake/capture`: n21ezc6dk (3gq50j), nshqa39fs (3ztv17)
  - `kernel/provenance`: nc81j0dzq (v0y95w), nzc2vycb5 (xvmk0h), ng5b8q78a (3gq50j)
  - `slice/action`: nrc1mh7ag (RemovedUnderHold), nneeqyyyj (zvg7vw)
  - `slice/bias`: n3nphjad9 (y830vm)
  - `slice/case-document`: nacsc5zn1 (t5w5rx), npm2gc6pc (mtb4xp), nd747wqt2 (e2accy)
  - `slice/case-facts`: njmxs004w (vkn739), nce1g47p3 (62dj9f)
  - `slice/case-judging`: ntq7z3j2m (vkn739), natfn8enq (e2accy)
  - `slice/content`: nnvqx8dy3 (coverDocument)
  - `slice/contradiction`: n0febwv3y (CandidateShown), np4yqcjs2 (startContradiction), nvjy63jwf (pairsToJudge), n8r6sp0a0 (RecommendationShown), n0fcppb25 (mb1ahy), nc85fdcgd (08rvry), nqn2wz9ev (gkan9r)
  - `slice/determinations`: np71q4whx (e2accy)
  - `slice/docket`: nc2c5ew9c (HomeDetails), nw64wzkr0 (PlacingBar), ng4vytzhb (placeEntry), ne7b6y98g (t5w5rx), nmkxs8sep (vkn739)
  - `slice/filings`: nycr84pmv (FaceLine), nn26qb5gn (TextSent), nd769mwqm (TextCite), npkrne1nr (TextShown), n4n4mt5xs (TextMoved), nb42zqkk4 (Approval), nhhkz177h (approveText), n5vtqatjy (g65vv8), n04wdshqh (e2accy)
  - `slice/following`: n78qx3m7p (followWordsExpungedUnderHold), nakhwgshs (SecondLook), nvxazjeqv (FollowReading), npsqh258p (acceptFollow), nm7bt8c7x (Follow), ncayvgnvg (3gq50j)
  - `slice/import`: nwyam7e8z (mtb4xp)
  - `slice/inquiry`: nwzbapbnm (concludeQuestion), nwn652cc4 (makeTeamQuestion), n0x4kyta4 (QuestionAct), nsebscrpg (QuestionOrigin), nh6bnf90p (LegUncitable), nc31fb0qs (RequirementHeld), nb2csc3hn (drawingsMovedAfter), nv84d3xgn (acceptSuggestedVersion), nhcsqv9qm (LegMoved), n67v3w6ae (BasisShown), np5jffa8d (moveVersion)
  - `slice/network`: nhznt452y (t5w5rx)
  - `slice/operations`: npecr7ev7 (standingWordsExpungedUnderHold), nka9vbk56 (ActEntry), nhdkf31v4 (acceptStanding), naj2pg6qt (NotRunning)
  - `slice/registers`: n5xgxk5p4 (expungeRegisterWords), new10q472 (importRegister), nrn5g6s3d (Searched), n2363re3q (readingRows), nz270fskv (FileOrigin), n1h7danhm (RowRemovedAlready), nxtynbw0y (ImportReading), ndq3mkvfv (StatementMalformed), nkd028mj3 (3gq50j), ns51gq5c6 (6w0wxd)
  - `slice/restore`: n049b2t3n (m99y27), neqnpx95g (v0y95w)
  - `substrate/datasets`: n09de5ydk (supersessionsOf)
  - `substrate/entities`: nxztk9rnq (vkn739)
  - `substrate/money`: nzc6x7mf5 (Summable), n14t40wmy (n8e337), n1t7s6dg0 (avgcqd), n30564cdd (08rvry), nge3j8k0e (hbn2e5), nk8rfxazz (hjgryg)
  - `slice/projects`: njmekaycm (rdj7v6), ndqwb1yt1 (OpenedReader)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
