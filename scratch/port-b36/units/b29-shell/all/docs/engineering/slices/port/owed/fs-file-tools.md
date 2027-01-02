# `fs-file-tools`: `intake/file-tools` has its code, and `intake/file-safety` keeps no tool

The second of the two jobs of [`fs-contracts.md`](fs-contracts.md), on the drawing [`file-safety.md`](../../splits/file-safety.md) (`qy191a3bt`, item 762), which is now built whole. The contract of `intake/file-safety` has 86,792 bytes and that of `intake/file-tools` 26,753. Both papers have left `splits/contracts/`.

## Met

- `intake/file-safety` and `intake/file-tools`, `claude/fs-file-tools` of `fs-contracts.md`: every point of it, but for those below.
- `intake/file-safety`, what `fs-safe-views.md` owes: `n3dq9nmbv`, both points. A weekly scan of a file, or of its safe copy, notes it as not scanned by a tool that can't be called for now; and an hour's figures are tried for two days, as the contract now says.
- `intake/file-safety`, "Nothing more goes into it until `claude/fs-file-tools` has landed" (`fs-safe-views.md`): it has some 3,300 bytes of room again.

**Done otherwise than `fs-contracts.md` says, and why:**

1. *`intake/safe-views` is changed too, in its tests alone.* Its world added a tool and a log tool by the ops that have left, which the papers, written before it, could not know. It has one tool in the slot now and reads its count of views by `figuresOf`. Its contract and its source are as they were.
2. *`WordsMalformed` of `intake/file-safety` keeps the words of `main`:* a reason that begins with a web address is refused.
3. *A log tool that was on already and is tested again is owed the figures from the first hour it was not sent,* and the head of the contract says so. Before, the hours it was still owed were dropped.

4. *`lookUpAgain` of `intake/file-safety` is called before the tool is written as on,* and its words say so: what a tool that is not on said before is forgotten there.

**Faults of the moved code, mended:**

- A tool of web reputation turned on while a file's addresses were being looked up was not asked of that file for a week. The look now goes under its own claim: one begun before is not joined, asks no more, and leaves due what was made due meanwhile (`src/addresses.ts` and `src/scan.ts` of `intake/file-safety`).
- What a tool of web reputation had said before it went off, however long ago, counted at once when it was on again. `lookUpAgain` now forgets it, so that the file reads `address_waiting` until the tool is asked.
- A fetch of a tool's list that was cut short was made again only after six hours, and so was the asking for the scanner's signatures. Both are now put off for minutes first, and for six hours once done.
- A tool removed, spent or barred while the scanner's catalog couldn't be had was told as `not_ready`, so that a file was noted as not scanned by a tool the team had no more. Now the lasting cause is told.
- A tool removed, or barred by the catalog, while its test was under way was called and then put `on` or `test_failed`. Now it is neither.
- A late answer about an hour's figures, after the tool was turned off and on again, moved back the hour they are sent from. Now it doesn't.
- The last hour of the two days was dropped an hour before its time.

## Owed by others

- The tests' worlds that start file safety by hand: nothing now, as `fs-contracts.md` says. Each type-checks as it stands; its lines on `secrets`, `figures` and `TOOL_KEY` go when it is next opened.

## Owes

- `intake/file-safety`: once no world gives them, `secrets`, `figures` and `TOOL_KEY` leave its contract.

## Must act

- `intake/file-safety` * -> none: the tools moved to `intake/file-tools`, the one caller of `lookUpAgain`, and `app/plane`, `edge/words` and `ui/settings` take them from there in this pull request. The start takes what it took, so no world changes; `AsData` and everything about whether a file may be used are as they were.
