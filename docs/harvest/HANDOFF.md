# Civicsmith re-architecture: handoff

As of 23 December 2026, 01:00 UTC, kept by Port #6. **This is one page of about 5 KB, replaced whole each time.** Change what it says; never add a second "Now" section. Git keeps the older ones (`git log -p docs/harvest/HANDOFF.md`; the long one ended at commit `3b481b4d`). A rule of Bob's goes in its ruling, a lasting lesson in a skill, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md), not here.

## Where the work stands

The kernel, the substrate and the foundations are built, but for `fleet/agent`. Intake is built but for `intake/acquisition`, whose code is under way. Of the slices, these are built: `basis`, `case-document`, `seal-format`, `publication`, `public-read`, `network`, `looks`, `bias`, `export`, `restore`, `guides`, `ai-accounts`. The others have a merged contract and wait for their code. The order and levels are in [`SURVEY.md`](../engineering/slices/SURVEY.md).

## Running (all started by Port #6; each unit merges itself)

Arguments are in `../engineering/slices/workflows/`.

| Unit | Branch | Arguments |
|---|---|---|
| Putting a copy back whole; landing, pull request 269 | `claude/s-restore-owners` | `signing-leaks-restore.json` |
| Whether each plan allows unattended work (376, 378); keys given to providers' programs; the missing programs | `claude/s-ai-accounts3` | `ai-accounts3.json` |
| The code of `intake/acquisition`, then of `slice/content` | `claude/s-acquisition`, then `s-content` | `acquisition-content.json` |
| File safety by the low-risk rule; the structure of RTF and mail | `claude/s-file-safety2` | `plans-safety.json` |
| Web search: Exa by default (382); then another administrator let in first (381), which needs 269 merged | `claude/s-search`, then `s-first-in` | `search-first-in.json` |

**Check as they land:** `s-ai-accounts3` loads "ruled out" for no plan (378); `s-restore-owners` covers `intake/capture`'s four derived tables and publication's `removed_under_hold`; `s-search` leaves the words of a search out of the log (383), `slice/looks` included; a branch whose tests register the edge kind `cites` drops that when it merges main.

## Queued, in this order (Bob may change it)

1. Once 269 has merged: record, in the new form (item 384), the texts of the assistant, its runs, `s-ai-accounts2`, `s-leaks2`, plans, file safety and `s-small-fixes`, which were meant for items 372 and 375. The discussion session's readings are in `rulings-read/` beside the arguments.
2. After `s-content`: the code of `slice/inquiry`, `operations` and `find`, then `following` and `standing`.
3. Before the code of filings and action: the starter templates in `found/jurisdictions`. Before the first case is signed: `intake/sources` keeps which member knows a source and what shows a document genuine.
4. Then `steps`, `contradiction`, `case-drafts`, `import`, `docket`, `understanding`, `registers`, `projects`, `case-preparation`, `case-signing`, `determinations`, `action`, `filings`, `escalation`, `plans`, and `assistant` with `fleet/agent`. Each one's notes in `contracts/` say what comes first.
5. What nobody holds: the composition root, `edge`, the screens, the installer.

## Blocked or held

- **For Bob, in the viewer:** `qqfsqahk1` (who writes and reviews the starter letters) and `qbw1qkf89` (offering "if this finding holds"). The porting session raised them, so it records the answers. Read `canon questions` for the current list.
- **For Bob, on GitHub:** pull request 270 puts "Questions for Bob" into `CLAUDE.md`; only he merges it.
- **Fetch no search engine's results page** (382).
- **Publishing at a set time** stays in signing's contract; its code waits until after the beta (82).
- **The browser tool** goes to no browser's store until Bob confirms it (377).

## How Bob works with us

- He is an experienced architect. Be direct, give a view, push back; plain words, never a list of keys or a raw change. He edits no file and types no command: give exact clicks.
- Only what he typed is his. Look at the canon, his rulings and the old rulings log before asking him (208, 243). Whoever finds a question that is his raises it in the viewer (379).
- He decides what is built, and when (313). Put nothing off.
- **Run no test unnecessarily, ever.** Say so to every worker.
- Workers do the reading, building and merging, on Opus at medium effort; send them paths. This session never compacts. Until 26 December, 11:00 UTC, usage is limited: few, well-chosen workers.
- Say what was checked and what was only produced. Before saying that something is complete, check it against the canon's list.

## Where things are

| What | Where |
|---|---|
| Decisions, one file each | [`rulings/`](rulings/), with their index in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6 |
| What packages owe each other, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How to run units, with lessons | [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The old repository | the porting skill |
| The discussion session's brief | [`DISCUSSION.md`](DISCUSSION.md). It is Arch #8 (`session_018Bhcedg8znZ2oG2B8DqMxN`), after Arch #7 (`session_018BhcedRPjCEk2cRNvpdqdT`); it gives out §6 numbers (next free: 385) |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
