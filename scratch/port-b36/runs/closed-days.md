# Closed days of the County, the state and the districts (notice nnnrew9xp)

All sources below read 26 December 2026. Nothing in the repository was changed.

## What the notice needs, and the form on main

- `packages/found/jurisdictions/src/profiles/oakland-alameda.ts`: `OFFICE_CLOSED` (lines 35-48) has one entry, `bodies: ["city"], closures: "city"`, cited to Code Civ. Proc. §§ 12a(a), 12b. Used as `office_closures` by the records and claims deadlines.
- A body's days are a `holidays` entry: `{year, list, citation, days: [{date, name}], status, basis}`; a dated basis is `YYYY-MM-DD <address>`. The City has 2026 and 2027, so those are the years needed. (2018 and 2020 exist for the courts only.)
- `office_closures` is keyed by LEVEL (`county`, `state`, `district`, `city`), not by body. One list then speaks for every body of that level.
- In `packages/found/civil-time/src/rules.ts` (`mayMove`), once a level has a list whose years are held, its last day is shown as CERTAIN; "or later" goes. So a list known to be incomplete must not be put in: it would call an office overdue too soon. That is why the state and the districts below are left out, not partly filled.
- § 12b, the law it stands on: "If any city, county, state, or public office, other than a branch office, is closed for the whole of any day, insofar as the business of that office is concerned, that day shall be considered as a holiday for the purposes of computing time under Sections 12 and 12a." It asks whether the office IS closed, not whether staff have a paid holiday.

Address of all code sections below: https://downloads.leginfo.legislature.ca.gov/pubinfo_2027.zip (file dated 21 Dec 2026; the codes with the amendments effective 1 January 2027). The text in force during 2026: https://downloads.leginfo.legislature.ca.gov/pubinfo_2025.zip (listed 29 Nov 2026). The page site leginfo.legislature.ca.gov/faces/ refused every section page (403, a browser challenge); the download host is the Legislature's own and is the one the profile already cites.

## 1. County of Alameda: SETTLED for 2026 and 2027

**Source.** County of Alameda, "County Holidays", https://www.acgov.org/government/holidays.htm : "County offices will be closed on these days:" followed by the lists. This says offices closed, which is what § 12b asks.

| 2026 | 2027 |
|---|---|
| Thu 1 Jan New Year's Day (*) | Fri 1 Jan New Year's Day |
| Mon 19 Jan Martin Luther King Jr.'s Birthday (*) | Mon 18 Jan Martin Luther King Jr.'s Birthday |
| Thu 12 Feb Lincoln's Birthday (*) | Fri 12 Feb Lincoln's Birthday |
| Mon 16 Feb Washington's Birthday (*) | Mon 15 Feb Washington's Birthday |
| Mon 25 May Memorial Day (*) | Mon 31 May Memorial Day |
| Fri 19 Jun Juneteenth (*) | Fri 18 Jun Juneteenth (observed) |
| Fri 3 Jul Independence Day (observed) (*) | Mon 5 Jul Independence Day (observed) |
| Mon 7 Sep Labor Day (*) | Mon 6 Sep Labor Day |
| Wed 11 Nov Veterans Day | Thu 11 Nov Veterans Day |
| Thu 26 Nov Thanksgiving | Thu 25 Nov Thanksgiving |
| Fri 27 Nov day after Thanksgiving | Fri 26 Nov day after Thanksgiving |
| Fri 25 Dec Christmas | Fri 24 Dec Christmas (observed) |
| | Fri 31 Dec New Year's Day 2028 (observed) |

(*) The page as displayed today shows only the 2026 days from November on; the eight earlier ones are still in its source, inside an HTML comment (days gone by, taken off view). They are confirmed by a second County document, which gives the same date for every day of 2026 and of 2027 above: the calendar of pay periods in the agreement attached to the Board of Supervisors' item "SECOND READING - CONTINUED FROM 7/14/26", https://www.alamedacountyca.gov/board/bos_calendar/documents/DocsAgendaReg_08_04_26/GENERAL%20ADMINISTRATION/Regular%20Calendar/Human%20Resource%20Services_409309.pdf (e.g. "INDEPENDENCE DAY OBSERVED 07/03/26", "NEW YEAR'S OBSERVED 12/31/27"). It is cited for the dates only; it is about pay, not closing. Whether the Board adopted that agreement was not read.

**The law behind it.**
- Gov. Code § 24260: "In all counties county officers shall keep their offices open for the transaction of business during such hours and on such days as are fixed by the board of supervisors by ordinance or resolution." So the County's own act governs, not the state's list. § 6700(a)(23)(B) (2026: (a)(20)(B)) also keeps several state holidays from a county unless it adopts them.
- County Administrative Code § 3.16.010, "Holidays defined", as amended by Ordinance O-2018-56, passed 9 October 2018: https://www.acgov.org/board/bos_calendar/documents/DocsAgendaReg_10_09_18/GENERAL%20ADMINISTRATION/Regular%20Calendar/FINAL_BOARD_LTR_100218_ADM_CODE.pdf . It lists the days above without Juneteenth, plus days appointed by the President or Governor "and approved in writing by three or more members of the Board of Supervisors".
- Weekends, § 3.16.010(B): if 1 Jan, 12 Feb, 4 Jul, 11 Nov or 25 Dec "shall fall on a Saturday, said holiday shall be observed on the preceding Friday ... on a Sunday, said holiday shall be observed on the following Monday."  (Gov. Code § 6701(d) lets a county set an alternate day for a Saturday.)
- Juneteenth: minutes of 6 June 2023, item 76, resolution R-2023-284, "observed paid holiday for all eligible County of Alameda (County) employees effective 6/19/23", and first reading of an ordinance adding it to § 3.16.010, continued to 13 June 2023: https://www.acgov.org/board/bos_calendar/documents/AgendaReg_06_18_24/DocsAgendaReg_06_18_24/GENERAL%20ADMINISTRATION/Regular%20Calendar/Minutes_06_06_23_amended6-18-24.pdf

**Not certain.**
- The Administrative Code as it stands today was not read (its publisher's site is refused); nor the second reading of the Juneteenth ordinance. The County page doesn't depend on either.
- The Board may add a day by the writing of three supervisors; none is on the page.
- The page speaks of "County offices" as a whole. Offices with their own calendar were not checked. The Law Library, not the County's own office, appears in a search result with another list.
- No year other than 2026 and 2027 is on the page. No closing between Christmas and New Year is on it.

**Differences from the lists held.** Not in the County's list though in the courts': 31 March 2026 and 9 April 2027 (Farmworkers Day), 25 September 2026 and 24 September 2027 (Native American Day). The only weekday in the County's list that the `judicial` list held on main lacks is 31 December 2027. So for a deadline counted on `judicial`, holding the County's list makes the last day certain and moves it past one more day only, 31 December 2027.

**What the table would hold.** Two `holidays` entries, `list: "county"`, years 2026 and 2027, with the days above; and in `OFFICE_CLOSED` `{bodies: ["county"], closures: "county", citation: "Cal. Code Civ. Proc. §§ 12a(a), 12b"}`.
- citation: `County of Alameda, "County Holidays": "County offices will be closed on these days"; Alameda County Admin. Code § 3.16.010`
- basis 2027: `2026-12-26 https://www.acgov.org/government/holidays.htm`
- basis 2026: the same, then `; 2026-12-26 <address of Human%20Resource%20Services_409309.pdf above>`

## 2. State of California: NOT SETTLED (statutes read; they conflict, and the state's own calendar can't be reached)

What the statutes say:
- Gov. Code § 11020(a): "Unless otherwise provided by law, all offices of every state agency shall be kept open for the transaction of business from 8 a.m. until 5 p.m. of each day from Monday to Friday, inclusive, other than legal holidays. However, any state agency or division, branch, or office thereof may be kept open for the transaction of business on other hours and on other days". It lets an office close on a legal holiday; it doesn't say that it does. (b) puts an agreement with staff above it.
- Gov. Code § 6700(a) is the long list of "holidays in this state", with Lincoln Day, Lunar New Year, Columbus Day, Admission Day and others.
- Gov. Code § 19853(a)(1) is the shorter list of days state employees have off. In force in 2026 (Stats. 2025, ch. 358): 1 January, third Monday in January, third Monday in February, 31 March, last Monday in May, 4 July, first Monday in September, 11 November, Thanksgiving Day, the day after, 25 December, and days the Governor appoints. From 1 January 2027 (Stats. 2026, ch. 708): the same with **10 April in place of 31 March**; and the fourth Friday in September, but only "Upon appropriation by the Legislature" ((a)(2)). Juneteenth, Lunar New Year and others are each employee's own choice ((e)), so they close no office by that section. (g) puts agreements with staff above it.
- Weekends, § 19853(b): on a Sunday, the Monday after; 11 November on a Saturday, the Friday before. Nothing for any other holiday on a Saturday. So 4 July 2026, 10 April 2027 and 25 December 2027, all Saturdays, give no weekday.
- Gov. Code § 6703(a): "Public offices of the state, state institutions, and the University of California shall be closed on Admission Day." (b): closed on 11 November, with 10 November if a Saturday and 12 November if a Sunday.

Why it isn't settled:
1. **9 September** (Wednesday in 2026, Thursday in 2027). § 6703(a) says state offices "shall be closed"; § 19853 gives staff no such day. Which is followed can't be told from the statutes.
2. **Fourth Friday in September 2027** (24 September) hangs on an appropriation not looked up. It is in the courts' list anyway.
3. Agreements with staff, the Governor's appointments and an agency's own choice can each change the days. www.calhr.ca.gov, which publishes the state's holidays, is refused by the network settings; www.sco.ca.gov (the State Controller) answered 403.

Weekdays that § 19853 alone would give (a reading, not a list to hold):
- 2026: 1 Jan, 19 Jan, 16 Feb, 31 Mar, 25 May, 7 Sep, 11 Nov, 26 Nov, 27 Nov, 25 Dec.
- 2027: 1 Jan, 18 Jan, 15 Feb, 31 May, 5 Jul, 6 Sep, 11 Nov, 25 Nov, 26 Nov.

Useful all the same: every one of those weekdays is already in the `judicial` list on main. So for a deadline counted on `judicial`, the only day by which these statutes could move the state's last day further is 9 September. Still, the days a given agency closes beyond the statutes are unknown, so no list should be held on this ground alone.

What would settle it: the state holiday page of www.calhr.ca.gov (one host to allow), read for 2026 and 2027 and for what it says of Admission Day.

Seen in passing: the existing 2026 entry for `offices: ["State Controller"]` has the days of § 19853 as in force in 2026, and is marked NOT_YET_REREAD. § 19853 supports its days as staff holidays; the Controller's own calendar was not read.

**What the table would hold:** nothing new; the state stays as it is.

## 3. The districts: NOT SETTLED, any of them

**No statute found fixes their offices' closed days in general.** Gov. Code § 6702 closes on the § 6700 holidays the public offices "of a city" only. § 6704 lets a district's board make every Saturday a holiday. § 6700(a)(23)(B) leaves several state holidays out for a district unless its board adopts them. So each district's own resolution or calendar is the source.

| Body | Its own site | What statute gives |
|---|---|---|
| East Bay Municipal Utility District | www.ebmud.com refused by the network settings | nothing |
| BART | www.bart.gov refused | nothing |
| AC Transit | www.actransit.org refused | nothing |
| Oakland Unified School District | www.ousd.org refused | Educ. Code § 37220 closes the *schools*, not the offices; (a)(3) lets Lincoln Day be the Monday or Friday of that week; (a)(13) lets the board add days; (e) lets it move any but Veterans Day. § 45203 is classified staff's paid holidays (Sunday to Monday, Saturday to Friday). No dates follow for the office |
| Peralta Community College District | www.peralta.edu refused | Educ. Code § 79020 closes the *colleges* on named days (Sunday to Monday; Saturday to Friday except Lincoln Day) and lets the board move or add several. Not the district office |
| East Bay Regional Park District | www.ebparks.org refused | nothing |

- Alameda County Fire Department, a district whose board is the Board of Supervisors: its paid holidays were read in the item of 6 June 2023 (https://www.acgov.org/board/bos_calendar/documents/DocsAgendaReg_06_06_23/SITTING%20AS%20THE%20BOARD%20OF%20DIRECTORS%20OF%20THE%20ALAMEDA%20COUNTY%20FIRE%20DEPARTMENT/Regular%20Calendar/Human%20Resource%20Services_350778.pdf). They match the County's, but the text is on pay, a proposal, and doesn't say the office closes. Not enough.
- Other districts of the county were not looked for one by one.

**An obstacle even with sources:** the profile's `office_closures` names one list per level. Districts set their days each for themselves, so one district's calendar held for `district` would be told of all. Holding them needs a way to name the body in the contract; the notice's "for its level" doesn't fit districts.

**What the table would hold:** nothing; the districts stay as they are.

## How this was read

- Refused by the network settings, one try each: www.calhr.ca.gov, www.sos.ca.gov, www.ebmud.com, www.bart.gov, www.actransit.org, www.ousd.org, www.ebparks.org, www.peralta.edu, hrs.alamedacountyca.gov (the County's staff page), library.municode.com, and sixteen others tried in the same single round. Refused by the site itself: www.sco.ca.gov, leginfo.legislature.ca.gov/faces/.
- Web search was used only to find County pages. What its summaries said of the state's and EBMUD's days is not used here.
- Comparison with the `judicial` list was run against the profile file of this checkout (ebe363b2). That list for 2026 is itself marked NOT_YET_REREAD.
