`intake/file-tools` holds the outside security tools a team chooses: the catalog, their keys, budgets and use, and the one door by which anything reaches one. `intake/file-safety` says whether a file may be used, and keeps no tool any more. This is the second and last job of the division Bob approved (`qy191a3bt`, harvest map §6 items 762 and 775). The canon's entries are folded (`9td2dh`, `5e6awq`, `jz11mv`).

## What it does

- **`intake/file-tools`** is new: the contract from its paper (26,753 bytes), the code and cases moved, its own tables, sealed keys, items for administrators, lists of web reputation and hourly figures for log tools.
- **`intake/file-safety`** loses those items, and has a slot (`registerOutsideTools`) that the new package fills. It gives it `lookUpAgain`, `armFileSafety` and `figuresOf`. Its contract has 86,792 bytes, down from 91,074, and so is under the 90,000 past which one is cut again.
- **`app/plane`, `edge/words` and `ui/settings`** take the tools from the new package. No screen says anything else than before. `intake/safe-views` changes in its tests alone.
- **Mended on the way**, all of them faults of the moved code:
  - A tool of web reputation turned on while a file's addresses were being looked up was not asked about that file for a week. A look begun before now asks nothing more, and leaves the file due.
  - What such a tool said before it went off counted at once when it was on again. It is now forgotten, and the file reads `address_waiting` until the tool is asked.
  - A fetch of a tool's list that was cut short, or the asking for the scanner's signatures, was made again only after six hours. It is now made again within minutes.
  - A tool removed, spent or barred while the scanner's catalog couldn't be had was told as `not_ready`, so a file was noted as not scanned by a tool the team had no more.
  - A tool removed, or barred by the catalog, during its test was still called and then put `on` or `test_failed`.
  - Testing a log tool that was on dropped the hours it was still owed.
  - A late answer about an hour's figures, after the tool went off and on again, moved back the hour they are sent from.
  - The last hour of the two days for which figures are tried was dropped an hour early.
- **A weekly scan** of a file, or of its safe copy, notes it as not scanned by a tool that can't be called for now (`n3dq9nmbv`).

What was done otherwise than the plan said, and what others owe: `docs/engineering/slices/port/owed/fs-file-tools.md`.

## How it was checked

- A blind check gave five findings, two of them the same fault. All are mended (762a96f27). No checker has read that mend blind; the landing session read its source changes and found nothing.
- `pnpm check` passed for `intake/file-safety` and `intake/file-tools` after the mend, and for `edge/words` and `app/plane` after `main` was merged in, since both sides changed them. It passed for `intake/safe-views` and `ui/settings` before the mend, which changed none of their files. The whole repository type-checked then too.
- The findings have cases of their own, new or extended. The like fault in the asking for the scanner's signatures has none.

## Contract changes, and who must act

- `intake/file-safety`: the tools' items moved to `intake/file-tools`; new are the slot, its types, `lookUpAgain`, `armFileSafety` and `figuresOf`. `secrets` and `figures` of its start may be left out and are unread. Must act: nobody beyond this pull request.
- `intake/file-tools`: new.
- `canon merged --dry-run` says that the merge raises no contract notice.

## Decisions, as the text of a harvest map §6 item

> **The outside security tools have their package, `intake/file-tools`** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). It is the second job of items 762 and 775, and ends the division of `intake/file-safety`. (1) A look at a file's addresses goes under its own claim: one begun before a tool was turned on asks nothing more after the call in hand, and the file stays due. *Tradeoff:* the address in hand at that moment may be asked about twice, and is counted twice. (2) *Reading:* what a tool of web reputation said before it went off counts no more once it is on again (`ggtd9f`). *Tradeoff:* files read `address_waiting` until it is asked. A tool tested while it is on keeps what it said. (3) What is fetched for a tool is put off five minutes while it is asked for, and for its full time only once done. *Tradeoff:* a scanner that is stopped each time is asked every few minutes. (4) A log tool on already and tested again is owed the figures from the first hour it was not sent. (5) A lasting cause for sending nothing (removed, off, spent) is told before a passing one. (6) `figuresOf` answers `null` for an instant that begins no whole hour. (7) `edge/words` has the states of a tool in a vocabulary of their own; the English is the same.

## Left open

- `secrets`, `figures` and `TOOL_KEY` stay in the contract of `intake/file-safety`, unread, until the eighteen tests' worlds that still give them are next opened. No behaviour hangs on them.

Known faults: none. Questions for Bob: none.

## Notices

- **Met, and closed by this pull request:** `n3dq9nmbv` (`startFileSafety`), both points: the weekly scan above, and the contract now says that an hour's figures are tried for two days and then sent no more.
- **Open notices it lands past** (item 533). Each was read. All are on packages that `app/plane` starts or `edge/words` has words for. The branch changes neither those packages nor how they are used, and none of the notices is on file safety or its tools, so it can neither meet nor worsen what they say.

  - `intake/gathering`: nrwahawp8 (forgetRequestsUnder)
  - `slice/public-read`: nkj0kn8ec (y830vm)
  - `slice/inquiry`: nwzbapbnm (concludeQuestion), nwn652cc4 (makeTeamQuestion), n0x4kyta4 (QuestionAct), nsebscrpg (QuestionOrigin), nh6bnf90p (LegUncitable), nc31fb0qs (RequirementHeld), nb2csc3hn (drawingsMovedAfter), nv84d3xgn (acceptSuggestedVersion), nhcsqv9qm (LegMoved), n67v3w6ae (BasisShown), np5jffa8d (moveVersion), nafkzvvdn (gse9ge), nwcd1neqz (m9mq7p), nd8ap6bdj (qcd0r4)
  - `slice/question-reading`: nxmts7eb0 (strengthOf)
  - `found/jurisdictions`: nmvd3eyt2 (publicRegisters)
  - `intake/acquisition`: n49q578sx (readAgain)
  - `intake/interpretation`: n16etbncm (declineReading)
  - `slice/contradiction`: n0febwv3y (CandidateShown), np4yqcjs2 (startContradiction), n8r6sp0a0 (RecommendationShown), n0fcppb25 (mb1ahy), nc85fdcgd (08rvry), nqn2wz9ev (gkan9r), n3qjgaqkj (m3g05t), nmvekp1jh (66gtrm), nvp06gxkf (6yqdpr)
  - `slice/docket`: nc2c5ew9c (HomeDetails), nw64wzkr0 (PlacingBar), ng4vytzhb (placeEntry), ne7b6y98g (t5w5rx), nmkxs8sep (vkn739), nwmx1y059 (yq4kcs), nftkqxdkn (jp8djv)
  - `slice/export`: n7gkjtvqd (pv4be6)
  - `slice/following`: n78qx3m7p (followWordsExpungedUnderHold), nakhwgshs (SecondLook), nvxazjeqv (FollowReading), npsqh258p (acceptFollow), nm7bt8c7x (Follow), ncayvgnvg (3gq50j), n3kk52dev (mwn6jz)
  - `slice/import`: nwyam7e8z (mtb4xp)
  - `slice/network`: nhznt452y (t5w5rx)
  - `slice/publication`: nh4r66rgp (rjqgja), nn0bvdwv0 (k8jkfx)
  - `slice/registers`: n5xgxk5p4 (expungeRegisterWords), new10q472 (importRegister), nrn5g6s3d (Searched), n2363re3q (readingRows), nz270fskv (FileOrigin), n1h7danhm (RowRemovedAlready), nxtynbw0y (ImportReading), ndq3mkvfv (StatementMalformed), nkd028mj3 (3gq50j), ns51gq5c6 (6w0wxd), ncfd20abg (openRegisterProposals)
  - `slice/review-copies`: nzp6r9we3 (vkn739)
  - `substrate/analysis`: n2wrjj1pq (Terms), nttt31fzc (acceptCalculation)
  - `substrate/datasets`: n2kv4he5b (adoptBinding)
  - `substrate/entities`: ndh5n0xm9 (entityOf)
  - `substrate/interest-checks`: n0495kr1t (defineCheck)
  - `substrate/norms`: n9b2p9a74 (normOf)
  - `substrate/organisations`: n4abmhts1 (importSourceLines)
  - `substrate/ties`: nnq934nwd (withdrawConnection)
  - `substrate/time`: npj26shyn (importSourceRows), n4ekap81t (eventsOutside)
  - `slice/case-facts`: nk9v8h8fs (vdyj3p), nkbsefffz (rjqgja), ns23mdbj0 (vkn739), nwygsmhfd (k8jkfx)
  - `tool/case-checker`: nht6agymd (k8jkfx)
  - `slice/action`: nrc1mh7ag (RemovedUnderHold), nneeqyyyj (zvg7vw)
  - `slice/case-judging`: n7aqs4ssz (vdyj3p), n8jb54py3 (rjqgja), ng7bjf55w (vkn739), nhvjbqsyj (k8jkfx)
  - `slice/determinations`: np71q4whx (e2accy)
  - `slice/filings`: nycr84pmv (FaceLine), nn26qb5gn (TextSent), nd769mwqm (TextCite), npkrne1nr (TextShown), n4n4mt5xs (TextMoved), nb42zqkk4 (Approval), nhhkz177h (approveText), n5vtqatjy (g65vv8), n04wdshqh (e2accy), nt6ptzn01 (vfprv3), n0eydwcsg (mnvwe4), ntgfk1rjj (0c0fxw)
  - `slice/projects`: njmekaycm (rdj7v6), ndqwb1yt1 (OpenedReader)
  - `slice/understanding`: nx6xfn98f (startUnderstanding), ntz2fwgdq (HypothesisUnknown), nzqzsrf99 (askOfNoticed), nsht4gy8k (NoticedDecided), ndbpzm81t (reevaluations), nczwdz661 (mtb4xp), n9afjn1h6 (rmtb4v), naez1mmka (1z5vwa), ngk368b6t (z0917b), njr0p8ns4 (ar00xf), nkdnqpy8e (y830vm)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
