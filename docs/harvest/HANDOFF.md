# Civicsmith re-architecture: handoff

As of 23 December 2026, kept by Port #7 for Port #8. **This is one page of about 5 KB, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. A rule of Bob's goes in its ruling, a lasting lesson in a skill or the workflows' README, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

## Where the work stands

- **Built:** the kernel, the substrate, the foundations, the fleet (its worker for the assistant is called by nobody yet) and intake.
- **Slices:** 25 have their code. Ten have a merged contract alone: `understanding`, `projects`, `case-preparation`, `case-signing`, `determinations`, `action`, `filings`, `escalation`, `plans`, `assistant`.
- **Edges:** built are the composition root (`app/plane`), the words, the interface's shell and look, `dist/bundler`, the list of AIs and its scorer, and the walks over the whole program. `ui/feed` and `dist/installer` are contracts. None of the fourteen packages of screens exists, nor `app/browser-tool`.
- **Seen working:** the parts with code start as one program, in which a document is read, found and cited, a question concluded, and a copy put back. No Civicsmith was ever deployed from here.
- **The process:** passed tests are kept in one cache and not run again (416, 435); a package's tests rest on the contracts beneath it and not on the code behind them, and the walk of the whole program waits until everything is built, merged and settled (`pnpm walk`, 438); the build refuses what was agreed (436); contracts are looked up by item (420, 437); each unit has a page of its own for what it owes.

## Running

None. Port #7 has finished: the process updates of item 421 are all in, `claude/tests-fast` (pull request 330) the last.

## Queued, in this order (Bob, item 421)

Arguments are in `docs/engineering/slices/workflows/`.

0. **First, what Bob wants to go through with you:** the session's habit of adding tests, checks and walks nobody asked for (439). Port #7 offered him four places to look: four workers for every unit, however small; the blind check for tools and small fixes; holding every package until all notices below it are closed; the long reports and records. Nothing is decided: ask him before the rest starts.
   Then item 439's three tests that read other packages' code: `app/plane`'s `test/names.test.ts`, `edge/words`' `test/contracts.ts` and `bound.test.ts`, `dist/bundler`'s tests; and the `packages/*/*/src/**` inputs in their `turbo.json`. One worker.
1. **The open notices of every tier, lowest first:** 650 on 23 December: the kernel 12, the foundations with the fleet 44, the substrate 34, intake, the slices and the tools 273, the edges 287, of which 258 on `edge/words`. `canon notices --below` holds every unit until they are settled; one that needs no change is closed with the reason. Four units, one after another: `notices-all.json`.
2. `understanding`, then `projects`: `understanding-projects.json`.
3. `case-preparation`, `case-signing`, `determinations`, `action`, `filings`, `escalation`, `plans`, `assistant`. `OWED.md` says what each must do.
4. The screens in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md), beginning with `ui/signing`, `ui/entry` and `ui/interface`; Bob sees the first before the rest are made like them. Then the installer.

## Blocked or held

Open with Bob in the viewer; none holds up a unit:
- `qev7wr4yc`: the 23 rules every AI is told. No AI is tested with the draft.
- `qmrg61ske`: what "short" means for a contract.
- `qftqhb5as`: which AI providers' programs a new Civicsmith comes with.
- `qr6wf6m4y`: whether a trial installation may be made. None is, until he says so.
- `qbv6rb4k3`: whether a screen may ask for an act by its name.

Six answers of his, all "As recommended", have no item yet: the list is in `OWED.md`, "The canon". Ask the discussion session for their numbers.

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, aren't offered before they are tried (`OWED.md`).

## How Bob works with us

- He is an experienced architect. Say plainly what is wrong and what it costs, give a view, push back. Plain words, short reports, no list of keys. He edits no file and types no command: give exact clicks.
- **He watches how long steps run, and asks.** Look at a step that takes over an hour before he does, and tell him why.
- **Add no test, check, gate, walk or report he hasn't asked for** (439).
- **No test that has passed is run again, ever.** A package's tests rest on the contracts beneath it, not the code; the walk of the whole program is made only when everything is built and merged and every notice settled (438). Pull requests land one at a time, and nobody cancels a run.
- Use workers wherever that is reasonable, on Opus at medium effort. Send them paths; they save reports to files. He says not to worry about usage (415).
- Only what he typed is his. Look at the canon, his rulings and the old log before asking him (208, 243). Whoever finds a question that is his raises it in the viewer.
- He decides what is built, and when (313). Put nothing off.
- Say what was checked and what was only produced.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 440 |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) and [`owed/`](../engineering/slices/port/owed/README.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How to run units, with lessons | [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The sessions | Port #7 is depth 1, Port #8 depth 2 (391). The discussion session is Arch #8 (`session_018Bhcedg8znZ2oG2B8DqMxN`; [`DISCUSSION.md`](DISCUSSION.md)); it gives out §6 numbers |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
