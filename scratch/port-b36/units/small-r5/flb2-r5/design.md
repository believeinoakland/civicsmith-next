# flb2-r5: design
1. Profile: `receipt.closures` names the closure list by which a venue's closed days are told, for the receipt rule and the day after a cutoff. A cutoff needs a receipt rule beside it (one holder of the list). validate: missing/unknown list = closures_unknown; cutoff with no receipt = channel_invalid at `receipt`.
2. Profile: `observed.bodies` (levels). Required unless the deadline is for one level; always among the deadline's levels. A deadline of one level holds for its own practice.
3. civil-time: receipt and cutoff roll on receipt.closures alone, also where the practice is counted beside. `receipt_closures_open` can no longer happen: removed. Practice: level in its bodies -> counted; another level -> no entry; unknown level or whose it is unsaid -> undetermined `practice_unstated`, no date.
Dates by hand: Fri 25 Sep 2026 + 10 = Mon 5 Oct (City open on the 25th; the 5th no holiday, Gov. 7922.535(a), CCP 12, 12a). County the same, received that day.

| fact | whose | who asks whose |
|---|---|---|
| venue.receipt, cutoff | venue.bodies; closed days: now receipt.closures | civil-time (venueHolds) |
| deadline.observed | now observed.bodies | civil-time |
| deadline.bodies | the law's | the caller (contract of RuleQuery) |
| grand_jury_* deadlines | said by nobody; Pen. 933(c), 933.05(b), 914.1: governing body = county, city, district; officer = county | mended: bodies |
| anti_slapp_motion | the team's own time in court; no body | - |
| closures (last day's roll) | the courts' list for every body, CCP 12a, 135: right; CCP 12b adds the days the office itself is closed | nobody: notice |
| records_response from 2027, business days | counted on the courts' list for every body; the section doesn't say; the City works on 12 Feb 2027 | nobody: notice |
| practice.minutes_due_days | the City's (OMC 2.20.160(A), its local bodies), on the City's days | found/recognisers doesn't ask: notice |
| fiscal_year "*" | state and local bodies; a federal body's begins 1 October (31 USC 1102) | fiscalPeriod gives it to every unnamed body: notice |
| venue.time_zone, counterparty.time_zone | that office's | civil-time measures a cutoff in the view's zone: notice (no shipped place has two zones) |
| time_zone, weekend, week_start, computation | the place's | - |
| holidays.offices | the offices named | civil-time (namesOffice) |
| hours of a counterparty, venue, pointer | that office's | the caller names the office |
| venue name, address, facts (fees) | venue.bodies | slices, by flb2-foia's Must act |
| records_help.portal, faster | the City's, each by its name | shown by name |
| evidence, templates, guides, forums, legal_facts | said in their words | - |
