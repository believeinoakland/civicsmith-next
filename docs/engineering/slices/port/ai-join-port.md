# The join: one result shape from the gate to the list, the tester's contract, loans, and the team's own privacy checks

22 December 2026, branch `claude/s-ai-join`. "The next unit" of `integration-ai-tests.md`, with items 344, 348 (d), 355 and 357 (e). The last two were given to this branch in `integration-ai-routes.md`. No provider, gateway or Cloudflare account was reached.

## What was done

- **One result shape.** `slice/ai-accounts` and `dist/ai-list` take `AiPart`, `PartResult` and `Measure` from `found/ai-gate`. The list's service keeps what was measured and judges it by the pass marks each time a list is made, so new marks need no new test. `noMarksSet` is gone; `worker.ts` gives `PASS_MARKS`. Until Bob sets the marks, still no part of any AI passes.
- **The tester.** `reach.tester` is `fleet/ai-tester`'s own client. All its refusals pass through; a test out of reach is never failed; one stopped out of reach is `stopping` and asked again; the disclosure and its reply are shown in every state; the team agrees to be named before the test; the results stand outside the row, in pieces.
- **What had to be settled.** A set given twice counts once, by its newest test, and stops no list. An AI's ten parts, all tested, take under 10 kB of the list (1.8 MB); the old limit on codes in a result is not needed, since the gate's lists are closed.
- **Item 344 and item 348 (d): already on `main`** (`d6f49611`, `a78f1335`). Read against `mpg6yx`, `avjdqm`, `vm0wjs`, `pt2ag7`, `0d89fp`, `6j100t`: nothing to change. `ranking.cases.ts`, `free.cases.ts` and `catalog.cases.ts` prove them.
- **Item 355:** `lendAccount`, `endLoan` (`src/loans.ts`). **Item 357 (e):** no check is required until a level says so; answers may have stated exceptions; `writeCheck`, `answerCheck`, `removeCheck` (`src/checks.ts`).

## Tests

| Package | Before | Now | Kept | Replaced | New |
|---|---|---|---|---|---|
| `slice/ai-accounts` | 185 | 204 | 181 | 4 | 19 |
| `dist/ai-list` | 51 | 56 | 49 | 2 | 5 |
| `found/ai-gate` | 65 | 67 | 65 | 0 | 2 |

All pass. "All seven checks are the team's until an administrator unticks one" is replaced since item 357 overturns it. The length tests of `dist/ai-list` now fill a list with jobs: a result can no longer hold long codes, so none shows a result refused because the listed AIs' own part of the list is full. The old repository was searched and holds no test of loans, checks or a test gate to bring over.

## Contract changes

No package but `dist/ai-list` uses `slice/ai-accounts`, and none uses `dist/ai-list`. `slice/assistant`, `fleet/agent` and `app/plane` will meet them.

| Item | Change | Why |
|---|---|---|
| `found/ai-gate`: `ABILITIES`, `readMeasure`, `partResultsApart` | Added; nothing else changed, `GATE_VERSION` neither | Both users must read a measure from outside, and judge parts by different tests. The unit was planned without touching this package; the other way was two copies of both |
| `AiPart`, `PartResult`, `AiTester`, `TestFound`, `TesterUnavailable` | Dropped from `slice/ai-accounts` | One shape |
| `AiAccountsStart` | `marks` | A team's own AI is judged at each look |
| `ListedAi`, `OwnAi`: `checks` | `Fact<CheckAnswer>` for `Fact<boolean>`; a provider's answer needs its words | `ahzmz7` |
| `NotOffered`, `CheckStanding`, `requireCheck`, `aiCatalog` | `part_not_rated`, `check_has_exceptions`; `acceptsExceptions`; `CheckId`; `teamChecks` | `x28xse`, `r3nr7d` |
| `startTest`, `AiTest`, `sendTestResults`; `aiTestHolds` new | `named`, seven codes; `stopping`, `because`, `disclosure`, `unsealed`, no `holds`; `results_unsealed` | `ai-tester-port.md` |
| `Estimate.from` | `"gate"` | `estimateTest` uses `sizeOf` |
| `AiAccount.lentTo`, `Loan`, `LoanLimit`, `loan_limit` | Added | `qbsdjh` |
| `OpeningSent` | `for`: which statement the call carried | A loan changes which is due while a call is out |
| `dist/ai-list`: `ResultGiven` | `measure` for `parts` and `version`; `GroupTried`, `PartFigures`, `GroupCombined`, `PublishedFigures`, `PublishedResult`, `PublishedAi` dropped | The measure carries them |

**Tables.** `own_ai`, `own_ai_test` and the three of settings change; `loan`, `team_check`, `team_check_answer` and `own_ai_test_text` are new; in the service, `result` is emptied and its sealed results wait again. Each has its migration and a test.

## Notices

- **Taken, `kafe1f`:** `npdgefpzt`, `n6ecryjas`, `n8qkg3j2w`, `nazajkgt3`, `nc8dm6bbk`. Nothing to change: `n07c4ayv1`, `nscfpb85t` (used already), `nzp0eeeg2`. `n8qdavvzt` and `n29xy1y1f` are no longer open: the unit before took them.
- **Taken, `fk82ka`:** `n04vheyc0`, `n6wjmsmzc`, `nghm8jq7m`, `njx0aqhj2`, `nksdt0b1a`. **`yjrk1d`:** `n7xgfwam4`, `nk1cd5kr0`, `ne6feef5y`, nothing to change. None is closed yet: that names the pull request.

## Decisions (technical)

| Decision | Tradeoff |
|---|---|
| The newest test that *rated* a part stands; one cut short, or answered by another model, takes nothing away | An older pass may outlast a test nobody finished |
| Joined results leave out tests that did not finish a part, unless none did | Fewer answers counted, against one team's outage unrating an AI for all |
| Partly scored measures are refused; only Civicsmith's own may be of real public matters | A scorer without the answers can record nothing |
| A limit this release can't name leaves the AI out as `unread`; an unknown figure, `below` or reason is passed over | An old copy may lose an AI, against a member untold of a limit |
| A test's estimate takes 3 to 5 characters to a token and 60 to 1,500 tokens an answer | A wide range; nothing better is known before the first run |
| A test followed for over a day is read every 15 minutes, not every minute | A late result shows a little later |
| A team's check is never reworded, and an answer to it goes when the team's own AI changes | Write another check; answer again |
| An account's AI told that it serves one member is told again once the account is lent | One more statement, against one no longer true |
| A loan to a project the lender left ends for good at the next daily upkeep | Back within the day, it still stands |

## Questions

1. **For Bob, `qbsdjh`: does lending put the account on the project's list at once?** *Recommended and followed:* yes, last, and any of the project's owners may take it off, as with the team's account (`4fw3dv`). The other way: an owner adds it.
2. **For Bob, `qbsdjh`: does the lender's own work in that project count against their loan's limit?** *Recommended and followed:* no; it is their account, and the limit is on teammates.
3. **Technical, `g9d4dd` and `1yvbjm`:** `1yvbjm` still says that a member's account is used "only for the member's own questions". *Recommended:* add "and, where they lend an API account, a project's work". Limits 4 and 77 of `../contracts/ai-accounts.md` are out of date too.
4. **Technical, `avjdqm`:** it doesn't say what a lent account that its lender switched off does. *Followed:* it counts as not lent, since nobody in the project can turn it on.

## Fixes

The verifier's findings (`ai-join-verify.md`): **12 fixed, none rejected.** Every new case was seen to fail on the code before the fixes.

| Finding | Result | Why |
|---|---|---|
| V1 | Fixed | Whose an account is decides, not its list. In a ranking the team's account stays the team's though a member added it to their own list, and another project's comes after this project's |
| V2 | Fixed | Signing in to an account in a provider's program ends its loans in the same transaction, and so does a list that makes its plan no API one. The account's owner sees it in their history |
| V3 | Fixed | An objection is shown before the statement for a group, and each statement's objection is told as an item of its own |
| V4 | Fixed | The newest test that any marks could judge replaces an older one, whether or not a mark is set now; one cut short replaces only another such |
| V5 | Fixed | By the same rule: each part's test is kept by itself, and exploring is judged beside the newest investigating at each look |
| V6 | Fixed | An account's limits and all its loans' are in one currency, whichever is set first. Found beside it and fixed: a limit in another currency than the plan's free amount, which were mixed in the same way |
| V7 | Fixed | A connection's test is held to the free amount and to the owner's own limits that stop. The old behaviour with a provider's limit or an empty credit stays |
| V8 | Fixed | A test asked to stop stays `stopping` until it is read, so what it found and spent is kept |
| V9 | Fixed | `payer` is left out of the refusal, and is `null` in `costOf`, where it is a project hidden from the member. The account's id, which names nothing, stays |
| V10 | Fixed | An exploring pass counts as rated, though it waits for investigating. So an older failed exploring test no longer speaks in place of a newer pass, as in `slice/ai-accounts` |
| V11 | Fixed | The statement says that it is made again if the account comes to serve more people, and the group's is true of an account one person connected and lends |
| V12 | Fixed | Both comments are wrapped as the rest |

**Contract changes**, all in `slice/ai-accounts`. `dist/ai-list` is the only package whose contract uses this one, and it uses none of these items.

| Item | Change | Why |
|---|---|---|
| `AccountsForWork.chooseToTest` | May refuse `limit_reached`, `free_amount_used`, `room_taken`, `money_not_measurable` | V7 |
| `AccountsForWork.costOf` | `payer` may be `null` | V9 |
| `ChooseDetail`, `OpeningGiven`, `AiAccount`, `OwnAi`, `AiTest`, `stopTest`, `lendAccount`, `reconnectAccount`, `rankAccounts`, `TeamBeforeProject`, `MoneyNotMeasurable` | Words alone | They say what the fixes do |

**Tests:** 11 new cases in `slice/ai-accounts` and one in `dist/ai-list`, which now has marks for exploring. No case or assertion was changed or taken out. Both packages pass, but for the `dist/ai-list` case that needs `ssh-keygen`, which this machine lacks, so it was skipped.
