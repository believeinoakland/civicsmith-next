V1 defect packages/substrate/obligations/src/overdue-now.ts:67,79,90 (passedOn, latestBy, lastDayBy)
overdueNow leaves out occurrences that stand overdue, and may order pages wrongly, where a later trigger is due earlier. The binary search and the end of a round assume a later trigger is never due earlier. A time rule with `amended` (found/civil-time TimeRule; found/jurisdictions admits a later `amount`) that shortens its time breaks this.
Probe (check/probe.cases.ts, "amended rule"): 90 days, 5 from 2026-02-01, read 2026-03-20; occurrencesOf says REQ-1,4,5,6,7 overdue. limit 500 gives all five; limit 1 paged gives REQ-7, REQ-6, REQ-1: REQ-4 (since 2026-02-09) and REQ-5 (since 2026-02-26) are never answered, and `unread` says nothing.
Breaks the contract of overdueNow, canon 0f52ww, 8ghvb1.

V2 gap packages/substrate/obligations/src/overdue-now.ts:90,257 (latestBy Infinity; loop until isWhole)
Under a rule counted in hours (or business hours), a day alone cannot be counted, so latestBy is Infinity and every page goes through the whole trigger, two years ahead included. Oakland's own agenda_posting_regular is such a rule. Probe "cost hours", all overdue, limit 1: 864, 1656, 3248 statements for 200, 400, 800 triggers.
Likewise where fewer than limit+1 stand overdue: every trigger, met ones too, is read at every call. Probe "cost", all met by evidence, limit 1: 862, 1662, 3262 statements for 200, 400, 800.
Breaks the task's (d) (never by going through all) and rw0sg1.

From the account:
A1 gap packages/substrate/obligations/src/overdue-now.ts:166 (step, by triggersOf "concerning"): substrate/time's eventsConcerning reads and orders every event linked to the entity and only then filters by the window (time/src/event-reads.ts:233), so each stretch of days goes through all the entity's events; the account says so as inferred, 2.5 s for a page of 50 over 1,500 events, and raised no notice.
A2 gap packages/substrate/calendar/contract.ts:648, src/handle.ts:76 (progressionsHolding): an event placed under an id since merged is not found by the id it now stands under, though the contract's head (lines 19-20) says it stands there by that id, and the page's sentence makes no exception.
