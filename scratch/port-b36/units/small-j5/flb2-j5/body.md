Minutes, fiscal years and an office's closed days were applied to bodies they don't hold for. This change makes the profiles say whose each one is, and `found/civil-time`, `found/recognisers`, `substrate/money` and `substrate/money-sums` go by it. It meets points 2 to 4 of the flaw notice `n81025sf8`; point 1 came with pull request 925.

## What it does

- **Minutes.** The profile says whose the 10 business days are: the City's. The recogniser gives a date for minutes only for a body whose practice it is.
- **Fiscal years.** A profile gives a year for a named body, or for the bodies of a level. The state's and a county's begin on 1 July, a federal body's on 1 October. A city or district that no profile names, or a body of unknown level, is undetermined, with why.
- **Profiles that disagree.** A level's year is compared however each profile gives it. Where they differ it is withheld, with each value.
- **An office's own clock and closed days.** The day of receipt, a cutoff and the close of business go by the office's zone. A last day moves past the days on which the office itself is closed (Code Civ. Proc. § 12b).
- **Closed days that aren't known.** Two days are shown, the last day and the next open one, and the office is told as overdue only after the later.
- **Words and screen.** `edge/words` has the words of two new notes. `ui/subjects` tells a date left open by an office's closed days as from the first day to the last. The calendar file of `slice/action-dates` gives the right reason for such a date; it said that "the day it goes by isn't known exactly", also for three older notes, which are mended with it.

| What | Of whom | Before | After |
|---|---|---|---|
| August 2026 | United States Congress | FY2026-27 | FY2026 |
| August 2026 | a district, a city no profile names, or a body of unknown level | FY2026-27 | undetermined |
| `records_response`, received 30 August 2026 | City | 9 or 10 September | 10 September |
| `claim_presentation_injury`, from 9 March 2026 | City | 9 September | 10 September |
| `claim_board_action`, from 26 July 2026 | City | 9 September | 10 September |
| `claim_board_action`, from 26 July 2026 | County, state, district, unknown level | 9 September | 9 or 10 September |

The rest of the dates that move are in `docs/engineering/slices/port/owed/flb2-j5.md`.

## How it was checked

- A blind check found eleven faults. All were real and are mended here.
- Before `main` was merged in, `pnpm check` passed for jurisdictions, civil-time, recognisers, money, money-sums and edge/words, and calc, analysis, datasets, calendar, obligations, interpretation, ui/subjects and app/plane type-checked.
- `main` was merged in twice, without a conflict, the second time for pull request 933. After that `pnpm check` passed for `edge/words` and `slice/action-dates`; `ui/subjects` passed after the first merge. The rest is left to `ci`.
- Expected dates in tests for the County, the state and an unknown level now have two days where they had one, because the answer changed.
- One mend has no test of its own: where the profiles disagree on the year of whoever isn't named, a label that names nobody is no longer placed or suggested by the years of the bodies they name.

## Contract changes, and who must act

Nobody has to act: what each change asks of another package is done here.

- **`found/jurisdictions`:** the comment of `Profile`; new `bodyLevel`, `bodyLevels`, `BodyLevel`. Must act: none.
- **`found/civil-time`:** `fiscalPeriod` takes `level`; `FiscalTrace.level`, `RuleTrace.officeZone` and `RuleTrace.officeClosures` are new and may be missing; `NoteCode` gains `office_closures_open` and `close_of_business_withheld`; comments of `evaluateRule` and `ReasonCode`. Must act: none. `ui/subjects`, `edge/words` and `slice/action-dates` take the new notes here.
- **`found/recognisers`:** `PracticeValue.bodies`; the comment of `TemporalWhy`; the recogniser's version is 2. Must act: none.
- **`substrate/money`:** `FiscalYearUnread.years[].level`, which may be missing, and its comment. Must act: none.

## Technical decisions (text for a harvest map §6 item)

**Minutes, fiscal years and closed offices go by the body they are of** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). For points 2 to 4 of `n81025sf8`. (1) A body's level comes from the profiles by its name. *Tradeoff:* few bodies are named, so many are undetermined until a profile names them. (2) `*` holds only the state and counties; *reading* of Gov. Code §§ 970, 29001(e) and 43120: a city or district may have another year than July's. *Tradeoff:* such amounts aren't added up by fiscal year. (3) *Reading* of `xsghym`: a named body whose year no profile gives is held undetermined, never placed by the team's year. (4) *Reading* of `2nbjma`, `rctqk2` and Code Civ. Proc. § 12b: where an office's closed days aren't known, both days are shown, and it is overdue only after the later. *Tradeoff:* every such deadline of the County, the state or a district reads as undetermined. (5) *Reading:* § 12b isn't applied to what is filed in court, nor to comments on a grand jury's report. If it reaches those, the day told is too early, never too late. (6) Receipt and close of business go by the office's zone. (7) A meeting's body that no profile names is the City's where the calendar is on the City's system; elsewhere no date for minutes is told. (8) A figure already placed in a year stays placed.

## Left open

- **An office closed for several open days running** may have a later last day than the two shown. The contract's note and the words the member reads both say "or later". By the contract this isn't a fault: overdue is promised only after the latest day told (`rctqk2`). It does mean that such an office could be called overdue too soon, until its closed days are held in a profile.
- **Closed days of the County, the state and districts** aren't held. Researching them would narrow most two-day answers to one.
- **Questions for Bob:** none raised. What to do with the year of an unknown body is settled by `xsghym`, and showing both days by `2nbjma` and `rctqk2`.

No known fault of this unit is open.

## Notices

`n81025sf8`: points 1 to 4 are met, but **it should not be closed with this pull request as it stands**. At 19:52 UTC, as this unit was being finished, it took in a further flaw, about which of the profile's offices a kind's venue is. That one only affects the order in which `slice/action` offers kinds, isn't touched here, and would be lost by closing.

`nbzr8gmdt` (`found/recognisers`) and `nk7v8fv17` (`substrate/money`) ask only for the new title of `vkn739`, which this branch's citations have. They are left open for the coordinator to close.

This lands past the following notices, by item 533. Each was read, and none is about anything this change touches.

- **What a package keeps of an expunged document**, a job of its own in each: `nbpt7z43f`, `n8zddmx2v`, `nnkv475yw`, `n0yvv2abf`, `n3j4w5ps3`, `nm0cjpkhb`, `npgyc4c6c`, `nr991nqsq`, `nh6ngtmtb`, `nyf25jxyw`; and `n9451g4j7`, `nxh1d8dm8`.
- **Text kept inside the team that reaches the assistant**, which needs `keptFrom` asked in each: `ny5j1sk55`, `nmsnp2n9k`, `nzyzy66w2`, `n4v6swqf7`, `n9mqv0s0c`, `n07h8sw8j`, `ng824g28q`, `nbnvd8dr9`, `nh2xfqeqs`, `nec5t75vb`.
- **A passage taken out of a document that stays**: `nzqt6b68z`, `npcgem4bx`, `nd40xjwgh`, `nesz30c95`, `n4fh9ga3g`.
- **The change to `vkn739` on phone numbers**, in packages or lines not touched here: `n5y9wvbbf` (`ui/subjects`), `np0cg8nfd`, `n4v1a2xx0`, `n990hegzh`, `nvvxm9m1n`, `n04n9c37c`, `n5bvm445r`, `ny0rka9bc`, `nja4j5qwd`, `nqtfgkrv0`, `nrbc6ntyd`, `n63npa5s1`, `nb021mxsq`, `nwa6p886w`, `n9kde17j9`, `neh36vsrc`, `ndxj3sn5p`.
- **Findings against an office, cases and determinations**: `nnp66pceb`, `njtd3tgv7`, `npry4jngr`, `nzpfy7hjd`, `n3fd68j9k`, `nmv8bna9w`, `nn1h913mj`, `n9xwqhfc7`, `n45k6r0ge`.
- **Letters and filings**, whose contract job comes after wave 14: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.
- **What a plan needs to read**: `nkx9tt3h6`, `naj94e2yr`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
