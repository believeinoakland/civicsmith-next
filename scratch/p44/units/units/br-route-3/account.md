# br-route-3: account
Commits nobody but the writer has read: c "What was asked stands beside the button" (first on the branch), the hand resolved merge of claude/br-route-4 (f0dfe792e) in ui/feed src/asked-whose.ts (both sides kept: mayOf and mayNameDoer), a clean merge of origin/main (b656b4096), 0476680de, e10dc74c2. Head e10dc74c2, pushed. No pull request.

Ran and passed, by `once`, each after failing first: ui/feed test/asked.test.ts; ui/shell test/view.test.ts (new test: each state of §6 that has words). Type checks of all nine folders with their tests pass (app/plane's tests by its own build only: assistant.cases.ts was edited, not type-checked apart).
`pnpm check` of the nine folders waited behind another worker's check and was cut off by its own time limit after 0.8 minutes: 3 tasks ran and passed (ui/matter's and ui/home's tests among them), none failed, 185 of 212 weren't reached. So NOT run on this code: the tests of ui/question, ui/settings (kind's name, new), ui/subjects, edge/words, app/plane (assistant.cases.ts, started again, new), and ui/shell's in a browser and ui/feed's others, unless the third task was one of them.
biome passed on every changed file; package-keys --check --since origin/main passed; merged --dry-run raises no notice.

Drawn and looked at, wide and light, narrow and dark: question, question after a removal, matter being made, bias (policy), calculation. Pictures and the script are in look/ (look/src/look.ts <out>). Nothing had to be changed. Not looked at: a phone in light, a wide page in dark; a determination's own page; the queue's new button.

For the reader to look at:
- ui/feed src/asked.ts startAssistantRun: what is noted (`before`) and put back where another run is refused.
- ui/feed src/asked-whose.ts askedOfThingRun: finds by any thing named; `of.kind` no longer narrows it.
- ui/shell src/asked-work.ts, whole; `openAssistant` in src/start.ts (#opensAssistant).
- ui/shell now depends on ui/feed, slice/assistant, kernel/members and kernel/store, for types alone; pnpm-lock.yaml was edited by hand for it and passes --frozen-lockfile. Its contract is 98,690 bytes, near the bound of 100,000.
