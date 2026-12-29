# claude/sm-b7-days: the closed days of offices (nnnrew9xp)

**Result: nothing was changed, committed or pushed; no pull request. The County's list was left out, by step 2's own condition.** nnnrew9xp stays open.

## Why the County's list was left out
- The dates are right. Read again 27 December 2026: https://www.acgov.org/government/holidays.htm and the pay-period calendar of the County's agreement (address in $S/p18/runs/closed-days.md). Every date of 2026 and 2027 agrees in both; every weekday computed, all fall Monday to Friday. The eight days of 2026 before November stand only in an HTML comment of the first, and are confirmed by the second.
- `office_closures` names a list for a whole level. `substrate/calendar` (`src/due.ts`, `entryOf`, `levelOf`) takes an office's level only from the profile's entry in `counterparties` that it was made from, never from a member or a name. The profile's five entries hold one of level `county`: the Alameda County Civil Grand Jury.
- So the list would govern the grand jury alone. No source read says that it keeps the County's days; its own site, grandjury.acgov.org, is refused by the network settings (www.acgov.org/grandjury/ redirects there). Its last days would turn certain, and it would be called overdue a day sooner, on days not shown to be its own.
- Any other office of the County has an unknown level in the app, and gains nothing. Counted in a throwaway script for every start day from 1 January 2026 to 30 December 2027 under the 7 rules with `office_closures`: city, state and district unchanged; unknown level changed on 7 of 5,103 (rule, day) pairs, the first (`records_response` from 15 December 2027) from two days to undetermined, since 31 December 2027 then rolls into 2028, whose list isn't held; `county` changed on 4,345, by the grand jury's false certainty.
- Of the County's days only 31 December 2027 is missing from the `judicial` list.

## What would let the County in (not built)
Either the grand jury's own days are read, or `office_closures` can name bodies and not only levels (contract of found/jurisdictions, read in found/civil-time), the same change of form that the districts need. It is of use once the profile names an office of the County in `counterparties`. The two `holidays` entries can then be written from closed-days.md §1 as it stands.

## Text for the coordinator, if it is to be recorded as a ruling
"The County of Alameda's closed days are not used yet (decided by the session under Bob's delegation; not his words). They are published and read for 2026 and 2027, but a list holds for a whole level, and the one office of that level in the profile, the civil grand jury, isn't shown to keep them. An office whose days aren't known stays as it is (nnnrew9xp). Tradeoff: its deadlines go on showing two days."

## The other notices on found/jurisdictions
- **nwxac6e0a (372vkk): can be closed, asks nothing here.** Only the sentence on what an evidence package says changed. The two places cited hold routes of the third tier's guides and their test, neither about evidence packages.
- **nv7kvaqmr (d349za): main chain (item 1015, slice/filing-templates).** Not nothing: the template `TPL-oakland-account` has "How the two compare, in what we found: {{findings}}", which an account sent to the public or the press may no longer carry. Its mend hangs on what `{{findings}}` becomes.
- **nchv6b79j (3j86ah) and ndzf3kc45 (e9s7mm): main chain (item 995).** Both are about the lists of questions shipped as data of this package, whose form is pull request 1028's found/rule-questions. Not begun.

`canon notices --below found/jurisdictions` names only these five.

## The question
qanphsb1e on rctqk2: may the sessions read www.calhr.ca.gov and grandjury.acgov.org (recommended), the districts' six sites too, or neither. The recommendation leaves the districts for later: the profile names no office of a district, so no page would change.

## Undone
The PR of step 6 and the tests of steps 2 and 3, as nothing changed. No test was run. Throwaway scripts and the downloaded pages are in this folder.
