# No closed days are held for the State Controller or the civil grand jury: neither site says on which days the office is closed

NOT BUILT. No line of the repository changes, so there is no commit, no push and no pull request. This is the account for Arch of item 1104 and notice `nnnrew9xp`.

Everything below was read on 31 December 2026, about 16:00 UTC, by curl. Copies: /tmp/claude-0/s/033419828868/scratchpad/p19/b19-closed/pages.

## What was read

**Civil grand jury** (grandjury.acgov.org). Read: the home page, https://grandjury.acgov.org/contact-us/ , /submit-complaint/ , /join-us/ , /reports/ , the complaint form (/wp-content/uploads/2023/01/AC-GrandJury-ComplaintForm-Fillable.pdf) and the final report of 2025-2026 (/wp-content/uploads/2026/06/2025-2026-Alameda-County-Grand-Jury-Final-Report.pdf, searched for holidays, hours and closing).
- They give an address, telephone, fax and mail address. None gives office hours, holidays or closed days.
- The one hit isn't about the office. The report's "The entire facility is closed on weekends and holidays" is said of the ECHO-J holding cells in the courthouse.
- "The jury meets on Wednesdays and Thursdays" (/join-us/) is about its sittings, not its office.

**The state** (www.calhr.ca.gov).
- "State Holidays", https://www.calhr.ca.gov/about-calhr/divisions-programs/personnel-management/leave-benefits/state-holidays/ . "2026 Holiday Dates": 1 January, 19 January, 16 February, 31 March, 25 May, Saturday 4 July ("employees shall receive holiday credit"), 7 September, 11 November, 26 November, 27 November, 25 December. The page calls them "state paid holidays", names Gov. Code §§ 19853, 19853.2 and 19854, and speaks of employees throughout. It says of no office that it is closed. It has no dates for 2027.
- The calendars for alternate work schedules, https://www.calhr.ca.gov/calendars-for-alternate-work-week-schedules/ (the Monday calendars of 2026 and 2027 read whole). For 2027 they mark as holidays 1 January, 18 January, 15 February, Saturday 10 April, 31 May, 5 July, 6 September, 11 November, 25 November, 26 November and Saturday 25 December. In both years 9 September is an ordinary day of 10 hours' work.
- Where CalHR does say that offices are closed, it says so apart from the holidays: "the decision was made today for state offices in the following locations to be closed tomorrow", 3 and 4 June 2020 (https://www.calhr.ca.gov/2020/06/03/some-state-offices-to-remain-closed-on-thursday/ and the next day's). A search of the site for "holiday closed offices" finds nothing.

**The codes** (https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip, file of 28 December 2026; the page site leginfo.legislature.ca.gov/faces/ answers 403). The text of 2025-2026 wasn't fetched again; /tmp/claude-0/s/033419828868/scratchpad/p18/runs/closed-days.md tells it.
- Code Civ. Proc. § 12b: a day counts if the office "is closed for the whole of any day". It asks about the office, not its staff's pay.
- Gov. Code § 6703(a): "Public offices of the state, state institutions, and the University of California shall be closed on Admission Day." (b) says the same of 11 November. No other day is named there.
- Gov. Code § 19853(a)(1): "All state employees shall be entitled to the following holidays", without 9 September. (c) provides for whoever "may be required to work on any of the holidays", and (g) puts an agreement with staff above it.
- Gov. Code § 11020(a): state offices "shall be kept open ... from Monday to Friday, inclusive, other than legal holidays". So on the other legal holidays of § 6700(a), such as Columbus Day, an office needn't be open. Nothing read says whether it is.

## Rulings

1. **The civil grand jury stays as it is.** Its own site gives no day, and by item 1104 "that office stays as it is". Nothing is taken from the County's calendar, whose own days were left out before for this same office. *Tradeoff:* its deadlines go on showing two days.

2. **The State Controller, and every other body of the state, stays as it is, in 2026 and 2027.** Three reasons:
   - CalHR gives the days staff are paid for, not the days an office is closed. That is another question than § 12b's.
   - Holding the list could only do harm. Every weekday in it, in both years, is in the `judicial` list already, by which these deadlines are counted. So the days themselves would move no deadline. The one effect would be to say that the office is open on every other weekday, and no source says that.
   - On 9 September the sources conflict: the law says state offices "shall be closed", and CalHR's calendar has staff at work. Held without that day, an office is called overdue a day too soon if it is closed. Held with it, a claimant who must present a claim by 9 September is told 10 September as certain, and is late if the office is open.

   *Tradeoff:* the State Controller's deadlines go on showing two days, though on most days of the year they would most likely be one.

3. **What was turned down:** holding CalHR's days for 2026 with 9 September added from § 6703(a). It never tells too early a day for the office, but it can tell a claimant too late a day; and 2026 ends today.

4. **The existing 2026 entry for `offices: ["State Controller"]` is left untouched,** `NOT_YET_REREAD` included. Its 11 days are the 11 of CalHR's page, so they are now supported as staff holidays. The entry gives them as the office's, which the page doesn't say.

## Which offices still show two days, and why

| Of whom | Why |
|---|---|
| State Controller, and all of the state | no source says when its offices are closed; the sources conflict on 9 September |
| Civil grand jury, and all of the County | the jury's site gives no days. The County's own are known (closed-days.md) but were left out earlier because the jury would be told by them |
| Districts | not looked for: Bob turned their sites down (item 1104) |
| A body whose level isn't known | could be any of these |

The City goes on showing one.

## For Arch

- **Text for docs/harvest/rulings/1104.md, in place of its last two paragraphs:** "*Read on 31 December 2026, both sites being allowed:* neither says on which days the office is closed. The grand jury's gives no hours and no days. CalHR's gives the paid holidays of the state's staff, and has them at work on 9 September, when Gov. Code § 6703(a) says that state offices 'shall be closed'. So by his own words both offices stay as they are, and go on showing two days. Nothing is folded: `rctqk2` holds as it is."
- **Canon:** no change. `rctqk2` holds, and is what the two days serve.
- **Question `qanphsb1e`:** can be closed with that text.
- **Notice `nnnrew9xp`:** recommended closed, nothing changed. It says itself that "A body whose days can't be found stays as it is", and all that Bob allowed has been read.
- **A way to one day on most dates, for the state alone; not built, and Arch's to weigh.** Let a closure list also hold days on which the office *may* be closed. By § 11020(a) a state office must be open on weekdays that aren't legal holidays, so two days would show only next to a legal holiday that the courts don't keep (9 September, Columbus Day and a few more). *Cost:* a new fact in the contract of `found/jurisdictions` and its reading in `found/civil-time`; the dates of the lunar holidays, each from a source; and an exception for closings announced for a single day, as in June 2020. *Recommended:* leave it until a deadline of the state's matters to a team.

## Notices met

`nnnrew9xp` alone, as above. `nef7ra074` and `ny8ssgn1b` on the same package are about reports of faults, not this unit. No new notice is raised.
