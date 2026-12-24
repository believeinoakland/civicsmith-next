# Civicsmith re-architecture: handoff

As of 24 December 2026, kept by Port #9, for Port #10. **This is one page of about 5 KB, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

## Where the work stands

- **Built:** the kernel, the substrate, the foundations, the fleet (its worker for the assistant is called by nobody yet), intake, and 25 slices.
- **Merged since the last handoff:** the package template and the shared test setup (`tools/template`, `tools/world`; 483); how packages are built, with the compaction check (488, 492); rulings 484 to 494.
- **The known faults on `main`** (483) are mended, by pull requests 370 and 383, each checked blind twice: 15 of the 17 looked at were real; 21 and 23 were none. Of two, 7 and 22, a part waits for packages without new code: a hidden project's work is flagged when what it cites is retired (`slice/projects`), and `slice/docket` and `slice/case-signing` call `dropCarried`. Two words wait for the canon in `OWED.md`, "The canon, still to fold" (`gse9ge`, `w872jp`).
- **Thrown out:** the code of five slices, never merged (481).
- **On `main`, by a writer that was compacted, and so not to be trusted** (Bob, 482; 988 workers of ten sessions looked at; pull requests in brackets): `slice/inquiry` (293), `following` (297), `docket` (315), `registers` (318), `ai-accounts` with `fleet/keyholder`, `fleet/provider-programs` and `dist/ai-list` (279); `s-below9`, changes in about 17 packages (303); `intake/acquisition` with `found/reading` (283); `intake/capture` (211; 287 added to it); the readers of old Word and Excel files (228); `substrate/analysis` (155). They are being written anew ("Queued", 1). He has said nothing against what other builders wrote.

## Running

- **The docket,** on `claude/p9-docket`, no pull request yet. Its size was as planned, but two blind checks found 19 faults, 7 of them serious (`port/owed/p9-docket-qa/RESULT.md` and `check-trace.md` there). By Bob's word (492) its builder, `session_018BhceetGHWhwcbZTEfA5UU`, mends all 19 and says so in ten lines; what became of each stands in `MENDED.md` beside them. Then you: `main` is merged in, and the docket calls `dropCarried` of `slice/publication` where an act of its stops (fault 22), which it could not when it was written. Two fresh blind checkers, each half of `contract.ts` (up to and with the section "who has standing"; and from "what the docket owes" on, with the branch's changes in `slice/publication`), who read no old code and none of `p9-docket-qa/`. **If one still finds a serious fault, the packages over 100 KB stop and wait for Bob;** tell Arch either way. Else mend what is left and land it: the evidence folder comes out before the merge, with `RESULT.md` told in the pull request's description. After the merge fold 487 into `k8jkfx`; earlier, the fold's notices would hold the merges. The builder's session can then be archived.

Nothing else runs. The branches `claude/p9-*` but the docket's are merged.

## Queued, in this order (Bob, items 421 and 457 to 459)

1. **The rebuilds** (482, 483, 486, 488, 492), by [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md) and the route in the README beside it. **None has started; yours to start now.** The code of `understanding`, `determinations`, `projects`, `case-preparation` and `action` is thrown out (481): never merge `claude/s-<name>`, never go on from it, copy nothing from it.
   - Known faults of these packages are met in the new code: numbers 1, 3, 4, 9, 10, 13, 14, 17, 18 of [`faults-on-main.md`](../engineering/slices/port/faults-on-main.md), section 3 (10, 14, 17 and 18 were never checked in the code); its section 2 has 58 older findings nobody has held against `main` yet.
   - Under 100 KB, by the workflow: first the old Word and Excel readers, `fleet/keyholder`, `fleet/provider-programs` and `dist/ai-list`, side by side where nothing is shared; watch the first unit's compaction check live. Over 100 KB, each by a session, `intake/capture` first, beside the docket's mends (492), with the stop named under "Running". `understanding` and `projects` are each split into three, and litigation holds and pressure come out of `action` (483; `evidence/faults-splitting.md` beside `BUILDERS.md`). The thrown-out and the unwritten slices come after the packages they rest on.
   - **What is written anew,** from the contracts, lowest first; the old code goes as each replacement lands:
     1. what `s-below9` changed (pull request 303: `kernel/record`, `kernel/provenance`, intake, substrate and slices, some 1,900 lines), and the readers of old Word and Excel files (228);
     2. what came after the compaction in `substrate/analysis` (155);
     3. `intake/capture` (211), then `intake/acquisition` with its part of `found/reading` (283);
     4. `fleet/keyholder`, `fleet/provider-programs`, `slice/ai-accounts`, `dist/ai-list` (279);
     5. `slice/inquiry` (293), `slice/following` (297), `slice/registers` (318); `slice/docket` (315) is the trial;
     6. the thrown-out `understanding`, `projects`, `determinations`, `case-preparation`, `action`.
2. **The working frame,** in `ui/interface` and `ui/shell`, brought to its drawing (471, 493): first of the screens. Asked of Bob and not answered, so yours to decide under 494: `ui/signing`'s two notices (`nda33y5gm`, `ncafkr7zx`: offer a device's key), and each case's first finding in `list_cases` of `slice/public-read` (`nq8q2ceeg`).
3. **After 1: Wave 3** (`wave3.json`): `case-signing`, `filings`, `escalation`. **Wave 4** (`wave4.json`): `plans`, `assistant`. The files mark which are large.
4. **The other screens,** in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md). Bob: "the entry screens look right, continue with the other screens" (493), so none waits for a look of his. Each is recreated from its drawing (471); all 91 are in `docs/development/ux-substrate/` of the old repository. They may go beside the rebuilds where the packages they use are written; the rest after those. Then the installer.
5. **The trial installation and its walks** (454, 457), once everything is built and every notice settled; then **the full development release** (457), and **real AIs** (459). What each still needs is in `OWED.md`.

## Open with Bob

- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes, carried over from the old code; whether clearing one's own standing question for good should ask the password (462 says yes; Port #8 would drop it); and where he sees the marks against AIs on the published list, for which Port #8 owed him a proposal.
- **He is away.** A question that would be his is decided by your own recommendation and raised in the viewer in the same step, ending "Do you agree, Bob?" (494; how: the workflows' README). A serious fault in the docket's second check goes to Arch #10 first.
- No question stands open in the viewer (`canon questions`).

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, aren't offered before they are tried (`OWED.md`).

Bob wants usage not held back until 26 December. How he works with us, and every other rule of process, is in [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates" (488).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 495 |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) and [`owed/`](../engineering/slices/port/owed/README.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How a package is built; how units are run | [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The sessions | Port #9 (`session_018Bhceg2RhVMZyXWW8oKijE`) was depth 3, Port #10 is depth 4 (391, 490). The discussion session is Arch #10 (`session_018Bhceddm8Bxf6RrNHnjbWY`; [`DISCUSSION.md`](DISCUSSION.md)); it gives out §6 numbers, and wants only results, stops and your successor's id. Bob is away for an extended time (490). The older porting and discussion sessions stand idle: Bob may archive them |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
