# Civicsmith re-architecture: handoff

As of 24 December 2026, kept by Port #8, for Port #9. **This is one page of about 5 KB, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. A rule of Bob's goes in its ruling, a lasting lesson in a skill or the workflows' README, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

## Where the work stands

- **Built:** the kernel, the substrate, the foundations, the fleet (its worker for the assistant is called by nobody yet), intake, and 25 slices.
- **Merged since the last handoff:** signing with a member's own key (`ui/signing`) and the checks of a device's (475, 476); what the entry screens need of the kernel (477); the entry screens, rebuilt to the approved design (`ui/entry`, 471, 478); the interface joined into one program (`ui/interface`, 479); the 23 rules every AI is told (461, 474); the password asked at the door (462); the open notices.
- **Written, not merged:** five slices, first in the queue below.
- **Contract alone:** `case-signing`, `filings`, `escalation`, `plans`, `assistant`, `ui/feed`, `dist/installer`. Thirteen of the fourteen packages of screens, and `app/browser-tool`, don't exist.
- **Seen working:** the parts with code start as one program, in which a document is read, found and cited, a question concluded, and a copy put back. No Civicsmith was ever deployed from here.

## Running

None.

## Queued, in this order (Bob, items 421 and 457 to 459)

1. **Five slices, to be mended and landed in this order:** `understanding`, `determinations`, `projects`, `case-preparation`, `action`, each on `claude/s-<name>`. The writers of the last three were compacted (472).
   - Each was checked in halves (472, 473). On each branch `docs/engineering/slices/port/owed/s-<name>-left/` holds the findings, two JSON files, and `left.md`: read that first, and take the folder out before the branch lands. A finding is checked against its source before it is mended; none was reproduced by running code.
   - Mending goes by halves: two fresh workers in line on one branch. Different slices can go side by side. The last three can't run all their tests before the slices below them have merged.
   - How: [`workflows/README.md`](../engineering/substrate/workflows/README.md), "A large package" and "Waiting". `units.js` has no step that starts from findings already made, and `from: 'check'` would check again. What fits is `from: 'build'` with `check: 'none'`, run twice: copy the branch's `left.md` and findings to `<scratch>/s-<name>/`, and let `task` name the half. The first worker mends its half and ends with "WAITS"; the second mends the other and lands.
   - The notices `n11w73vxx` (understanding) and `nmy3fmpgq` (projects) are theirs.
2. **Then, or beside it where nothing is shared:** `ui/signing`'s two notices (`nda33y5gm`, `ncafkr7zx`: offer a device's key); the working frame, in `ui/interface` and `ui/shell`, brought to its drawing (471); each case's first finding in `list_cases` of `slice/public-read` (`nq8q2ceeg`).
3. **Wave 3** (`wave3.json`): `case-signing`, `filings`, `escalation`. **Wave 4** (`wave4.json`): `plans`, `assistant`. The files mark which are large, written by several writers in line, none over about 500,000 tokens (472). Waves can overlap: writing needs contracts alone, and the machine is idle while workers write. Watch for circles: units that hold each other's notices, or wait for each other, land together.
4. **The other screens,** in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md), once Bob has said that the entry screens are right. Each is recreated from its drawing; all 91 are in `docs/development/ux-substrate/` of the old repository. Then the installer.
5. **The trial installation and its walks** (454, 457), once everything is built and every notice settled; then **the full development release** (457), and **real AIs** (459). What each still needs is in `OWED.md`.

## Open with Bob

- **The look of the entry screens.** He has been asked, and hasn't answered. The page he looks at is https://claude.ai/artifact/8nydwmtowMVgzDv1y5S5M6, private to him.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes, carried over from the old code; whether clearing one's own standing question for good should ask the password (462 says yes; Port #8 would drop it); and where he sees the marks against AIs on the published list, for which Port #8 owed him a proposal.
- No question stands open in the viewer (`canon questions`). He answered `qcqfsjxha` there: a signing key's passphrase has at least 12 characters (480). It is still to be folded (`OWED.md`, "The canon").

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
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 481 |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) and [`owed/`](../engineering/slices/port/owed/README.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How to run units, with lessons | [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The sessions | Port #8 is depth 2, Port #9 depth 3 (391), started by Bob himself. The discussion session is Arch #9 (`session_018BhceeogTVCdLiJ2RuNrXd`; [`DISCUSSION.md`](DISCUSSION.md)); it gives out §6 numbers |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
