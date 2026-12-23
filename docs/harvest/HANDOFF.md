# Civicsmith re-architecture: handoff

As of 23 December 2026, 02:00 UTC, written by Port #6 as it finished. **This is one page of about 5 KB, replaced whole each time.** Change what it says; never add a second "Now" section. Git keeps the older ones (`git log -p docs/harvest/HANDOFF.md`; the long one ended at commit `3b481b4d`). A rule of Bob's goes in its ruling, a lasting lesson in a skill, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md), not here.

## Where the work stands

The kernel, the substrate, the foundations and intake are built, but for `fleet/agent`. Of the slices, these are built: `basis`, `case-document`, `seal-format`, `publication`, `public-read`, `network`, `looks`, `bias`, `export`, `restore`, `guides`, `ai-accounts`, `web-search`. The others have a merged contract and wait for their code. The order and levels are in [`SURVEY.md`](../engineering/slices/SURVEY.md).

**The porting session is Port #7,** started by Port #6 (`session_018BhcefzGxnQT6H7DJxSM4a`), which has finished all its work. Port #7 is depth 1; the porting session replaces itself at about half its context, up to depth 6 (item 391).

## Running

None.

## Queued, in this order (Bob may change it)

At the start, one small thing: the §6 text of `intake/acquisition`, at the end of [`acquisition-port.md`](../engineering/slices/port/acquisition-port.md). Send its path to the discussion session, then record it with the number it gives (next free: 392).

1. The code of `slice/content`: `acquisition-content.json` in `../engineering/slices/workflows/`, its **second unit alone** (the first has merged). The branch `claude/s-content` was never pushed. The package has 15 open notices. A team reads no document until both content and `slice/find` register with acquisition.
2. `s-looks-search`: `slice/looks` takes a run's look at the open web with no words (383). Every search of the assistant waits for it.
3. `s-capture-rebuild`: `intake/capture` makes its own tables again. No team's copy can be put back before.
4. The code of `slice/inquiry`, `operations` and `find`, then `following` and `standing`.
5. Before the code of filings and action: the starter templates in `found/jurisdictions`. Before the assistant's: `s-ai-accounts4`. Before the first case is signed: `s-sources2` and `s-before-first-case`. [`OWED.md`](../engineering/slices/port/OWED.md) says what each is, and what is still to decide or assign.
6. Then `steps`, `contradiction`, `case-drafts`, `import`, `docket`, `understanding`, `registers`, `projects`, `case-preparation`, `case-signing`, `determinations`, `action`, `filings`, `escalation`, `plans`, and `assistant` with `fleet/agent`. Each one's notes in `contracts/` say what comes first.
7. What nobody holds: the composition root, `edge`, the screens, the installer.

## Blocked or held

- **For Bob, in the viewer:** `qqfsqahk1` (who writes and reviews the starter letters), `qbw1qkf89` (offering "if this finding holds") and `q7sc8b04e` (web searches with words from confidential material). The porting session raised them, so it records the answers. Read `canon questions` for the current list. He is away for an extended time: a question holds up only what depends on it.
- **Before StepFun's, Xiaomi's and Warp's programs, or a key for Cursor, are offered:** they are run against the stand-in. The first three's download hosts are blocked in our environment (`OWED.md`).
- **Fetch no search engine's results page** (382).
- **Publishing at a set time** stays in signing's contract; its code waits until after the beta (82).
- **The browser tool** goes to no browser's store until Bob confirms it (377).

## How Bob works with us

- He is an experienced architect. Be direct, give a view, push back; plain words, never a list of keys or a raw change. He edits no file and types no command: give exact clicks.
- Only what he typed is his. Look at the canon, his rulings and the old rulings log before asking him (208, 243). Whoever finds a question that is his raises it in the viewer (379).
- He decides what is built, and when (313). Put nothing off.
- **Run no test unnecessarily, ever.** Say so to every worker.
- Workers do the reading, building and merging, on Opus at medium effort; send them paths. The porting session never compacts, and only one works at a time (391). Until 26 December, 11:00 UTC, usage is limited: few, well-chosen workers.
- Say what was checked and what was only produced. Before saying that something is complete, check it against the canon's list.

## Where things are

| What | Where |
|---|---|
| Decisions, one file each | [`rulings/`](rulings/), with their index in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6 |
| What packages owe each other, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How to run units, with lessons | [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The old repository | the porting skill |
| The discussion session's brief | [`DISCUSSION.md`](DISCUSSION.md). It is Arch #8 (`session_018Bhcedg8znZ2oG2B8DqMxN`), after Arch #7 (`session_018BhcedRPjCEk2cRNvpdqdT`); it gives out §6 numbers (next free: 392) |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
