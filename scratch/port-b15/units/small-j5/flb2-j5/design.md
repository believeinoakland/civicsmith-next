# flb2-j5 design (n81025sf8, points 2 to 4; point 1 is in place: `business_days: "unstated"`, evaluateRule counts both lists)

Packages (5): found/jurisdictions, found/civil-time, found/recognisers, substrate/money, substrate/money-sums. No new code, so edge/words is untouched.

found/jurisdictions
- `bodyLevel(view, name)`: new item, the one holder of "at which level is the body of this name" (counterparties' body and `within`, issuers of sources); null where nobody says or they differ.
- practice.minutes_due_days.bodies: required by validate; joins what profiles must agree on.
- systems[].bodies: optional; whose meetings and records a system publishes (oakland.legistar: city). The meetings' bodies in a calendar are mostly committees that no profile names.
- fiscal_year: `*` needs `bodies` (levels it holds for); an entry with `level` instead of `body` is the year of every body of that level. No level twice. Federal: 10-01, named by its end (31 U.S.C. § 1102). `*`: state (Gov. Code § 13290), county (§ 29001(e)), city (Charter § 800); not district (Gov. Code § 970(a): may adopt another).
- deadlines[].office_closures: [{bodies, closures, citation, status, basis}], with roll: whose own closed days are holidays for the last day (CCP §§ 12a(a), 12b). Only on rules whose act is done by or at the office asked: not suits, motions, or comments to the presiding judge.
found/civil-time
- fiscalPeriod: optional `level`; else bodyLevel. Named entry, else the level's and `*` where it is for that level; unknown level: only where every level has the one year. `*` asked is that entry. A `*` that states no levels is one the caller made: every body's.
- receipt day and cutoff in the office's own zone; close of business too. Trace `officeZone`. Zones withheld: receipt_withheld.
- last day rolls on the rule's list and on office_closures of the level; unknown level or year not held: rule's list alone (may be early, never late). Trace `officeClosures`.
found/recognisers: calendar reading keeps whose system it was on; minutes counted for a body in `bodies` alone; else no practice.
substrate/money: a named body's year through fiscalPeriod. substrate/money-sums: `*` first where no body is named (a second start would silence the suggestion).
