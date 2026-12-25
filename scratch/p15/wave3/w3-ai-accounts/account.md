# w3-ai-accounts: account

Done and committed: 7a30a406 on claude/w3-ai-accounts, on top of claude/w3-own-ai-gateway (b4c07248). Not pushed.
`pnpm check` of slice/ai-accounts, fleet/provider-programs and app/plane passed (125 tasks, 0 failed); biome clean; edge/words, slice/restore, slice/assistant and slice/ai-use type-check; the three key lists are current.

**What was done**
- `connectAccount`, `reconnectAccount`, `beginSignIn` declare `asksPassword` (door: "always"); `password` left their arguments, `PasswordWrong` and `SignInPaused` their codes, `confirmPassword` the start (`app/plane` in step). Nobody else calls the three acts. `edge/words` needs no change: the door's refusals and the acts have their words.
- contract.ts has the paper's words for this unit's part. Kept as today until slice/ai-use has its code: the head's first two paragraphs (reworded to cover both parts), "asked within", `AiAccountsRoot`, `startAiAccounts`, `AI_PROGRAM_LOAN_PURPOSE`, `AiAccountsReach.send`, `OpenedSignIn`, `CallCredential`, and the section "what the use of accounts asks".
- `kernel/ops`: not changed. The comment of `OpSpec` was already mended on main (notice nh3xcx104 is no longer open); this unit makes it true.
- Read whole: all files of src/ but slice/ai-use's (calls, choose, explore, estimates, attention, totals, days, money, and limits but for its first part), which I opened only where this part rests on them. Of the tests, read whole but for their imports: connecting, signing-in, lending, owners, ranking, forms, catalog, migrating, gateway-keys and declared; no fault found in them. Not read whole: own-ai, openai, limits, free, and the makers lists.ts, routes.ts and support.ts (only what I changed or rested on), nor the cases of slice/ai-use's part.

**Faults mended**
1. `finishSignIn` read the sign-in's row, then waited. A second finishing that came just after the first could make a second account on the same secret; one whose row the upkeep dropped as it lapsed could connect an account to something already ended. The row is now asked for again right before writing (`isOver` in connect.ts): `sign_in_absent`. Test: "a sign-in that lapsed and was cleared away while it was being finished connects nothing" (it passes; I didn't run it against the old code). The double finishing has the same guard and no test of its own.
2. A sign-in over at once (refused, lapsed, unknown in the program) left a stray secret without arming the alarm (9pt351): it does now. No test of its own.
3. `addTeamAccount` answered `account_absent` for a team account not opened to projects, which every member sees; the contract's code for that is `list_mismatched`. Code and the one assertion in choosing.cases.ts changed.

**The compacted builder's last lines** (history here is shallow, so found by comparing with merge 34eda6b9 in place of plain blame): written anew are `sealSignIn`'s head (src/outside.ts), the binding of the secrets in test/workers/support.ts, and in fleet/provider-programs `keyName` of devin.mts and `source`/`memoryMib` of the `zcode` row. The values are the same, checked against the contract, the other rows and the survey. Left: single braces, the import names `allowedBy` and `AI_PROGRAM_LOAN_PURPOSE`, and lines in the comments and types of both contracts: those of slice/ai-accounts were read blind with the papers, as the task says; some 60 of fleet/provider-programs' contract.ts are not among the 4 lines of code and tests the task names, and I didn't judge them.

**Paper changed** (splits/contracts/slice-ai-accounts.ts)
- `Connection` and `NotConnected` say, as main does since w3-own-ai-gateway, that a corrected name at the gateway makes an account `refused`: the paper was older.
- "Asked within" and "The password" now begin `// Rule: <name>.`: without it `canon item` doesn't give the rule with the items that point to it. One comment of `AiAccount` reflowed, the same in contract.ts.

**Contract changes and users:** connectAccount, reconnectAccount, beginSignIn, ConnectCode, AiAccountsStart; comments of AccountAbsent, AccountOrder, AiAccount, clearStop, MoneyNotMeasurable, removeAccount, RemovedAccount, setLimits. Users by the dry run: edge/words, ui/entry; neither must act. "Must act" is `none`, and the dry run raises no notice.

**Tests:** new in declared.test.ts: the three acts alone ask for the password. Taken out: wrong passwords and their pause at connecting, which the door (kernel/ops) and kernel/credentials prove.

**Notices**
- slice/ai-accounts: none open now. ne2r2j8zp (jg6v82) and nnd1cd54m (x25wvn), open when I began, were built by w3-own-ai-gateway beneath this branch and have been closed meanwhile, not by me.
- app/plane, one line of which changes here: n2ajsad55 (v0y95w) and npkpqvx27 (j69h1r), a team's copy of two kinds (item 556), are open and NOT taken. They are not of this split and wait on slice/export and slice/restore, which have notices of the same change. `canon notices --below` names them as standing in the way: whoever lands this must have that settled or decided.
- kernel/ops has nxdvcn598 (`NotCitable`), not taken, since that package isn't changed here.

**Technical decisions**
- `asksPassword` for all calls and not by the arguments (`always`). Tradeoff: connecting the built-in AI, which gives no secret, asks for the password too; 7gsw18 says "always".
- The late finisher of an already finished sign-in is told `sign_in_absent` and not shown the account made. Tradeoff: after a double press one of two answers is a refusal; the contract's comment of `SignInAbsent` says so ("or it was finished").

**Questions for Bob:** none.
