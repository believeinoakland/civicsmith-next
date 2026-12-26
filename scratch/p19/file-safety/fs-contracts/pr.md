The contracts, on paper, of the three packages that `intake/file-safety` is divided into, as `docs/engineering/slices/splits/file-safety.md` draws the cut. Bob approved it on `qy191a3bt` (25 December 2026, 18:04 UTC, "As recommended.": option 1, three packages; item 762). Documents alone: nothing under `packages/` changes.

## What it does

| Paper, in `docs/engineering/slices/splits/contracts/` | Formatted, bytes | Bound (estimate) | What it is |
|---|---|---|---|
| `intake-file-safety.ts` | 84,287 | about 86,500 | whether a captured file may be used |
| `intake-safe-views.ts` | 22,330 | about 23,000 | the inert view in which a file is looked at |
| `intake-file-tools.ts` | 25,891 | about 26,500 | the outside security tools a team chooses |

`port/owed/fs-contracts.md` has every item that changed with its users, what each of the two jobs that build this moves, and the entries for the canon. The drawing, the README and `ORDER.md` of the splits have the new sizes and the order: `claude/fs-safe-views`, then `claude/fs-file-tools`.

## How it was checked

- By script against the contract on `main`: its 133 items each stand in one paper, 120 of them word for word; `TOOL_KEY` stands in two and `RegistrationRefused` in three, one for each start. 24 names are new.
- The papers were type-checked together, with the uses of `app/plane`, `edge/words`, `ui/intake` and `ui/settings` divided. After the mends of the blind check the papers alone were type-checked again, with a call of each kind through the slot; the wider check was not repeated.
- A blind check found nine things, all mended (0d497d2ee). Nobody checked the mends blind; they were read once more before this was opened.
- No test ran, since no code changed. `canon package-keys --check --since origin/main` is clean after the merge of `main`, and `canon merged --dry-run` says that the merge raises no contract notice.

## Contract changes

None on `main`, so nobody must act now. What changes when the two jobs land, for `app/plane`, `edge/words`, `ui/intake` and `ui/settings`, is on the unit's page; no test world has to change. Three comments of `intake/inbox` are owed the next time it is opened.

## The technical decisions, for harvest map §6 (the number is the discussion session's to give)

> **The contracts of `intake/file-safety`'s three pieces** (the session's, 25 December 2026, under 528 and 762). File safety keeps the verdict; `intake/safe-views` and `intake/file-tools` stand above it. (1) The request to a tool is a function file safety gives the door, and `resultOf` asks for what was sent already. *Tradeoff:* the opened keys pass through file safety's code for that one call. (2) `file-tools` fills the slot itself. (3) `isHeld` is given with each ask, since the record judges by the sight of the call. (4) `armFileSafety` is an item of its own, since `arm` weighs only the caller's own consumers. (5) `figuresOf` answers `null`, never zero, for an hour not over or no longer kept. (6) A view that met other bytes asks `judgeBytes`, and no longer withdraws the file itself (654). *Tradeoff:* a file over 8 MiB may stay in use up to a quarter of an hour longer, while its view says `file_altered`. (7) *Reading:* a figure counts each making of a view, a second one too, as today. *Tradeoff:* a view whose bytes went at the moment it was made again counts twice. (8) `SAFE_VIEWS_READINGS` and `FILE_TOOLS_READINGS` name no table. (9) *Reading:* "each whole hour" of figures holds for the two days they are kept. Sizes bound: 86, 23 and 26 KB. *Tradeoff:* file safety is about 3,500 bytes from being cut again.

## What is left open

- **The canon's entries are to be folded before `claude/fs-safe-views` lands:** two new packages, the body of `jz11mv` and the keys divided, by "For the canon" on the unit's page. `qy191a3bt` is marked applied with that.
- Between the two landings `intake/file-safety` is about 90,800 bytes bound, over 90,000, so nothing else goes into it until the second has landed.
- `n15ayfpy1` (`pv4be6`) and `nn2np0016` (`153d8a`), raised on `intake/file-safety` after the papers were written: the first job takes them, the first perhaps with a change of `releaseHold` and `takeBackRelease`.
- `n3dq9nmbv`, a flaw of the code on `main` that was met on the way: at the weekly scan a tool that can't be called is passed over without a note, and figures older than two days are never sent. The papers state the mend, and `claude/fs-file-tools` builds it and closes the notice.

Known faults of what this changes: none. Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
