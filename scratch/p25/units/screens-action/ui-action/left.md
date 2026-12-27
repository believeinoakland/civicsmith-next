# ui-action: what the next writer must know (after part 2 of 5)

Built: the Action dashboard, Start an action (part 1) and Action (`/app/action/<action>`, part 2), exported, joined to ui/interface; 21 tests in test/action.test.ts and test/action-page.test.ts (fixtures and `drawn` in test/drawn.ts). CLAUDE.md of the package says which file holds what. package.json/tsconfig.json: add slice/filings and slice/counsel-packets as you use them, then `pnpm install`.
Not done here on purpose: the canon's entry, `canon package-keys` (the keys block of CLAUDE.md is empty), the one whole run of the tests, and part 5's lines in other packages.

Shared, take it: parts.ts `AT` (add your addresses; `hold` stands and Action links to it by the action's id), `mayAct`, `courtBefore`/`courtBeforeAny`, `choicesOf`, `bundled` (one read, then several by name), `labelledEach`, `whenDay`, `byAndWhen`, `worded`/`wordedOrNone`; shown.ts; dating.ts `proposals`, `statingDate`; started.ts `statingTier`; start-judged.ts `groundFields` (any screen with `texts` and `ground`), `discloses`; whom.ts `whomTo`, `textField`; start-rests.ts `restsOn`; naming.ts `whomIn`; holding.ts (held as a document or an account; typed by ActionView: loosen it to a Pick if Start and send or the notice needs it); removing.ts (the same); choosing.ts; worth.ts; action-pressure.ts `pressureFields`, `PRESSURES` (for part 5's pressure from elsewhere).

Must know:
- EVERY day given to slice/action or slice/action-dates (`When`) needs `{value, precision: "day", zone}`: a bare day is refused. Take `whenDay(readings.zone, day)`, with `zone: look(OPS.teamZone, {})` among the asks. Part 1 gave bare days: mended here. Days typed as strings in a contract (`met`, `on` of a silence, of a reminder, a ground's `day`) stay bare.
- NO op of slice/action, action-dates (and look at filings, holds) has a `target`: never give `on`, give a `key` with the id, and gate each act by `mayAct` (project null: contribute alone).
- Records request = `evidenceSeeking` and not `request_for_comment` (`isRecords`; on an action `asksForRecords`, `null` while it can't be told).
- A words' value is a string or a number, no plural forms. Reasons begin with "because"; "know(s) not", "data", "content", "user" and the like are refused: run `node --test test/say.test.ts` in packages/edge/words after adding words.
- Words are in screens.ts: `screen.action.*` (shared and the action's page), `screen.actions.*`, `screen.start-action.*`. Pressure's kinds: `codeWord("docket.pressure-kind", …)`.
- A `together` in a `stack`, `box` or `sheet` row breaks inline words apart: wrap a sentence in `paragraph` or `small`.
- Citations' titles have to be the canon's own: titles.txt and tit.py here compare them (`python3 tit.py`, `w` writes); refresh titles.txt with `c2.sh show <keys>`.
- To draw: in this folder `node --conditions=browser draw.ts [dash|start|action]` (data.ts, data-action.ts have the answers, shots/ the pictures; LATE=1 a date passed). The drawing: `OLD_REPO=... node tools/design/draw.mjs <screen> <desktop|phone> out.png`.
- Biome is killed when memory is short: wait and run it again.

Contract text for later parts (export each with its code; the ids and addresses are the task's):
- startAndSend (`xqks2a`): `/app/start-and-send/<action>`, or `/<plan>/<option>` for an option not started: what it will say and what stops it, preparing, approving, and recording that a member sent it. Civicsmith sends nothing.
- requestRecords (`ktjrgt`): `/app/request-records`, `/<project>`, `/<action>` once begun: a records request in one page, from the office to the date the law gives.
- hold (`7vkb7r`): `/app/litigation-hold/<which>`, a hold's, an action's, a case's or a project's id. holdNotice (`c0p1qh`): `/app/hold-notice/<hold>`. counsel (`n7d7y9`): `/app/brief-counsel/<project | action | packet>`. Part 5: once it stands, Action's line for tier 3 (`waysOn` in action.ts, `screen.action.counsel-first`) gets the link to Brief counsel; and that a threat needs no hold (`sayNoHoldNeeded`) is offered on the hold's page alone.

Contract changes: none of another package. Notices taken: none stood on this new package. Raised by part 1: a flaw on slice/action-keeping `KindShown` (a profile's kind has no name in any answer), so a kind's key is shown meanwhile (`kindSaid`): put `label` in its place once it is there.

Decisions, each with its tradeoff:
- The tier, the laws and the dates are taken on Start an action after `create_action`, each its own act. Against: more presses.
- due.ts is a copy of ui/subjects' due-working.ts, and naming.ts of ui/projects', since no package of screens imports another. Against: a change is made twice.
- What would be refused is asked as the typing pauses. Against: a request at each pause.
- The feed's items are picked by the names of their kinds (actions-needs.ts `OURS`). Against: a new kind has to be added there.
- Dates that passed: more than 200 are said to be many and not counted.
- Letters come 200 to a page; what a letter answers and the pressure section look on the page at hand, and say so where some are missing.
- The team's contact and who spoke for the team are typed as handles, since `roster` is the administrators' alone; the program judges them. Against: a slip is told only at the press.
- A proposal is taken up only as it stands. Against: to change one, a member does the act by hand and sets it aside.
- What is proposed for every action is read (200) and picked by the action, since no op asks by one; more is said to be unread.
- An invited member's short form is looked for among the first 200 actions of each project they are invited to.
Possible questions for Bob: none.
