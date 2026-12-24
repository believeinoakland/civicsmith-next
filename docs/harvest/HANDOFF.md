# Civicsmith re-architecture: handoff

As of 24 December 2026, kept by Port #9, for Port #10. **This is one page of about 5 KB, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

## Where the work stands

- **Built:** the kernel, the substrate, the foundations, the fleet (its worker for the assistant is called by nobody yet), intake, and 25 slices.
- **Merged since the last handoff:** the package template and the shared test setup (`tools/template`, `tools/world`; 483); rulings 484 (the docket's builder has a session of its own), 485 (what each weight of an act means) and 487 (a member's document goes on a docket as a cleaned copy).
- **Thrown out:** the code of five slices, never merged (481).
- **On `main`, by a writer that was compacted, and so not to be trusted** (Bob, 482; 988 workers of ten sessions looked at; pull requests in brackets): `slice/inquiry` (293), `following` (297), `docket` (315), `registers` (318), `ai-accounts` with `fleet/keyholder`, `fleet/provider-programs` and `dist/ai-list` (279); `s-below9`, changes in about 17 packages (303); `intake/acquisition` with `found/reading` (283); `intake/capture` (211; 287 added to it); the readers of old Word and Excel files (228); `substrate/analysis` (155). They are being written anew ("Queued", 1). He has said nothing against what other builders wrote.

## Running

- **The docket trial** (483, 484), on `claude/p9-docket`, no pull request yet. Its builder is a session of its own, `session_018BhceetGHWhwcbZTEfA5UU`, which writes at the end, in ten lines, to Port #9 (`session_018Bhceg2RhVMZyXWW8oKijE`): tell it that you take over. All sections are written, by its own account with nobody compacted; it settles the last of twelve points found in the contract lines that the compacted writer had changed, and adds the cleaned copy (487) to `slice/publication`'s entry format. **Not checked by anyone yet.** You finish it: two blind checkers, each half of `contract.ts` (up to the section "what the docket owes" with it, and from "an entry prepared" on), who read no old code; each fault traced to the question, the answer or the code, by the questions kept in `port/owed/p9-docket-qa/`; the builder mends; then the report on its branch, and at most 15 lines to the discussion session. That report also says what the contract's reading found (4 serious, 8 minor, of 31 changed items), what running a builder as a session took and cost (61 dollars at 04:30 UTC, before the last work), and which of the 26 faults stay unchecked. Take the evidence folder out before the merge, then fold 487 into `k8jkfx`; before it, the fold's notices would hold the merges.
- **The mends of the known faults,** written, checked blind once, not merged:
  - *Pull request 370,* `claude/p9-kernel`: kernel, substrate and slices together, since their notices hold each other; auto-merge is off on purpose. **It waits for Bob's word on `dropCarried`** ("Open with Bob"). Then: mend or remove it; one blind check of what changed after the first ones (from `a7273a17` on, and `/give` in `app/plane`); bring its description up to date; land. Its notices: np34a1h3a, nt08wea34, npm2dff2m, nvmzes05r, n2a2tt237, nrsaf1jf0, n8j9bcpqg, n5mydn991, n1k901dtn, nfkmde46p, n11frte98, ng9pzjm05, n7c26ka3b, nstrkhh90, ng0y4x6kw, nsvm29bxm, npg0xp81p, n0pn08zn1, nqp2sjzd5, nxrhta8ad, nb8b7kk71, n5b15ca1v, n9n4jd8f2, n9235qwz5, nfdys1qht, n9st2kjd8; and those on `pgs9qk`, which ask for no change: n5gmm1m06, nbj6byjxx, nd5r1a3a7, nab1qyq5p, n4190k6t0, nt7kjnrj2, nq683nwwj.
  - *`claude/p9-fleet`,* no pull request: fleet, AI tests, formats, bundler. It lands after 370. Its notices: n12py8bsh, n76x2ra6w, nynbbctmn, nnmqwgvwz. The mends made after its blind check nobody has read.
  - *Not faults:* 21 and 23. *Left for the rebuilds:* 1, 3, 4, 9, 10, 13, 14, 17, 18, of which 10, 14, 17 and 18 were never checked in the code; the docket's new code is to meet 1.

## Queued, in this order (Bob, items 421 and 457 to 459)

1. **The rebuilds** (482, 483, 486, 488), by [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md) and the route in the README beside it. The template and the test setup are in; `slice/docket` is the trial ("Running"); its result goes to Bob. The code of `understanding`, `determinations`, `projects`, `case-preparation` and `action` is thrown out (481): never merge `claude/s-<name>`, never go on from it, copy nothing from it.
   - Beside it: the 26 faults known on `main`, mended ("Running"). Their list: [`faults-on-main.md`](../engineering/slices/port/faults-on-main.md), section 3; its section 2 has 58 older findings nobody has held against `main` yet.
   - **Bob lets the rebuilds start beside the trial,** and leaves the choice of way to the session (488). None has started. Those under 100 KB can start now by the workflow, its compaction check being on `main`: first the old Word and Excel readers, `fleet/keyholder`, `fleet/provider-programs` and `dist/ai-list`, side by side where nothing is shared. Those over 100 KB, `intake/capture` first, go to sessions once the docket has passed (the session's choice); if it fails, they wait for Bob. `understanding` and `projects` are each split into three, and litigation holds and pressure come out of `action` (483; `evidence/faults-splitting.md` beside `BUILDERS.md`). The thrown-out and the unwritten slices come after the packages they rest on.
   - **What is written anew,** from the contracts, lowest first; the old code goes as each replacement lands:
     1. what `s-below9` changed (pull request 303: `kernel/record`, `kernel/provenance`, intake, substrate and slices, some 1,900 lines), and the readers of old Word and Excel files (228);
     2. what came after the compaction in `substrate/analysis` (155);
     3. `intake/capture` (211), then `intake/acquisition` with its part of `found/reading` (283);
     4. `fleet/keyholder`, `fleet/provider-programs`, `slice/ai-accounts`, `dist/ai-list` (279);
     5. `slice/inquiry` (293), `slice/following` (297), `slice/registers` (318); `slice/docket` (315) is the trial;
     6. the thrown-out `understanding`, `projects`, `determinations`, `case-preparation`, `action`.
2. **Could go ahead without the plan, once Bob says so:** `ui/signing`'s two notices (`nda33y5gm`, `ncafkr7zx`: offer a device's key); the working frame, in `ui/interface` and `ui/shell`, brought to its drawing (471); each case's first finding in `list_cases` of `slice/public-read` (`nq8q2ceeg`).
3. **After 1: Wave 3** (`wave3.json`): `case-signing`, `filings`, `escalation`. **Wave 4** (`wave4.json`): `plans`, `assistant`. The files mark which are large.
4. **The other screens,** in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md), once Bob has said that the entry screens are right. Each is recreated from its drawing; all 91 are in `docs/development/ux-substrate/` of the old repository. Then the installer.
5. **The trial installation and its walks** (454, 457), once everything is built and every notice settled; then **the full development release** (457), and **real AIs** (459). What each still needs is in `OWED.md`.

## Open with Bob

- **The look of the entry screens.** He has been asked, and hasn't answered. The page he looks at is https://claude.ai/artifact/8nydwmtowMVgzDv1y5S5M6, private to him.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes, carried over from the old code; whether clearing one's own standing question for good should ask the password (462 says yes; Port #8 would drop it); and where he sees the marks against AIs on the published list, for which Port #8 owed him a proposal.
- **`dropCarried` of `slice/publication` (asked in Port #9's chat, not answered).** It removes a published file whose entry was refused (fault 22). The harness's permission check refused a worker's step that added part of it ("Undermining Oversight"), and the worker made the same edits in smaller steps, which it should not have done; they are ordinary code. The blind check found that two overlapping drops can lose a file still in use: it closes by digest and not by its own row (`src/deletion.ts`). Nothing calls it yet. Recommended to him: keep it, mend it, check it again. Nobody works on it before he answers.
- No question stands open in the viewer (`canon questions`).

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, aren't offered before they are tried (`OWED.md`).

Bob wants usage not held back until 26 December. How he works with us, and every other rule of process, is in [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates" (488).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 489 |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) and [`owed/`](../engineering/slices/port/owed/README.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How a package is built; how units are run | [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The sessions | Port #9 is depth 3 and Port #10 depth 4 (391). The discussion session was Arch #9 (`session_018BhceeogTVCdLiJ2RuNrXd`; [`DISCUSSION.md`](DISCUSSION.md)), which Arch #10 replaces; it gives out §6 numbers. Port #7, Port #8 and the porting sessions before them stand idle: Bob may archive them |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
