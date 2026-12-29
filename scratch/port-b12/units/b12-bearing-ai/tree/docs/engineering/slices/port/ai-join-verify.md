# Verification of the join: one result shape from the gate to the list, and which account pays

Branch `claude/s-ai-join` at `9bdebbdc`. The packages' own tests were not run. V1 to V9 were each shown in workerd by probes over the real kernel packages; V10 by calling `failedParts` in Node. V11 and V12 are read from the code. V1, V7 and V9 are in code that was there before this branch, and the task names their behaviour. Paths are under `packages/`.

**V1. Defect. The team's account can be ranked ahead of the project's, and pays with nobody asked.** `slice/ai-accounts/src/ranking.ts:67-77, 94-99` (`standsAs`, `rankAccounts`), `:56-57` (`sequenceFor`).
An administrator opens the team's account to members, and a member puts it on their own list (`orderAccounts`). `standsAs` then answers `own` for it, so `rankAccounts([T, H])` is accepted, and `sequenceFor` leaves a turn at the member's own level where the ranking put it.
Evidence: the ranking was accepted, not refused `team_before_project`, and `choose` in the project answered payer `{kind: "team"}` with `movedFrom: null`. By the same path another project's opened account goes ahead (read, not probed). What decides should be whose the account is, not the list it stands on.
Breaks `mpg6yx` ("They cannot place the team's account ahead of the project's"), the contract's `TeamBeforeProject` and `rankAccounts`.

**V2. Defect. A loan goes on once the account is a sign-in in a provider's program, which then serves a teammate.** `slice/ai-accounts/src/loans.ts:33-37` (`loanTo`), `:77`; `src/calls.ts:92-98`.
Whether an account may be lent is judged only in `lendAccount`. On a pay-per-use plan with the ways `key` and `program`, bob lends by a key and then signs the same account in by `program`.
Evidence: `lentTo` still holds the loan, though lending it again refuses `not_lendable`; cyd's `choose` answers bob's account; in cyd's session `credential` answers `hold_absent`, so the project's work is stuck; in the scheduler's call it answers bob's own program sign-in for cyd's step. `loanTo` does not judge the plan again either, so a later list that makes it a subscription would leave the loan too.
Breaks `qbsdjh` ("for API accounts alone"), `g9d4dd`, `NotLendable`.

**V3. Defect. Lending hides an AI's objection, and a second objection is not told.** `slice/ai-accounts/src/openings.ts:38-41, 72-81`; `src/attention.ts:126-127`.
`openingOf` takes the statement for a group before one that was objected to, and the item's name is the account and connecting alone.
Evidence: (a) the AI objected to the one-member statement; after the loan it answered the group's with "Fine"; the `objection` item then showed `{for: "group_of_members", objected: false, reply: "Fine"}`. (b) The first objection was marked seen; the AI then objected to the group's statement; `aiAttention` told nothing.
Breaks `pc2n6f` ("An objection from the AI is shown to the account's owner"), the contract's `count` ("an objection is told to its owners").

**V4. Defect. While a mark is missing, a newer test of a team's own AI is thrown away, and the old one is judged when marks are set.** `slice/ai-accounts/src/own-ai.ts:409-416`.
Whether a test rated a part is judged once, by the marks when the test ended. With a mark missing every full test is `not_rated` (`no_mark`), so only the first test of a part is ever kept. `PASS_MARKS` is in that state now.
Evidence, with no marks and then a start with marks: a test cut short and then a full one that passes gave `not_rated`/`unfinished`; a test that met 10 of 10 and then one that met 1 of 10 gave `passes`. So **a part serves though its newest test failed it**.
`dist/ai-list` keeps every test and chooses at each list, so the two disagree on the same tests.
Breaks `nyh9e4`, `zt33tv`, the contract's `OwnAi` ("each part by the newest test that rated it, at the marks in force now"), and the package's `CLAUDE.md` ("new marks need no new test").

**V5. Defect. An exploring pass found together with an investigating pass is lost when the earlier investigating failed.** `slice/ai-accounts/src/own-ai.ts:414`.
`partsOf({...before, [part]: next})` judges exploring beside the *earlier* investigating, not the one this same test found (`tried`).
Evidence: test 1 failed both parts, test 2 passed both; the result was investigate `passes`, explore `not_suitable`.
Breaks the contract's `OwnAi` (newest test that rated it) and `partResultsApart`'s rule on exploring.

**V6. Defect. A loan's limit may be in another currency than the account's own limits, and the amounts are mixed.** `slice/ai-accounts/src/loans.ts:81`; `src/choose.ts:139-143` (`holdTo`); `src/acts.ts:259-265`.
`setLimits` holds an account to one currency; `lendAccount` does not look at the account's limits, nor `setLimits` at its loans.
Evidence: on a plan that reports its costs and has no prices, a stop limit of 3 USD and a loan limit of 5 EUR were both accepted, and a teammate's step was given room for "3 EUR".
Breaks the contract's `Money` ("Amounts of two currencies are never added") and `MoneyNotMeasurable` ("or another of its limits is in another currency").

**V7. Defect. Tests of a connection run the built-in AI past its free amount, with nobody's agreement.** `slice/ai-accounts/src/explore.ts` (`chooseToTest`, its last `hold` with `money: null`).
It looks at no limit and not at the free amount. Any member can connect an account of their own on the built-in plan and test it again and again, charged to the team's hosting account.
Evidence: with the free amount used, `choose` refused `free_amount_used` while five of five `chooseToTest` were given; use went from 0.0014 to 0.0049 of 0.001 USD with `goesPast: false`. An owner's own stop limits are passed over the same way, which the contract does not say.
Breaks `0d89fp` ("it stops at that amount for the rest of the day"), the contract's `FreeAmount` and `payPastFree`.

**V8. Defect. A test that ended before it was stopped loses what it found if the tester does not answer the next read.** `slice/ai-accounts/src/own-ai.ts:377-378` (`putRead`).
`stop` answers `true` also for a test that is over, which "keeps what it found" (`fleet/ai-tester`). If the read after it is `unreachable`, the row is put to `stopped` and never read again.
Evidence: `stopTest` with `unreachable`, then a tester that answers `found`: after two more runs of the upkeep the row was `stopped`, with a spend of 0 calls where 4 were spent.
Breaks `t6kyg6`, `qg3bg3`, `TestState` (`unreachable` "says nothing of the test") and `followTest`'s own comment.

**V9. Defect. A refusal names a project hidden from the member since their act began.** `slice/ai-accounts/src/choose.ts` (`decide`, `payer: from.owner`); the same in `src/calls.ts:347-352` (`costOf`, read, not probed).
The act's payer so far is answered from the hold with nothing judged of whether the member may see that project now.
Evidence: the Yard's account, opened to the Harbor, paid the act's first step; the Yard was hidden; bob, who is not in it, was answered `payer_not_agreed` with `payer: {kind: "project", project: <the Yard's id>}`.
Breaks `m8v6tg`.

**V10. Defect. A listed AI that fails its re-test in exploring is never marked.** `dist/ai-list/src/verdicts.ts:52-57` (`failedParts`).
Each test is judged with the one part alone, so an exploring pass always reads `after_investigating`, is taken as having rated nothing, and is no "test before".
Evidence: test 1 passed investigating and exploring, test 2 passed investigating and failed exploring; `ownVerdicts` went from `passes` to `not_suitable`, and `failedParts` was `[]`. The same with investigating is found. The package's tests set no mark for exploring (`test/workers/support.ts:202-207`), so none could show it.
Breaks `8m2wfk`, and `failedParts`'s own promise.

**V11. Gap. The statement made after lending says things that are not so.** `slice/ai-accounts/src/openings.ts:15, 20`.
It is made a second time in one connecting, yet says "it is made once, with the first request through an account after the account is connected"; and an account that one person connected and lends is said to be "connected for use by a group of people".
Breaks `pc2n6f` (the statement says how the token was entered and how it will be used).

**V12. Standard. Comments left with broken wrapping.** `slice/ai-accounts/contract.ts:2554-2556` (`trouble`) breaks off mid-line; `slice/ai-accounts/src/openings.ts:37` runs past the width the rest keeps.
Against `xh1y8s` and the package's own form; nothing it says is wrong.

## Tests that are missing

No case holds V1 to V10. `ranking.cases.ts` never opens the team's account to members; `lending.cases.ts` never connects a lent account again; no `slice/ai-accounts` case starts with other marks than the one set, so its promise that new marks need no new test is untested; no `dist/ai-list` case sets a mark for exploring.

## Looked for and not found

- A repeated team result that stops the list: `joined` leaves out a set asked before, at one version, source and completeness, so `joinMeasures` and `movedApart` have nothing left to refuse.
- Spending past a limit by calls made at once: `choose` waits for nothing between judging and holding, and a loan's limit counts the room held.
- A payer changed within an act with nobody asked: `decide` compares with whoever paid the act's last step.
- A refusal code this change added to `slice/ai-accounts` with no test: each has one. State between requests, promises not awaited, a clock or randomness not passed in, old ids, `TODO`s, SQL outside the store: none seen.
