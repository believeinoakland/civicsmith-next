# Civicsmith re-architecture: handoff

As of 24 December 2026, kept by Port #8. **This is one page of about 5 KB, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. A rule of Bob's goes in its ruling, a lasting lesson in a skill or the workflows' README, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

## Where the work stands

- **Built:** the kernel, the substrate, the foundations, the fleet (its worker for the assistant is called by nobody yet) and intake.
- **Slices:** 25 have their code. Ten have a merged contract alone: `understanding`, `projects`, `case-preparation`, `case-signing`, `determinations`, `action`, `filings`, `escalation`, `plans`, `assistant`.
- **Edges:** built are the composition root (`app/plane`), the words, the interface's shell and look, `dist/bundler`, the list of AIs and its scorer, and the walks over the whole program. `ui/feed` and `dist/installer` are contracts. None of the fourteen packages of screens exists, nor `app/browser-tool`.
- **Seen working:** the parts with code start as one program, in which a document is read, found and cited, a question concluded, and a copy put back. No Civicsmith was ever deployed from here; a trial installation comes once everything is built (457).
- **The process:** passed tests are kept in one cache, whatever their age, and not run again (416, 435, 449); a package's tests rest on its own files and on the items it uses of the contracts beneath it (447), and the walk of the whole program waits until everything is built, merged and settled (`pnpm walk`, 438); a tool, a small fix or notices take one worker, the blind check is for new packages and changed promises, and nobody writes build reports (440); the build refuses what was agreed (436); contracts are looked up by item (420, 437); each unit has a page of its own for what it owes.

## Running

Since 00:45 UTC on 24 December, with the worktrees in `/home/user/wt/` and the arguments in `docs/engineering/slices/workflows/`:
- `wave1.json`: `understanding` (`claude/s-understanding`) and `projects` (`claude/s-projects`);
- `screens1.json` (458): `s-entry-needs`, which is what `ui/entry` lacks of the kernel, `s-ui-signing`, `s-ui-entry` and `s-ui-interface`, each on `claude/<name>`;
- `ai-rules.json`: `s-ai-rules` (`claude/s-ai-rules`), which brings the code to the 23 rules Bob approved (461).

**The open notices are done** (421), and the browser repairs with items 451, 452 and 462 (pull request 343). Only the 50 that item 461 raised stand open, and `s-ai-rules` takes them.

## Queued, in this order (Bob, items 421 and 457 to 459)

Each file of arguments says what waits for what, and whether a unit has a blind check. Notices are cleared as they come: a unit is held by those on its own packages and on the items it uses of others (`canon notices --below`, 440).

1. **The first screens, to Bob:** the coordinator shows him the first one as soon as it stands, as a page on claude.ai and pictures; `screens1.json` says where the builder leaves them.
2. `wave2.json`: `case-preparation`, `determinations`, `action`, and the signatures of a device (450, 460).
3. `wave3.json`: `case-signing`, `filings`, `escalation`.
4. `wave4.json`: `plans`, then `assistant`.
5. The other screens in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md), once he has seen the first. Then the installer.
6. **The trial installation, and its walks** (454, 457), once everything is built and every notice settled: in the account of item 97, within the limits 454 lists. A complete walk; each flaw becomes a notice or two; they are settled; the journeys a mend could have changed are walked again; and so on until one complete walk finds nothing new. Then it is removed whole. It needs the direct deploy, which nobody has written, images never built yet, and `registry.cloudflare.com`, which only Bob can allow (`OWED.md`).
7. **The full development release** on Cloudflare, after the clean walk (457). Whether it is walked completely too, ask Bob once the trial's last walk is done, with what the trial left unproved (459).
8. **Real AI providers** (459), once that installation stands, and any walk of it he asked for is clean: Bob registers two to five himself, in Civicsmith's own screens; then a representative AI-assisted investigation is walked, its scenarios and their estimated cost shown to him first. Until then a stand-in answers every AI step. It needs the approved rules in the code (`s-ai-rules`), and the programs of the providers he names ticked at the installation (453).

## Blocked or held

No question stands open with Bob. No AI is tested before the 23 approved rules are in the code (461).

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, aren't offered before they are tried (`OWED.md`).

## How Bob works with us

- He is an experienced architect. Say plainly what is wrong and what it costs, give a view, push back. Plain words, short reports, no list of keys. He edits no file and types no command: give exact clicks.
- **He watches how long steps run, and asks.** Look at a step that takes over an hour before he does, and tell him why.
- **His four rules** (447): every test, check, measurement and deployment is worth its cost, by something necessary that nothing else gives; a test that has passed isn't run again without cause; a measurement is proposed to him first; the program is walked only when everything is built and merged and every notice settled, or when he asks. Add no test, check, gate, walk or report he hasn't asked for (439). Pull requests land one at a time, and nobody cancels a run.
- Use workers wherever that is reasonable, on Opus at medium effort. Send them paths; they return a few lines. He says not to worry about usage (415); of this account, through Arch #9: "So don't slow down usage in this acocunt because you're worried about running out of tokens." Use it freely until 26 December. His rules on what a test or a measurement must be worth stand.
- Only what he typed is his. Look at the canon, his rulings and the old log before asking him (208, 243). Whoever finds a question that is his raises it in the viewer.
- He decides what is built, and when (313). Put nothing off.
- Say what was checked and what was only produced.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 469 |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) and [`owed/`](../engineering/slices/port/owed/README.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How to run units, with lessons | [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The sessions | Port #7 is depth 1, Port #8 depth 2 (391). The discussion session is Arch #9 (`session_018BhceeogTVCdLiJ2RuNrXd`; [`DISCUSSION.md`](DISCUSSION.md)); it gives out §6 numbers |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
