# `slice/ai-accounts`: port report

22 December 2026. Mode: contract only (branch `claude/contract-ai-accounts`).

**Done.** The package did not exist on the branch: scaffolded as the merged ones are, with `contract.ts` (about 1,770 lines, every item declared, none implemented), `CLAUDE.md` with its generated keys, and `test/tsconfig.json`. Choices, refusals, provider facts, needs and questions are in `ai-accounts.md`. Type-checked with its dependencies; `biome check` clean.

**Steps 3 and 4 of the task not done, by the mode:** no `src/`, no test ported or run. The task's line that the package is pure is wrong: it keeps tables in the head, so its tests will need workerd.

**Tests.** Kept 0, dropped 0, added 0. For the build: the old suites (`ai-accounts` 19 test files, `ai-use` 12) were read by name only. Survey F §6 lists what is worth carrying: the order of owners with each absent; a switched-off use never moved past; keep-away before any account; a locked check; unreadable settings refuse; nothing stated is never zero; a day at the zone's edge; counts per payer; a planted secret found nowhere.

**Contract changes to other packages:** none made. Needed: `kernel/credentials` (replace a sealed token during a run; blocks lasting sign-in subscriptions), `found/signatures` (a namespace and key for the list), `kernel/authority` (`positionReader`), `substrate/analysis` (its suggestions switch gives way to one here). Users of this contract today: none.

**Notices taken:** none were open.

**Read.** The package's entries and every entry cited; the four standards groups' entries used; RULES, SURVEY, SUMMARY, survey F whole, BELOW in part (long rows cut); the contracts of `kernel/credentials`, `ops`, `scheduler` and the parts used of `authority`, `store`, `instance`, `signatures`, `civil-time`, `calc`; the old schemas and the account and limit rules; the lane's drafts of accounts and most of the catalog.

**Provider facts.** Two of Anthropic's pages were read directly. Cloudflare, OpenAI, Google, OpenRouter and GitHub could be checked only through search summaries: this session's network refused `developers.cloudflare.com`, `developers.openai.com`, `ai.google.dev` and `openrouter.ai`. Someone who can reach them must read those pages before the first list is written.

**Decisions with the most effect:** a member's own account, by key too, serves that member alone (item 313, over the lane's lending); the owner named at connecting is taken as the statement of scope, and no plan is refused for its terms; a move along a list needs the owner's explicit yes; every step is judged whole again; room is held against limits.

**Questions:** two technical (the list's signing key; the list service learns nothing of the copy) and three for Bob (Claude subscriptions, given what Anthropic's page says to application builders; a member's own account when a project's is at its limit; who pays for re-tests), each with a recommendation, in `ai-accounts.md`.
