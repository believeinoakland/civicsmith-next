# `slice/ai-accounts`: port report

22 December 2026. Mode: contract only (branch `claude/contract-ai-accounts`).

**Done.** The package did not exist on the branch: scaffolded as the merged ones are, with `contract.ts` (about 1,770 lines, every item declared, none implemented), `CLAUDE.md` with its generated keys, and `test/tsconfig.json`. Choices, refusals, provider facts, needs and questions are in `ai-accounts.md`. Type-checked with its dependencies; `biome check` clean.

**Steps 3 and 4 of the task not done, by the mode:** no `src/`, no test ported or run. The task's line that the package is pure is wrong: it keeps tables in the head, so its tests will need workerd.

**Tests.** Kept 0, dropped 0, added 0. For the build: the old suites (`ai-accounts` 19 test files, `ai-use` 12) were read by name only. Survey F §6 lists what is worth carrying: the order of owners with each absent; a switched-off use never moved past; keep-away before any account; a locked check; unreadable settings refuse; nothing stated is never zero; a day at the zone's edge; counts per payer; a planted secret found nowhere.

**Contract changes to other packages:** none made. Needed: `kernel/credentials` (replace a sealed token during a run; blocks lasting sign-in subscriptions), `found/signatures` (a namespace and key for the list), `kernel/authority` (`positionReader`; and a reader of whether and since when a project is hidden), `substrate/analysis` (its suggestions switch gives way to one here). Users of this contract today: none.

**Notices taken:** none were open.

**Read.** The package's entries and every entry cited; the four standards groups' entries used; RULES, SURVEY, SUMMARY, survey F whole, BELOW in part (long rows cut); the contracts of `kernel/credentials`, `ops`, `scheduler` and the parts used of `authority`, `store`, `instance`, `signatures`, `civil-time`, `calc`; the old schemas and the account and limit rules; the lane's drafts of accounts and most of the catalog.

**Provider facts.** Two of Anthropic's pages were read directly. Cloudflare, OpenAI, Google, OpenRouter and GitHub could be checked only through search summaries: this session's network refused `developers.cloudflare.com`, `developers.openai.com`, `ai.google.dev` and `openrouter.ai`. Someone who can reach them must read those pages before the first list is written.

**Decisions with the most effect:** a member's own account, by key too, serves that member alone (item 313, over the lane's lending); the owner named at connecting is taken as the statement of scope, and no plan is refused for its terms; a move along a list needs the owner's explicit yes; every step is judged whole again; room is held against limits.

**Questions:** two technical (the list's signing key; the list service learns nothing of the copy) and three for Bob (Claude subscriptions, given what Anthropic's page says to application builders; a member's own account when a project's is at its limit; who pays for re-tests), each with a recommendation, in `ai-accounts.md`.

## Fixes

22 December 2026, from `ai-accounts-verify.md`: 37 findings, 36 fixed and 1 (V37) fixed in part, its third citation rejected. There is no code, so no test could be written or run; the package is type-checked and `biome check` is clean. For the build, each defect below is a case its tests should hold.

- **V1** fixed. An owner with an account that was ever turned on pays; if it is off the work refuses `account_off`. A change of payer within an act, whatever the cause, refuses `payer_not_agreed` (known by the act's id, so `UseAsked` needs no new field) and shows as `movedFrom.why: "changed"`.
- **V2** fixed. Each account met along a list is judged as the first was, its refusals included.
- **V3** fixed. Only the first account is used; one serving no AI offered is passed only where the owner declared the list.
- **V4** fixed. `credential` judges a stop, both keep-aways and a removal again, with codes; a connection's test is excepted from keep-away as before.
- **V5** fixed. A call reported again fills in what was unsaid, and stops the account if it was charged to credits.
- **V6** fixed. `Room` is in tokens, calls and money; how money is held without prices is stated, as is `room_taken`; the promise now covers steps running together.
- **V7** fixed. A call that states no cost keeps its room counted; `LimitStanding` shows it (`unstated`, `measurable`); a limit that can no longer be measured refuses and is told.
- **V8** fixed. A bad shipped list no longer refuses the start; `ListState` may be `null`, and administrators are told.
- **V9** fixed. The list is judged at first need, not in the synchronous start; `listKeys` given. The namespace still rests on technical question 1.
- **V10** fixed. Days are placed when asked for, by `governingZone`, UTC with none; dependency on `found/jurisdictions` added. Each op that needs a day has a call's context, so no slot is needed.
- **V11** fixed. `OwnersAi.decide`; joined members see limits (`AccountWithLimits`), not use.
- **V12** fixed. `left_list` names only whose list it was.
- **V13** fixed. `asker` added; whose questions each account explores is stated; a question is put only to owners who may see its project, and the team's never for a hidden one (`question_hidden`).
- **V14** fixed. The answer names question and day; one yes is one act on that question; "no" is `use_switched_off`.
- **V15** fixed. `markAttentionSeen`, and an `item` on what is told once.
- **V16** fixed. Upkeep gives back only the room; the hold is kept and calls still count to it.
- **V17** fixed. A new place at each connecting; `keyDue`.
- **V18** fixed. The place is recorded before the key is put, and upkeep empties one left by a connecting cut short.
- **V19** fixed. Connecting records only the recipients it was given as shown (`told`); who must have been told for work of no one member's is stated. One telling per recipient, not per account, is kept: `fystn8` makes the provider or host the thing not yet disclosed. In the notes (choice 18).
- **V20** fixed. `OwnAi.recipient`, `Chosen.address`, and what the plan of a team's own AI is.
- **V21** fixed. `Estimate` gives money by currency and the calls it leaves out; `ActEstimate` names steps not estimated and not served.
- **V22** fixed. The daily question carries its estimate; `serving` leaves out exploring.
- **V23** fixed. `HiddenReader`, with when a project was last hidden, so no event is needed; the need is in the notes for `kernel/authority`.
- **V24** fixed. Another owner's account that is not stopped answers `account_absent`.
- **V25** fixed. The team is given a built-in account, on, behind any outside one; in the notes for Bob to know of.
- **V26** fixed. `count` answers `otherModel`; administrators are told; the shared counts hold it.
- **V27** fixed. `model_gone` in `NotOffered`; it holds for the plan, on every account of the copy.
- **V28** fixed. `removed` in `myAi` and `ownersAi`; `aiUse` answers for a removed account.
- **V29** fixed. Unknown additions are passed over, or make one entry `unread`.
- **V30** fixed. `terms_changed` removed.
- **V31** fixed. `seal_key_missing` and `secret_unreadable` in `credential`.
- **V32** fixed. The five are in the notes, and an owner whose account goes with a team's own AI is now told.
- **V33** fixed. `limits_alike`.
- **V34** fixed. The page was read again (22 December 2026) and says it; question 3 now tells Bob whom option B can serve.
- **V35** fixed. The comment names `AccountsForWork.choose`.
- **V36** fixed. Export classes are listed by what the tables hold.
- **V37** fixed for `1tn9ty` and `69w1v3`. Rejected for `g3cdbq`: it is about the credential Civicsmith makes for a run to reach the record, not a provider's secret, so no change to it would change `CallCredential` (`jjnbmj`).

**Contract changes:** all to `slice/ai-accounts`, for the reasons above. No other package's contract uses it (`grep` over `packages/*/*/contract.ts`), so nobody else changes.
