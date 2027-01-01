# flb2-j5: account

Committed on claude/sm-b3-j5 (one commit, on claude/sm-b2-r5), not pushed; no pull request. The unit's page: /home/user/sm-b3-j5/docs/engineering/slices/port/owed/flb2-j5.md (it has the answers that move, and "Must act": none). Tests of the five changed packages pass (`pnpm check`), biome is clean, and calc, words, ui/subjects, calendar, analysis, datasets, obligations, interpretation and app/plane typecheck. Dependents' tests were not run: ci does.

**Done.** Points 2 to 4 of `n81025sf8`; point 1 is in place from r5 and untouched. Packages (five): found/jurisdictions, found/civil-time, found/recognisers, substrate/money, substrate/money-sums. No new code, so edge/words is not changed. found/recognisers now depends on found/id-spaces (`systemOf`); the lockfile has it.

**Contract changes**
- found/jurisdictions `Profile` (comment: whose three facts are, `office_closures`); new `bodyLevel`, `bodyLevels`, `BodyLevel`. Users: civil-time, recognisers.
- found/civil-time `fiscalPeriod` (optional `level`; undetermined where the level isn't known), `FiscalTrace.level?`, `RuleTrace.officeZone?` and `officeClosures?`; comments of `evaluateRule` and `ReasonCode` (`receipt_withheld`).
- found/recognisers `PracticeValue.bodies`; comment of `TemporalWhy`. A calendar's reading keeps for whose bodies its system publishes; the recognizer's version is 2.
- substrate/money `FiscalYearUnread`, comment.

**Notices** for whoever lands it to close: `n81025sf8`; `nbzr8gmdt` (recognisers: three stale titles) and `nk7v8fv17` (money: nothing to change), both looked at against the entry. Open on the packages and not touched: `nbpt7z43f`, `ny5j1sk55` (money), `n8zddmx2v` (money-sums).

**The law read.** leginfo.legislature.ca.gov answers a program with a challenge (403): blocked, not tried again. The sections were read in the Legislature's own bulk file (downloads.leginfo.legislature.ca.gov, pubinfo_2027.zip, of 21 December 2026): Code Civ. Proc. §§ 10, 12, 12a, 12b, 12c, 135; Gov. Code §§ 970, 6700, 6800, 7922.535, 13290, 29001, 43120. 31 U.S.C. § 1102 on uscode.house.gov. Not read again: Oakland's Charter § 800 and Mun. Code § 2.20.160, so those facts keep NOT_YET_REREAD. The dates in the rows were counted by hand before the tests were run.

**Technical decisions, each with its cost**
1. A body's level comes from the profiles by its exact name (offices, and issuers of sources). Cost: few bodies are named; see the question below.
2. The federal year is an entry with `level` and no `body`, not a second `*`. Cost: two ways to say a level; in return every reader of `*` goes on finding one.
3. `*` leaves out districts, since Gov. Code § 970(a) lets one adopt another year. Cost: a school district's year is undetermined until a profile names it.
4. A `*` with no levels is every body's: only callers make one (money, case-facts and the checker rebuild one year so); `validate` refuses it in a profile.
5. § 12b stands per deadline and not on the computation, because `anti_slapp_motion` and `claim_suit_after_rejection` are filed in court, where the City's closing moves nothing. The two grand jury times that a city answers under are left out too (the comments go to the presiding judge). Cost: if § 12b does reach those, the day told is one day early, never late.
6. Where the level isn't known or an office's own list isn't held, the last day is by the courts' list alone, as the contract now says: it may be early, never late. Cost: no second date is shown for it.
7. The whole day of receipt, and close of business, go by the office's zone, not the cutoff alone: with the cutoff alone, a request that arrives after midnight in the place and before it at an office further west would be told a day late. A due day with no time stays in the governing zone.
8. A meeting's body that no profile names (most committees) is the City's where the calendar is at an address of the City's system. Cost: a calendar with no address, or another's, tells no date for minutes.
9. A figure already placed in a year stays placed (money's contract says so); nothing is installed, so none is held wrongly.

**For the lander.** sm-22-m, sm-b2-x and w14-action-dates touch some of the same packages: look before the pull request.

**Possible question for Bob** (entry `8x80j0`, or `xsghym`; it changes what members see). Context: until now an amount labelled "FY2026" for any body was placed in the year from 1 July. A federal agency's begins on 1 October, and Civicsmith knows the level of only the few bodies a profile names, so an amount of, say, a City department that no profile names can't be placed for certain.
- Option 1 (built, recommended): its year reads "undetermined", with why, until a profile names the body or its level. Cost: such amounts aren't added up by fiscal year though July would nearly always be right.
- Option 2: take July's year for a body nobody knows, and say that it is assumed. Cost: a federal agency's or a district's amount may stand in the wrong year.
- Option 3: let a member say a body's level, or its year, once. Cost: a new act and screen; it can follow option 1.
Recommended: 1 now, by "Undetermined is a first-class answer" (`8ghvb1`), and 3 if it proves a burden. Do you agree, Bob?
