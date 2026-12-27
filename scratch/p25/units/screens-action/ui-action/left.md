# ui-action: what the next writer must know (after part 1 of 5)

Built (part 1): the Action dashboard (`/app/actions`, `/app/actions/<project>`) and Start an action (`/app/start-action[/<project>]`), exported, joined to ui/interface, 9 tests in test/action.test.ts (fixtures and `drawn` in test/drawn.ts: use them). CLAUDE.md of the package says which file holds what. package.json/tsconfig.json: add slice/filings, slice/plans, slice/plan-replies, slice/litigation-holds, slice/guides, slice/counsel-packets as you use them, then `pnpm install`.
Not done here on purpose: the canon's entry, `canon package-keys` (the keys block of CLAUDE.md is empty), the one whole run of the tests, and part 5's lines in other packages.

Shared, take it: parts.ts `AT` (add your addresses there; startAndSend, action and requestRecords stand and are linked to already), `mayAct`, `courtBefore`, `choicesOf`, `maybe`/`givenOf`/`valueOf` for readings asked only at times; shown.ts `actionNamed`, `addresseeSaid`, `tiersSaid`, `moveSaid`, `clockSaid`, `kindSaid`; dating.ts `proposals`, `statingDate`, `datesStanding`; started.ts `statingTier`; start-judged.ts `breachWays` (reads StartView's memory: pull it apart if Start and send needs it); choosing.ts; worth.ts `strengthOf`, `breachSaid`.

Must know:
- NO op of slice/action, action-dates (and look at filings, holds) has a `target`: never give `on`, give a `key` with the id, and gate each act by `mayAct` (project null: contribute alone).
- An action's own `project` is on ActionBrief; `ownProjects` tells the position.
- Records request = `evidenceSeeking` and not `request_for_comment` (`isRecords`), since KindShown has no `own`.
- A word's value is a string or a number: `said({key, values})` with a View as a value throws only when drawn. Reasons begin with "because"; "know(s) not", "data", "content", "user" are refused by edge/words' say test: run `node --test test/say.test.ts` there after adding words.
- Words are in screens.ts under "`ui/action`: what its screens share", `screen.action.*` (shared and the action's page), `screen.actions.*`, `screen.start-action.*`. The action's page has the id `action`: mind the keys that stand.
- clockSaid needs `due`'s type cast to DueTold; `workedOut(name, due)` folds need a name of their own.
- A `together` in a `stack` or `sheet` row breaks inline words apart: wrap a sentence in `paragraph` or `small`.
- To draw what is built: in this folder `node --conditions=browser draw.ts [dash|start]` (data.ts has the answers, shots/ the pictures); add your screen and its ops' answers there. The drawing: `OLD_REPO=... node tools/design/draw.mjs <screen> <desktop|phone> out.png`.
- Biome is killed when memory is short ("Killed"): wait and run it again.

Contract text for later parts (export each with its code; the ids and addresses are the task's):
- action (`xh9rrm`): One action, at `/app/action/<action>`: what it says, rests on and is due with; every letter; its promises, reminders and history; and every act on it. `opens: ["action"]`.
- startAndSend (`xqks2a`): `/app/start-and-send/<action>`, or `/<plan>/<option>` for an option not started: what it will say and what stops it, preparing, approving, and recording that a member sent it. Civicsmith sends nothing.
- requestRecords (`ktjrgt`): `/app/request-records`, `/<project>`, `/<action>` once begun: a records request in one page, from the office to the date the law gives.
- hold (`7vkb7r`): `/app/litigation-hold/<which>`, a hold's, an action's, a case's or a project's id. holdNotice (`c0p1qh`): `/app/hold-notice/<hold>`. counsel (`n7d7y9`): `/app/brief-counsel/<project | action | packet>`.

Contract changes: none of another package. Notices taken: none stood on this new package. Raised: a flaw on slice/action-keeping `KindShown` (a profile's kind has no name in any answer), so a kind's key is shown meanwhile (`kindSaid`): put `label` in its place once it is there.
Before the check: the page docs/.../owed/ui-action.md and ui-drawings.md have part 1's lines; add yours. Part 2 adds a date by `dependency` (before an event), the one basis `statingDate` lacks, and takes its line out of "Owes".

Decisions, each with its tradeoff:
- The tier, the laws and the dates are taken on Start an action after `create_action`, each its own act with its own reason, since that op takes none. Against: more presses, and once the page is left they are done on the action's page.
- due.ts is a copy of ui/subjects' due-working.ts, in the same words, since no package of screens imports another and ui/shell's items weren't to be changed. Against: a change of the trace is made twice.
- What would be refused is asked as the typing pauses. Against: a request at each pause.
- The feed's items are picked by the names of their kinds (actions-needs.ts `OURS`). Against: a new kind of this area has to be added there.
- Dates that passed: more than 200 are said to be many and not counted.
Possible questions for Bob: none.
