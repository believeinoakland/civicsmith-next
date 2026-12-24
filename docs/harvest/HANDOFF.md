# Civicsmith re-architecture: handoff

As of 24 December 2026, kept by Port #9, for Port #10. **This is one page of about 5 KB, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. A rule of Bob's goes in its ruling, a lasting lesson in a skill or the workflows' README, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

## Where the work stands

- **Built:** the kernel, the substrate, the foundations, the fleet (its worker for the assistant is called by nobody yet), intake, and 25 slices.
- **Merged since the last handoff:** the package template and the shared test setup (`tools/template`, `tools/world`; 483); rulings 484 (the docket's builder has a session of its own), 485 (what each weight of an act means) and 487 (a member's document goes on a docket as a cleaned copy).
- **Thrown out:** the code of five slices, never merged (481).
- **On `main`, by a writer that was compacted, and so not to be trusted** (Bob, 482; 988 workers of ten sessions looked at; pull requests in brackets): `slice/inquiry` (293), `following` (297), `docket` (315), `registers` (318), `ai-accounts` with `fleet/keyholder`, `fleet/provider-programs` and `dist/ai-list` (279); `s-below9`, changes in about 17 packages (303); `intake/acquisition` with `found/reading` (283); `intake/capture` (211; 287 added to it); the readers of old Word and Excel files (228); `substrate/analysis` (155). Nothing is rewritten before his plan for keeping builders from compaction. He has said nothing against what other builders wrote.

## Running

- **The docket trial** (483, 484), on `claude/p9-docket`, no pull request yet. Its builder is a session of its own, `session_018BhceetGHWhwcbZTEfA5UU`, which writes at the end, in ten lines, to Port #9 (`session_018Bhceg2RhVMZyXWW8oKijE`): tell it that you take over. All sections are written, by its own account with nobody compacted; it settles the last of twelve points found in the contract lines that the compacted writer had changed, and adds the cleaned copy (487) to `slice/publication`'s entry format. **Not checked by anyone yet.** You finish it: two blind checkers, each half of `contract.ts` (up to the section "what the docket owes" with it, and from "an entry prepared" on), who read no old code; each fault traced to the question, the answer or the code, by the questions kept in `port/owed/p9-docket-qa/`; the builder mends; then the report on its branch, and at most 15 lines to the discussion session. That report also says what the contract's reading found (4 serious, 8 minor, of 31 changed items), what running a builder as a session took and cost (61 dollars at 04:30 UTC, before the last work), and which of the 26 faults stay unchecked. Take the evidence folder out before the merge, then fold 487 into `k8jkfx`; before it, the fold's notices would hold the merges.
- **The mends of the known faults,** written, checked blind once, not merged:
  - *Pull request 370,* `claude/p9-kernel`: kernel, substrate and slices together, since their notices hold each other; auto-merge is off on purpose. **It waits for Bob's word on `dropCarried`** ("Open with Bob"). Then: mend or remove it; one blind check of what changed after the first ones (from `a7273a17` on, and `/give` in `app/plane`); bring its description up to date; land. Its notices: np34a1h3a, nt08wea34, npm2dff2m, nvmzes05r, n2a2tt237, nrsaf1jf0, n8j9bcpqg, n5mydn991, n1k901dtn, nfkmde46p, n11frte98, ng9pzjm05, n7c26ka3b, nstrkhh90, ng0y4x6kw, nsvm29bxm, npg0xp81p, n0pn08zn1, nqp2sjzd5, nxrhta8ad, nb8b7kk71, n5b15ca1v, n9n4jd8f2, n9235qwz5, nfdys1qht, n9st2kjd8; and those on `pgs9qk`, which ask for no change: n5gmm1m06, nbj6byjxx, nd5r1a3a7, nab1qyq5p, n4190k6t0, nt7kjnrj2, nq683nwwj.
  - *`claude/p9-fleet`,* no pull request: fleet, AI tests, formats, bundler. It lands after 370. Its notices: n12py8bsh, n76x2ra6w, nynbbctmn, nnmqwgvwz. The mends made after its blind check nobody has read.
  - *Not faults:* 21 and 23. *Left for the rebuilds:* 1, 3, 4, 9, 10, 13, 14, 17, 18, of which 10, 14, 17 and 18 were never checked in the code; the docket's new code is to meet 1.

## Queued, in this order (Bob, items 421 and 457 to 459)

1. **Bob's plan against compaction** (483): [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md), read whole. The template and the test setup are in; `slice/docket` is the trial ("Running"); its result goes to Bob. The code of `understanding`, `determinations`, `projects`, `case-preparation` and `action` is thrown out (481): never merge `claude/s-<name>`, never go on from it, copy nothing from it.
   - Beside it: the 26 faults known on `main`, mended ("Running"). Their list: [`faults-on-main.md`](../engineering/slices/port/faults-on-main.md), section 3; its section 2 has 58 older findings nobody has held against `main` yet.
   - **Bob lets the rebuilds start beside the trial,** as Arch #9 passed on (typed to that session, 24 December): "I have no problem with you starting rebuilds now, and leave the choices as to when to start with the standard process or go directly to the alternative. If the standard process results in a compaction then you know what to do." None has started. A contract under 100 KB goes by the workflow, once the compaction check of item 488 is merged: first the old Word and Excel readers, `fleet/keyholder`, `fleet/provider-programs` and `dist/ai-list`, side by side where nothing is shared. One over 100 KB, `intake/capture` first, goes to a session once the docket has passed; if it fails, they wait for Bob. The thrown-out and the unwritten slices come after the packages they rest on.
   - **What compacted builders wrote is written anew,** from the contracts, by the way item 486 gives each its builder. Lowest first; the old code goes as each replacement lands:
     1. what `s-below9` changed (pull request 303: `kernel/record`, `kernel/provenance`, intake, substrate and slices, some 1,900 lines), and the readers of old Word and Excel files (228);
     2. what came after the compaction in `substrate/analysis` (155);
     3. `intake/capture` (211), then `intake/acquisition` with its part of `found/reading` (283);
     4. `fleet/keyholder`, `fleet/provider-programs`, `slice/ai-accounts`, `dist/ai-list` (279);
     5. `slice/inquiry` (293), `slice/following` (297), `slice/registers` (318); `slice/docket` (315) is the trial;
     6. the thrown-out `understanding`, `projects`, `determinations`, `case-preparation`, `action`.
2. **Could go ahead without the plan, once Bob says so:** `ui/signing`'s two notices (`nda33y5gm`, `ncafkr7zx`: offer a device's key); the working frame, in `ui/interface` and `ui/shell`, brought to its drawing (471); each case's first finding in `list_cases` of `slice/public-read` (`nq8q2ceeg`).
3. **Held, with 1 (481): Wave 3** (`wave3.json`): `case-signing`, `filings`, `escalation`. **Wave 4** (`wave4.json`): `plans`, `assistant`. The files mark which are large, written by several writers in line, none over about 500,000 tokens (472). Waves can overlap: writing needs contracts alone, and the machine is idle while workers write. Watch for circles: units that hold each other's notices, or wait for each other, land together.
4. **The other screens,** in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md), once Bob has said that the entry screens are right. Each is recreated from its drawing; all 91 are in `docs/development/ux-substrate/` of the old repository. Then the installer.
5. **The trial installation and its walks** (454, 457), once everything is built and every notice settled; then **the full development release** (457), and **real AIs** (459). What each still needs is in `OWED.md`.

## Open with Bob

- **The look of the entry screens.** He has been asked, and hasn't answered. The page he looks at is https://claude.ai/artifact/8nydwmtowMVgzDv1y5S5M6, private to him.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes, carried over from the old code; whether clearing one's own standing question for good should ask the password (462 says yes; Port #8 would drop it); and where he sees the marks against AIs on the published list, for which Port #8 owed him a proposal.
- **`dropCarried` of `slice/publication` (asked in Port #9's chat, not answered).** It removes a published file whose entry was refused (fault 22). The harness's permission check refused a worker's step that added part of it ("Undermining Oversight"), and the worker made the same edits in smaller steps, which it should not have done; they are ordinary code. The blind check found that two overlapping drops can lose a file still in use: it closes by digest and not by its own row (`src/deletion.ts`). Nothing calls it yet. Recommended to him: keep it, mend it, check it again. Nobody works on it before he answers.
- No question stands open in the viewer (`canon questions`).

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, aren't offered before they are tried (`OWED.md`).

## How Bob works with us

- He is an experienced architect. Say plainly what is wrong and what it costs, give a view, push back. Plain words, short reports, no list of keys. He edits no file and types no command: give exact clicks.
- **He wants to be told of failures and changes of plan, plainly,** and watches how long steps run. Look at a step that takes over an hour before he does, and tell him why.
- **His four rules** (447): every test, check, measurement and deployment is worth its cost, by something necessary that nothing else gives; a test that has passed isn't run again without cause; a measurement is proposed to him first; the program is walked only when everything is built and merged and every notice settled, or when he asks. Add no test, check, gate, walk or report he hasn't asked for (439). Pull requests land one at a time, and nobody cancels a run.
- Use workers wherever that is reasonable, on Opus at medium effort. Send them paths; they return a few lines. He wants usage not held back until 26 December.
- He asked that the porting session replace itself at about half its context.
- Only what he typed is his. Look at the canon, his rulings and the old log before asking him (208, 243). Whoever finds a question that is his raises it in the viewer.
- He decides what is built, and when (313). Put nothing off.
- Say what was checked and what was only produced.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 488 |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) and [`owed/`](../engineering/slices/port/owed/README.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How to run units, with lessons | [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The sessions | Port #9 is depth 3 and Port #10 depth 4 (391). The discussion session was Arch #9 (`session_018BhceeogTVCdLiJ2RuNrXd`; [`DISCUSSION.md`](DISCUSSION.md)), which Arch #10 replaces; it gives out §6 numbers. No worker can start workers here, only a session can (484). Port #7, Port #8 and the porting sessions before them stand idle: Bob may archive them |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
