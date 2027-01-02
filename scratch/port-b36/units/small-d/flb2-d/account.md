flb2-d: branch claude/sm-b2-d, committed, not pushed, no pull request opened (the task didn't ask for either).
It has pull request 904's branch merged in (e81920499). 904 was still open, so this lands after it.

DONE
- `found/civil-time` mends `nf5xgbknc`. County, Sat 1 Aug 2026: 11 August (was 13). Level unknown: 11 or 13 August, the earlier first. City: 13, as before. State: as the County. FOIA, 3 Aug: 31 August to 11 September (was 31 August alone).
- Page: docs/engineering/slices/port/owed/flb2-d.md, with every deadline that moves, before and after, over all rules of both profiles (2 Jan to 27 Nov 2026).
- Checks: `pnpm check` passed for found/civil-time, found/recognisers, substrate/calendar and substrate/obligations; edge/words failed three times on its list of types nobody meets, was mended, and passed. All before 904's last commit was merged in; not rerun since. ui/subjects (with tests) and slice/watches type-check. Biome clean.
- Tests: ten rows in worked.test.ts (City, County, state, unknown, federal; a day that moves and one that doesn't). Four older FOIA assertions changed: three expect both dates now, and the one on a plain extension uses the appeal's rule, which has no start delay. The level found by substrate/calendar, `receipt_withheld` and `rule_start_delay` have no test (the task allowed no other rows); `receipt_withheld` was tried by hand.

CONTRACT CHANGES
- found/civil-time: new `officeLevels`, `OfficeLevel`, `LevelGiven`; `RuleQuery.level` required (so `DueQuery`'s rule form too); `RuleHead.level`; `RuleTrace.startDelay`; notes `receipt_rule_open`, `start_may_be_later`; reasons `rule_start_delay`, `receipt_withheld`; comments of `evaluateRule`, `RuleQuery`, `RuleTrace`. Users brought into step: found/recognisers, substrate/calendar, substrate/obligations, edge/words.
- substrate/calendar `dueDate`: comment (where the level comes from). Must act: slice/action-dates (Port #22's). The dry run raises that one notice and no other.

NOTICES
- Taken: `nf5xgbknc`, and 904's contract notice on found/civil-time, which is raised only when 904 merges: close both by this pull request.
- Raised: `nxbavn8mg` on found/jurisdictions `validate`, two flaws of the profile that were there before this unit:
  (a) A DATE LATER THAN THE LAW'S IS STILL SHOWN AS SURE, for the City alone: the profile doesn't say on whose closed days the City's receipt waits, so the courts' list is used. Received Fri 25 Sep 2026: answered 8 October, right is 5 October. It needs the profile's fact first, then a small change in found/civil-time.
  (b) The City's practice days are told beside a County or state date as that office's.
- My slip: I first raised both on `Profile`, and the canon added them to the open `nep78n9wa`, which 904 closes. Closing it loses nothing, since `nxbavn8mg` says both. Don't take them for part of 904's work.
- `nxbavn8mg` stands on the package 904 changes: whoever lands 904 decides whether it waits.

STATUTES READ, 26 Dec 2026
- 5 U.S.C. § 552(a)(6)(A), (B)(i) on uscode.house.gov.
- Gov. Code § 7922.535(a), (b): leginfo.legislature.ca.gov refused the program (403) and was not asked again: BLOCKED. Read instead in the Legislature's own bulk files (downloads.leginfo.legislature.ca.gov): the text in force in 2026 (10 days) and the one from 1 January 2027 (10 business days).

DECISIONS (technical)
1. The level is a required field with `unknown`, not optional. Cost: rules of no kind of action must say `unknown` too.
2. Unknown level with a venue for every body the kind's laws bind: the venue holds (the Profile's own rule). No such venue exists yet.
3. `immediate_disclosure` with an unknown level is uncertain, though only the City can owe it. Cost: two dates where the office is unnamed.
4. Whether the rule itself binds the office's level stays the caller's, and the contract says so. Cost: a caller that forgets gets a date for a rule that doesn't bind.
5. calendar takes the level from the office's own role or body, not from a body it is part of. Cost: a City department the profile doesn't name gets two dates for a weekend receipt.
6. Two notes of their own, not `anchor_spans_days`, so a member reads why. ui/subjects shows them unchanged, under its general sentence for an open day.
7. Mended by the way: a false `extension_start_open`, days told twice in a trace, and a withheld venue read as no receipt rule. Cost of the last: no date where profiles disagree.

QUESTIONS FOR BOB: none.
