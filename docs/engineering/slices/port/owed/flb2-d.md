# flb2-d: a deadline is counted for the office that was asked

Mends the flaw notice `nf5xgbknc` (`evaluateRule` of `found/civil-time`), and meets the line of [`flb2-foia.md`](flb2-foia.md) under "Must act" for `found/civil-time` (the contract notice of pull request 904).

- `found/civil-time`: `RuleQuery` says the level of the office asked (`level`: one of `officeLevels`, or `unknown`), always. A venue's cutoff and receipt rule move the day of receipt only for an office of a level in its `bodies`, or where it states none. For any other the days count from the day the office received the request (Gov. Code § 7922.535(a): "within 10 days from receipt of the request", and from 1 January 2027 "within 10 business days").
- `found/civil-time`: where the level isn't known and the venue would move the due date, the date is uncertain between the two, the earlier first (`receipt_rule_open`), unless the venue is for every body that the kind's laws bind. Where both give one day, that is the date.
- `found/civil-time`: a rule with `start_delay` is counted from the receipt and from the last day its time may start, with `startDelay` and `start_may_be_later` in the trace (5 U.S.C. § 552(a)(6)(A): "not later than ten days after the request is first received by any component of the agency that is designated"). It is for the time under clause (i) alone, so an appeal's has none.
- `found/civil-time`, mended by the way: an extension's trace said that the rule leaves its start open wherever the due date was uncertain for another reason; a day passed over by both counts was told twice; and where the profiles disagree on a venue, its cutoff or its receipt rule, the receipt was counted as if there were none, and is undetermined now for an office it may be for (`receipt_withheld`).
- `substrate/calendar`: `dueDate` finds the level in the profiles' `counterparties`, by the office's role or body, or in the `bodies` of the venue asked at where they are one level. An office that is only part of a body whose level is known isn't given that level.
- `found/recognisers` and `substrate/obligations` count rules of no kind of action, so their level is `unknown`, and no date of theirs moves. `edge/words` has the words of the four new codes.

## The deadlines whose answer moves

Every rule of both profiles was counted before and after, from each day of 2 January to 27 November 2026, for each level its `bodies` have and for an unknown one. No other rule moved: a request for a cure under the Brown Act and a federal appeal count from receipt too, and no venue of theirs has a cutoff or a receipt rule.

| Rule | Office | Received | Before | After |
|---|---|---|---|---|
| `records_response` | County, state, district | Sat 1 August 2026 | 13 August (extended: 27 August) | 11 August (25 August) |
| `records_response` | County, state, district | Sat 5 September 2026 | 18 September (2 October) | 15 September (29 September) |
| `records_response` | not known | Sat 1 August 2026 | 13 August (27 August) | 11 or 13 August (25 or 27 August) |
| `immediate_disclosure` | not known | Sat 1 August 2026 | 6 August | 5 or 6 August |
| `foia_response` | federal | Mon 3 August 2026 | 31 August (15 September) | 31 August to 11 September (15 to 25 September) |
| `foia_response` | federal | Fri 12 June 2026 | 13 July (27 July) | 13 to 20 July (27 July to 3 August) |
| `records_answer` (test profile) | County, state | Fri 2 January 2026, 17:00 | 9 January (15 January) | 8 January (14 January) |
| `records_answer` (test profile) | not known | Fri 2 January 2026, 17:00 | 9 January (15 January) | 8 or 9 January (14 or 15 January) |

The rows of `records_response` and `immediate_disclosure` move on 104 of the 330 days: a weekend day or a closure of the rule's list. `foia_response` moves on every day. The City's own dates stay.

## Owed by others

- `found/jurisdictions`: a venue's `receipt` doesn't say on whose closed days a request waits for the next business day, so `found/civil-time` takes the rule's own list. For the City that is the courts', and a request it receives on Friday 25 September 2026, a court holiday on which the City is open, is answered as due on 8 October, where 5 October is right. The profile names the list (the City's), and `found/civil-time` then rolls on it. Flaw notice `nxbavn8mg` (`validate`).
- `found/jurisdictions`: a deadline's `observed` practice doesn't say whose it is, so the City's days are told beside the date of a request to the County or the state as what that office usually does. Flaw notice `nxbavn8mg` (`validate`).

## Must act

- `found/civil-time` `RuleQuery`, `evaluateRule`, `RuleTrace`, `RuleHead`, `NoteCode`, `ReasonCode` -> none: `found/recognisers`, `substrate/calendar`, `substrate/obligations` and `edge/words` are brought into step here, and no other package asks for a rule's date itself.
- `found/civil-time` `DueQuery`, `due` -> none: the same query, by the same users.
- `substrate/calendar` `dueDate` -> `slice/action-dates`: hand over as `office` the office that the request went to, never `null` where the action has one, since its level is found by it in the profiles' `counterparties`; and `{ venue: kind }` only for what the team files at that very venue, since the date is then counted for the level the venue is for. A date with `candidates` has the earlier first, and is shown with both. `proposed.ts` (`ruleDates`) does the first two on claude/w14-action-dates as it stands.
- `substrate/calendar` `dueDate`, `proposeDeadline` -> none: `substrate/obligations` gives the office of the duty and reads both candidates already, and `slice/watches` counts notices of meetings, which no venue moves.
