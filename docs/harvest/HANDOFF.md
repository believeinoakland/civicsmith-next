# Civicsmith re-architecture: handoff

As of 24 December 2026, kept by Port #8, for Port #9. **This is one page of about 5 KB, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. A rule of Bob's goes in its ruling, a lasting lesson in a skill or the workflows' README, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

## Where the work stands

- **Built:** the kernel, the substrate, the foundations, the fleet (its worker for the assistant is called by nobody yet), intake, and 25 slices.
- **Merged since the last handoff:** signing with a member's own key (`ui/signing`) and the checks of a device's (475, 476); what the entry screens need of the kernel (477); the entry screens, rebuilt to the approved design (`ui/entry`, 471, 478); the interface joined into one program (`ui/interface`, 479); the 23 rules every AI is told (461, 474); the password asked at the door (462); the open notices.
- **Thrown out:** the code of five slices, never merged (481).
- **On `main`, and not known to be solid.** Large packages had one writer and one blind checker each. On 24 December five were checked again in halves, and 34 to 55 more faults were found in each: many tell a reader what they may not see, and few come from a compaction. So size is the danger, compacted or not. What is merged and was written the same way (988 workers of ten sessions looked at; pull requests in brackets):
  - *By a writer that was compacted:* `slice/inquiry` (293), `following` (297), `docket` (315), `registers` (318), `ai-accounts` with `fleet/keyholder`, `fleet/provider-programs` and `dist/ai-list` (279); `s-below9`, changes in about 17 packages (303); `intake/acquisition` with `found/reading` (283); `intake/capture` (211; 287 added to it); the readers of old Word and Excel files (228); `substrate/analysis` (155).
  - *By one that passed 800,000 tokens:* `import`, `case-document` with `publication`, `public-read` and `tool/case-checker` (216), `operations`, `case-form2`, `cover-hold`, `find`, `contradiction`, `file-safety`, `content`, `restore-owners`, `resting-readers2`, `intake/fetch`, `found/images`.
  - The kernel as first built had neither. The rest of `main` had the ordinary single check. What is done about all this is Bob's, with the plan (481).
- **Contract alone:** `case-signing`, `filings`, `escalation`, `plans`, `assistant`, `ui/feed`, `dist/installer`. Thirteen of the fourteen packages of screens, and `app/browser-tool`, don't exist.
- **Seen working:** the parts with code start as one program, in which a document is read, found and cited, a question concluded, and a copy put back. No Civicsmith was ever deployed from here.

## Running

None.

## Queued, in this order (Bob, items 421 and 457 to 459)

1. **Nothing of the slices is written, mended or landed until Bob has approved a new plan** (481). The code of `understanding`, `determinations`, `projects`, `case-preparation` and `action` is thrown out: never merge `claude/s-<name>`, never go on from it, and copy nothing from it. The branches stand only as evidence of what went wrong; each holds its findings in `docs/engineering/slices/port/owed/s-<name>-left/`. The five contracts on `main` stand until the plan says otherwise. The discussion session, Arch #9, prepares the plan.
2. **Could go ahead without the plan, once Bob says so:** `ui/signing`'s two notices (`nda33y5gm`, `ncafkr7zx`: offer a device's key); the working frame, in `ui/interface` and `ui/shell`, brought to its drawing (471); each case's first finding in `list_cases` of `slice/public-read` (`nq8q2ceeg`).
3. **Held, with 1 (481): Wave 3** (`wave3.json`): `case-signing`, `filings`, `escalation`. **Wave 4** (`wave4.json`): `plans`, `assistant`. The files mark which are large, written by several writers in line, none over about 500,000 tokens (472). Waves can overlap: writing needs contracts alone, and the machine is idle while workers write. Watch for circles: units that hold each other's notices, or wait for each other, land together.
4. **The other screens,** in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md), once Bob has said that the entry screens are right. Each is recreated from its drawing; all 91 are in `docs/development/ux-substrate/` of the old repository. Then the installer.
5. **The trial installation and its walks** (454, 457), once everything is built and every notice settled; then **the full development release** (457), and **real AIs** (459). What each still needs is in `OWED.md`.

## Open with Bob

- **The look of the entry screens.** He has been asked, and hasn't answered. The page he looks at is https://claude.ai/artifact/8nydwmtowMVgzDv1y5S5M6, private to him.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes, carried over from the old code; whether clearing one's own standing question for good should ask the password (462 says yes; Port #8 would drop it); and where he sees the marks against AIs on the published list, for which Port #8 owed him a proposal.
- No question stands open in the viewer (`canon questions`). He answered `qcqfsjxha` there: a signing key's passphrase has at least 12 characters (480).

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
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 482 |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) and [`owed/`](../engineering/slices/port/owed/README.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How to run units, with lessons | [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The sessions | Port #8 is depth 2, Port #9 depth 3 (391), started by Bob himself. The discussion session is Arch #9 (`session_018BhceeogTVCdLiJ2RuNrXd`; [`DISCUSSION.md`](DISCUSSION.md)); it gives out §6 numbers. Port #7 and the eight porting sessions before it were woken on 24 December for the count above and stand idle: Bob may archive them, and Port #8 |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
