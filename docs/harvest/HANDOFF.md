# Civicsmith re-architecture: handoff

As of 23 December 2026, kept by Port #7. **This is one page of about 5 KB, replaced whole each time.** Change what it says; never add a second "Now" section. Git keeps the older ones (`git log -p docs/harvest/HANDOFF.md`; the long one ended at commit `3b481b4d`). A rule of Bob's goes in its ruling, a lasting lesson in a skill, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md), not here.

## Where the work stands

The kernel, the substrate, the foundations and intake are built, but for `fleet/agent`. Of the slices, these are built: `basis`, `case-document`, `seal-format`, `publication`, `public-read`, `network`, `looks`, `bias`, `export`, `restore`, `guides`, `ai-accounts`, `web-search`, `content`, `find`, `inquiry`, `operations`, `standing`, `following`, `steps`, `contradiction`, `case-drafts`. The starter letters for Oakland are in, labeled until a lawyer has reviewed them (393), and so is what import, limiting, the assistant and a first signed case needed below them (408 to 414). `intake/capture` makes its own tables again once a copy is put back. The others have a merged contract and wait for their code. Between the packages a document is now read, found and cited; a deployed copy reads none until somebody builds what nobody holds yet ("Queued", 3). The order and levels are in [`SURVEY.md`](../engineering/slices/SURVEY.md).

**The porting session is Port #7,** started by Port #6 (`session_018BhcefzGxnQT6H7DJxSM4a`), which has finished all its work. Port #7 is depth 1; the porting session replaces itself at about half its context, up to depth 6 (item 391).

## Running

Side by side, a unit after "then" starting when the one before it has merged:

- `claude/s-place-data`: Oakland's neighborhoods and council districts, before the code of registers (400). Arguments: `before-case-places.json`.
- `claude/s-import`: taking in other teams' cases.
- `claude/s-docket`, then `claude/s-resting-readers2`: a case after it is published; then what rests on a document in the rest of the substrate.
- After both lines above, `claude/s-understanding`, then `claude/s-projects`.

- `claude/s-registers`; `claude/s-agent` (`fleet/agent`, and what tests AIs by it); `claude/s-browser-tool` (`tool/browser-capture`). Arguments: `registers-agent-browser.json`, on `claude/s-registers` until it merges.
- `claude/e-plane` (`app/plane`, `e2e/journeys`), then `claude/e-dist` (`dist/bundler`, `dist/installer`); `claude/e-words` (`edge/words`), then `claude/e-ui` (`ui/*`), moved up by Bob (415). Arguments: `edges.json`.

The arguments of `s-import`, `s-docket` and what follows them are in `import-docket-projects.json`; all these files are in `../engineering/slices/workflows/`.

## Queued, in this order (Bob may change it)

1. After `projects`: the code of `case-preparation`, `case-signing`, `determinations`, `action`, `filings`, `escalation`, `plans` and `assistant`. Each one's notes in `contracts/`, and [`OWED.md`](../engineering/slices/port/OWED.md), say what comes first.
2. The code of the screens, by the order `e-ui` gives, and of the installer. A trial installation needs Bob's word first.

## Blocked or held

- **For Bob, in the viewer,** four on 23 December, none holding up a unit: `qnjk2s07v`, whether a home address printed in a published document is covered (before a first case is published); `qg9zc2c9d`, whether an event at somebody's home keeps the street (the code keeps it, as recommended); `qvjzfs29a`, whether the team sees who has said that they know a source (the code doesn't show it, as recommended); and `q5epdvcbv`, when a starter letter's label comes off, and whether a team's copy keeps it (before the code of `filings`). Read `canon questions` for the current list. A question holds up only what depends on it.
- **Before StepFun's, Xiaomi's and Warp's programs, or a key for Cursor, are offered:** they are run against the stand-in. The first three's download hosts are blocked in our environment (`OWED.md`).
- **Fetch no search engine's results page** (382).
- **Publishing at a set time** stays in signing's contract; its code waits until after the beta (82).
- **The browser tool** goes to no browser's store until Bob confirms it (377).

## How Bob works with us

- He is reachable: he wrote on 23 December.
- He is an experienced architect. Be direct, give a view, push back; plain words, never a list of keys or a raw change. He edits no file and types no command: give exact clicks.
- Only what he typed is his. Look at the canon, his rulings and the old rulings log before asking him (208, 243). Whoever finds a question that is his raises it in the viewer (379).
- He decides what is built, and when (313). Put nothing off.
- **Run no test unnecessarily, ever.** Say so to every worker.
- Workers do the reading, building and merging, on Opus at medium effort; send them paths. The porting session never compacts, and only one works at a time (391). Don't hold work back to save usage: "Don't worry about exceeding the usage limit. I have 2 other Ultra accounts that I can use" (23 December). Switching accounts is his to do. What limits the work is what depends on what, and the machine: about eight workers at once.
- Say what was checked and what was only produced. Before saying that something is complete, check it against the canon's list.

## Where things are

| What | Where |
|---|---|
| Decisions, one file each | [`rulings/`](rulings/), with their index in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6 |
| What packages owe each other, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md) |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How to run units, with lessons | [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The old repository | the porting skill |
| The discussion session's brief | [`DISCUSSION.md`](DISCUSSION.md). It is Arch #8 (`session_018Bhcedg8znZ2oG2B8DqMxN`), after Arch #7 (`session_018BhcedRPjCEk2cRNvpdqdT`); it gives out §6 numbers (next free: 416) |
| The prompt for your successor | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
