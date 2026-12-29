# `slice/ai-accounts`: blind check of the contract

22 December 2026, commit 65204be. Judged against the canon entries the contract cites and those of the package's groups, the contracts below it, the four standards groups and the task. No package test was run; there are none, and no `src/`. Findings: 24 defects, 10 gaps, 3 of standard. They rest on reading: there is no code to probe.

Held: every citation's title is the entry's current one; `biome check` is clean on the package; no old id, TODO or provider's name in the contract's own words; no secret in any answer's type; a member's own account cannot be opened or listed by another; use lines name no project. The matters Bob has not ruled on are not raised here.

## V1. The payer changes with no question when an account is switched off

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1651-1652, 911; docs/engineering/slices/contracts/ai-accounts.md:12
- **What and evidence:** `choose` takes the project's account only 'if the project has one on', else the member's own, else the team's. The canon says 'if it has one'. So a project whose only account is switched off (between two steps, too) silently moves the work to the member's own account or the team's. The judgment is made afresh at every step, `UseAsked` does not carry who paid for the step before, and `movedFrom.why` is only 'limit' | 'down', so the new payer is neither asked about nor shown. Notes choice 6 says the opposite ('switched off ... refuses and moves nowhere'). Say what an owner with accounts but none on does, and carry the act's payer so that any change of payer is asked.
- **Breaks:** fhxaxx (project's if it has one; the account chosen is the one used), vm0wjs, promise at 1657

## V2. A use switched off is moved past further along a list

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1655-1656 against 563-564
- **What and evidence:** At a limit the work goes on along the list 'past what cannot serve'. The rule that a switched-off use 'moves nowhere' is stated only for the first account. With A at its limit, B with the use switched off and C open, C pays. `AccountUses` promises 'A use switched off always refuses, and its work never moves to another account'. Stopped and unconnected accounts met along the list are equally unstated.
- **Breaks:** avjdqm: a use its owner switched off always refuses and never moves on

## V3. An account is passed over with no declared list

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1652, 907-910; docs/engineering/slices/contracts/ai-accounts.md:12
- **What and evidence:** `choose` uses 'the first on its list that is on and serves an AI offered', so an account that is off or whose AIs fail is passed over even with `carriesOn` false. `AccountOrder` promises 'Only an owner's first is used, until it is at its limit'. The two cannot both hold. The next account may be another owner's opened account (the team's on a project's list), so the payer can change, while `payer_not_agreed` is promised only for moves at a limit.
- **Breaks:** avjdqm, fhxaxx, vm0wjs

## V4. A stop, a keep-away or a removal does not reach a hold already open

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1729-1732, 1734-1739, 1053
- **What and evidence:** `credential` is asked before each call, but its refusals are only hold_absent, not_connected, provider_unavailable and reference_unreachable. After `count` stops an account, every other open hold on it still gets a credential. After `keepFromAi`, a run under way still gets one, though the contract promises 'It holds from the next call on, a run under way included'. `removeAccount` promises 'pays for nothing from that instant'. Add the codes account_stopped, team_kept_away, keep_away_unreadable and project_kept_away, or end the holds, and state it.
- **Breaks:** 21djkr (stops the account's further calls), 50n2r8, hjk254, promises at 1053 and 773

## V5. A charge to the gateway's credits found later cannot be reported

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1617-1620, 1632, 1734-1739
- **What and evidence:** `charged` may be 'not_said', and a call reported twice counts once by its id. If the gateway's record names who was charged only after the report, the second report changes nothing and the account is never stopped. The notes say how soon the log tells it is not confirmed. Offer a later report of who was charged (and of a cost learned late).
- **Breaks:** 21djkr: when a call is found to have been charged

## V6. Room in tokens cannot hold a limit in calls or in reported money

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1658-1660, 1488-1489, 1502, 1520
- **What and evidence:** A limit may be in money, tokens or calls, but `room` is tokens only. A step may make several calls, and nothing says how many, so a limit in calls cannot be held. A plan with money 'reported' may have no prices, so a room cannot be turned into money before the call. Yet the contract promises that an account passes a limit by at most what one call overruns its room. No implementation can keep that. `Chosen.room` cannot tell a step how many calls or how much money is left either.
- **Breaks:** 59mdhw, c4p7nt, promise at 1658-1660

## V7. A money limit silently stops binding when a call states no money

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1003-1018, 1020, 1244-1251
- **What and evidence:** Calls without a known cost are counted only in `UseTotals.callsWithoutMoney`. Neither `AccountLimit`, `LimitStanding` nor `choose` says what a money limit does with them, and `LimitStanding.used` cannot show that they exist. An account with a stop limit in money can then spend without end, and its owner sees a used amount that looks whole. The same happens when a later list drops a plan's prices or changes their currency.
- **Breaks:** 59mdhw, qg3bg3

## V8. A shipped list that does not verify leaves the whole copy without a hold

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:489-490, 507-509
- **What and evidence:** The code's comment says the copy then 'offers no AI but one it already holds'. The function 'returns the hold, or refuses' with that code. Refused, there is no `AiAccountsRoot`: no op beyond those provided, no keep-away reader (so every assistant is refused keep_away_unready), and the good list already held serves nothing.
- **Breaks:** k2bt7h, the contract's own promise at 489

## V9. A synchronous start cannot verify a signature

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:507-509
- **What and evidence:** `startAiAccounts` returns an `Outcome`, not a promise, and must refuse `shipped_list_unusable` when the shipped list 'does not verify'. The only verifier below, `verifySshsig` (packages/found/signatures/contract.ts:272-277), returns a Promise. `AiAccountsStart` also takes no key the list is accepted from, so what a signature is judged against is not in the contract (only question 1 of the notes hints at it).
- **Breaks:** promise at 489-497; 37103q; kr2j97

## V10. The day and month a use falls in are not determined

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1734-1739, 1001, 475-487
- **What and evidence:** Limits run 'in the team's time zone'. The zone is an op of `kernel/instance` (contract.ts:168), which needs a call's context and answers by promise; `count` has neither and is said to count into 'the period its instant falls in'. The zone may be null, which is to fall back to the profiles' zone through `found/jurisdictions`' `governingZone` (instance/contract.ts:160-162), and this package does not depend on it. The contract does not say what a day is while no zone is stated. State the fallback, the dependency or slot, and that periods are worked out at the look or choice if so.
- **Breaks:** 0c78dx, 59mdhw; kernel/instance's contract

## V11. 'AI for this project' does not show who decides or the budget to its members

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1171-1183, 591-603
- **What and evidence:** The comment on `OwnersAi` promises 'for a project, its owners, who decide', and the type has no such field. A joined member who is no owner gets `AccountLine`s only, with no limits, so they cannot read the project's budget.
- **Breaks:** s8y8kv: sets its budget and order ...; members read the same and see who decides

## V12. 'left_list' tells others that a project was hidden

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1308, 1286-1289
- **What and evidence:** When a project is hidden its account leaves other lists, and each of those owners is then told `{ name, at }`: the account's name, in the words of the hidden project's owners (often the project's own name), and the moment. Nothing hides the name when hiding was the cause. The reader can no longer see that project.
- **Breaks:** m8v6tg, yw3b6b

## V13. Exploring can put a hidden project's question before those who may not see it, and is not tied to whose question it is

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1690-1705, 1297, 534-536
- **What and evidence:** `chooseToExplore` takes any account, any question and any project. Asked every day, it puts the question's id before the account's owners: for the team's account, a question in a hidden project goes to administrators, who may know of such a project only its existence, name and owners (nvzqqy). Nothing says whose place in the project is judged, that a member's own account explores only that member's questions, or that a project's account serves only that project's.
- **Breaks:** m8v6tg, yw3b6b, g9d4dd, 1yvbjm (only for the member's own questions and standing questions)

## V14. One yes may pay for any number of explorings that day

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1691-1693, 1764-1766, 848-859
- **What and evidence:** Where owners are asked every day, `chooseToExplore` goes ahead 'once today's item was answered yes'. It does not say that the question must be the one put, nor that it is done once. `answerExploring` names an account and not the question, so an answer given as the day turns may land on another item. Tie the choice and the answer to the item. Also state the code where exploring is 'no'.
- **Breaks:** bg3m67: at most one item a day

## V15. 'Told once' cannot be kept

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1286-1311, 1319
- **What and evidence:** `AiAttention` is 'something that waits for the caller, or that they are told once', but `aiAttention` is a look, which writes nothing, and no op marks an item seen. An account that left a list, a finished test, a term, an AI that ended or an alert would be shown at every look, or dropped by a rule not stated.
- **Breaks:** promise at 1286; kernel/ops LookNature

## V16. A late call can be lost from the count

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1734-1735, 1641-1642, 499-502
- **What and evidence:** `count` promises that a late call counts though its hold lapsed. The upkeep consumer 'drops ... room held for work that never reported', and `hold_absent` is defined as 'it lapsed, was ended or never was'. Once the row is dropped, or the hold was ended first, nothing ties the call to its account, member, act and use. Real spending is lost from the limit and from the payer's view. State how long a hold can still be counted to, or that only its room is given back.
- **Breaks:** jghyy1; contract's own promise

## V17. A key entered again at the gateway cannot be confirmed as the new one

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:685-693, 698-706
- **What and evidence:** `reconnectAccount` promises 'The new secret is in place before the old one goes'. With `key_at_gateway` the place is made from the account's id and is the same one, so the old key is still there. `KeyStore.held` then answers true at once and `confirmKeyEntered` connects the account on the old, perhaps refused, key. Neither promise can be kept for that way with the store as declared.
- **Breaks:** b0zwn2; promises at 685-686 and 698-699

## V18. A connection cut short leaves a key in the gateway's store that nobody knows of

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:499-502, 657-681
- **What and evidence:** A key is put in the store before the account is recorded, or the other way about; the instance may stop between. The upkeep consumer empties the places of removed accounts, deactivated members and purged projects only. A connection never finished is not listed, and `keyGone: false` has no equal for connecting. State that the place is recorded first and that an unfinished connection is cleaned.
- **Breaks:** p5p0rd, rmtktn, t6kyg6

## V19. The first-use notice is taken as given for recipients never shown

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1081-1088, 664-665
- **What and evidence:** An own account's connecting 'counts as its member's having read who receives what is sent'. A plan reaches many AIs at several hosts, and a later list adds more. Nothing limits the count to the recipients that existed and were shown at connecting, and connecting carries no statement of them. The canon ties the notice to the account ('under that account'), and `Recipient` drops the account without the notes saying so. Who must have been told for a run of the team, or for exploring, is not stated either.
- **Breaks:** fystn8: a host not yet disclosed waits, and a run with no member present waits too

## V20. A team's own AI cannot be carried through a choice

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1329-1345, 1083, 1510-1523, 168-180
- **What and evidence:** `OwnAi.host` is plain text and it names no provider, but `Recipient` needs two `AiProviderId`s, in `Chosen`, `agreeToRecipient` and `myAi`. `Chosen` has no address, and nothing says its `settings` carries one, so `slice/assistant` cannot tell the worker where to send. The AI's own plan has no declared ways, money kind or name, though `connectAccount` judges `way_not_offered` and `setLimits` judges `money_not_measurable` by them.
- **Breaks:** jg6v82, zt33tv, fystn8

## V21. An estimate cannot tell what it leaves out

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:1598-1606, 1720-1723
- **What and evidence:** `Estimate.money` is one low and one high amount or null. An act whose steps fall on accounts in two currencies, or on one priced and one flat subscription, has no true answer: amounts are never added across currencies, null reads as 'not measurable in money', and a partial sum understates. `UseTotals` solved this and `Estimate` did not. `{ known: false }` is also the only answer when no account would serve a step, which reads as 'no estimate yet'.
- **Breaks:** qg3bg3, agmh6r

## V22. No estimate for exploring, and an answer for it that nothing defines

- **Severity:** gap
- **Where:** packages/slice/ai-accounts/contract.ts:1496, 1720-1722, 1297, 1142-1148
- **What and evidence:** `UseAsked.part` leaves out 'explore', so `estimate` cannot price it and the daily question to an account's owners carries no cost. `myAi.serving` must still give an answer for 'explore' 'as choose would refuse', which `choose` cannot be asked.
- **Breaks:** qg3bg3, bg3m67

## V23. Nothing tells this package that a project was hidden

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:576-578, 878-879, 443-452, 475-487; docs/engineering/slices/contracts/ai-accounts.md:70-83
- **What and evidence:** The contract promises that a hidden project's account leaves every other list 'at once' and that 'opening it again puts it back on none'. `kernel/authority` offers no event and no reader of a project's sight setting without a member's session: `projectStanding` for an assistant's call answers absent for any project out of its sight, hidden or not. `JoinedReader` answers joining only. A project hidden and made discoverable again between two looks leaves no trace. The need is not in the notes' list for other packages.
- **Breaks:** m8v6tg; contract's own promise; the task (what other packages must change)

## V24. `clearStop` tells an administrator which ids are accounts

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:888-900
- **What and evidence:** For any account 'whoever's it is' an administrator gets `not_stopped` where it exists and is not stopped, and `account_absent` where it names nothing. `AccountAbsent` (533-536) promises that a member's own account, a hidden project's and no account answer alike. Answer `account_absent` for another owner's account that is not stopped.
- **Breaks:** yw3b6b, m8v6tg, g9d4dd; promise at 533-534

## V25. The built-in AI as the default is neither covered nor reported

- **Severity:** gap
- **Where:** packages/slice/ai-accounts/contract.ts:657-681, 1530-1532; docs/engineering/slices/contracts/ai-accounts.md:26-46
- **What and evidence:** The canon makes the built-in Cloudflare AI the default for a team with no outside account. In the contract it is connected by an act like any other and starts off, and a team with no account meets `no_account`. The notes list neither the departure nor a question.
- **Breaks:** 6j100t

## V26. Another model answering is reported and then nothing is promised

- **Severity:** gap
- **Where:** packages/slice/ai-accounts/contract.ts:1624-1633, 1734-1739, 429-435, 238
- **What and evidence:** `CallMade.answeredBy` and `ListedAi.answersAs` exist to notice it, but `count` says nothing of a mismatch, `AiAttention` has no such item, and the counts a team may share hold only calls, errors and refusals.
- **Breaks:** c14wnp: a different model answering than the one listed

## V27. An AI its provider no longer serves has no reason to show

- **Severity:** gap
- **Where:** packages/slice/ai-accounts/contract.ts:1104-1112, 1637-1638, 1743-1744
- **What and evidence:** After trouble 'model_gone' the AI is not offered until the list says more, but `NotOffered`, 'every reason that holds', has no such reason, so the catalog, `myAi` and `ChooseDetail` cannot explain it. It is also not said whether one account's report takes the AI from every account of the team.
- **Breaks:** zt33tv; 7h7gk4 (a retired model is shown)

## V28. Use of a removed account can no longer be seen by its payer

- **Severity:** gap
- **Where:** packages/slice/ai-accounts/contract.ts:1269-1284, 773-783
- **What and evidence:** What the account paid for 'stays recorded', but it leaves every list, no look names removed accounts, and `aiUse` does not say whether it answers for one or refuses `account_absent`. Its owners lose the view of what they paid.
- **Breaks:** jghyy1: over time, at any time

## V29. An addition to the list's format cuts older copies off the latest list

- **Severity:** gap
- **Where:** packages/slice/ai-accounts/contract.ts:290-294, 495-497, 1095-1101
- **What and evidence:** A list with an 'unknown' field is malformed as a whole, and parts, checks, reasons, metered kinds and ways are closed sets inside it. The first new value or field makes every copy on an older release keep its old list, retirements included, until it updates. State that unknown additions are skipped or make only that entry unavailable, as `needs_newer_release` does for an adapter.
- **Breaks:** qwxs1r: accessible at all times, regardless of the software release schedule

## V30. A change of terms can still stop an AI or a plan

- **Severity:** defect
- **Where:** packages/slice/ai-accounts/contract.ts:136-138, 208-221, 632-633
- **What and evidence:** `PlanTerm` promises that no refusal or offer in this package depends on a term. `ListedStanding.because` includes 'terms_changed' for any standing, `lapsed` and `retired` among them, and those refuse work and new accounts (`plan_not_offered`). The canon does not name that trigger. Limit it to `watch`, or take it out.
- **Breaks:** n9zdvd: they restrict nothing; item 313; 8m2wfk

## V31. A sealed token that will not open has no code

- **Severity:** gap
- **Where:** packages/slice/ai-accounts/contract.ts:1725-1732
- **What and evidence:** `openSecret` refuses seal_key_missing and secret_unreadable (credentials/contract.ts:757-766). `credential` lists neither, so a copy with no live key must answer `not_connected`, whose meaning is that the account has nothing to present or its provider refused it, and send the member to connect again in vain.
- **Breaks:** 19f91f, xh1y8s

## V32. What a member would meet is not all listed in the notes

- **Severity:** gap
- **Where:** packages/slice/ai-accounts/contract.ts:1363-1369; docs/engineering/slices/contracts/ai-accounts.md:26-46
- **What and evidence:** Missing: removing a team's own AI also removes accounts on its plan that belong to members and projects, and nobody is told (`removeOwnAi`, no `AiAttention` item); a money limit is refused for prices in another currency; a member's own account, by key too, cannot be opened (stated only as a choice, not in the list for Bob); an AI the team does not allow cannot be preferred; a team's own AI may be tested while the team keeps its material from AI.
- **Breaks:** RULES.md 4; the task (every refusal or limit a member would meet)

## V33. Two like limits have no refusal

- **Severity:** gap
- **Where:** packages/slice/ai-accounts/contract.ts:1010-1027
- **What and evidence:** An account may have one limit for each combination of cover, count, period, unit and effect, and `setLimits` takes a list. `limit_malformed` means only an amount not above zero or not whole, so a list with two alike has no code that fits.
- **Breaks:** xh1y8s

## V34. The recommended option B leaves out a term that decides who it can serve

- **Severity:** gap
- **Where:** docs/engineering/slices/contracts/ai-accounts.md:54, 97
- **What and evidence:** The Anthropic page read for the first row also says that customers may not pay for, resell or intermediate Claude usage for their end users, and that each end user signs in with their own credential or key. So option B serves a member's own subscription and never a project's or team's, which item 313 also asks for. Tell Bob so with question 3. (Read 22 December 2026 at code.claude.com/docs/en/legal-and-compliance; the two passages the notes quote are accurate.)
- **Breaks:** The task (provider facts); item 313

## V35. The comment names a function that does not exist

- **Severity:** standard
- **Where:** packages/slice/ai-accounts/contract.ts:1142-1143
- **What and evidence:** 'as `chooseAccount` would refuse': the item is `AccountsForWork.choose`.
- **Breaks:** xh1y8s

## V36. The export classes contradict themselves

- **Severity:** standard
- **Where:** packages/slice/ai-accounts/CLAUDE.md:32
- **What and evidence:** 'every table is `never` ... but the team's own settings and keep-away are `administrators_only`'. A reader cannot tell which tables are which. List them by class.
- **Breaks:** pg6v0z; j69h1r

## V37. Entries that shape items are not cited there

- **Severity:** standard
- **Where:** packages/slice/ai-accounts/contract.ts:88-93, 47-53, 1612-1615
- **What and evidence:** Keep-away's definition (1tn9ty, at `KeptAway`), several providers chosen by team, project and member (69w1v3, at `AiProviderId`), and that an AI credential's secret reaches only the assistant's worker (g3cdbq, near `CallCredential`, if meant) are met here and cited nowhere, so a change to them would raise no notice for this package.
- **Breaks:** jjnbmj, 7e3qd3
