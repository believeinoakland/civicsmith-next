# `intake/acquisition`: report on the contract

22 December 2026, branch `claude/contract-acquisition`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/intake/acquisition` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its 11 keys generated, root reference, lockfile). `contract.ts` is written with `declare` items and no `src/`: where a document's text stands, with its table of states; its reading, pages and past readings; its text; what stands beside the text; what its reader found; interpreting a part; reading again; a page transcribed by a model; readings proposed and stated; two captures compared; what a citation is judged against; calibrations; the slots and feeds; two kinds of item. The notes are `acquisition.md`: 27 limits, 13 choices, 2 questions for Bob, 7 technical.

**The brief and the canon.** Survey B gave the text index to acquisition; the canon since gives it to `slice/find` (`ptkff5`, `gvtv4t`). The contract follows the canon.

**Tests.** None kept, dropped, added or run: a contract round runs none (`RULES.md` 6). The old test files were not opened, so they are not triaged. For the build, from survey B §6 and the old requirements:
- carry over: a re-read keeps history and leaves no stale reference; a killed page stated alone; a piece landed twice is one; a transient failure never written as an end; a caller's reading recorded as the caller's; worse raises an obligation and changes no grade; a signal is no measurement; a version asked for is that version or nothing;
- drop: migrations, words, declared ops, module-order listeners, figures for `op=stats`, the verified quote's exception;
- new: every item before release and after a withdrawal; every item for a document the caller cannot see; a part opened against one interpreted for a hidden project, the two answers equal field by field; a whole re-read cut or refused at each step, with search asked throughout; an expunging, the words gone from every table.

**Checked.** `tsc -b` on the package passes and `biome check` is clean. The titles of every entry cited were written from the canon as it stands. No other package was changed, so none was type-checked.

**Contract changes elsewhere.** None made. Asked for in `acquisition.md`; two block the build: `intake/capture` (several forgetters in an expunging, with ground and member) and `substrate/time` (dates for a member's request, which is a row).

**Notices.** The package has none open.

**Decisions.** The 13 choices of `acquisition.md`. The three that most deserve a second look: a whole re-read waits beside the held one, against the letter of `syd3dk`; nothing is retried once a reading has ended; both slots must be filled before anything is read.

**Questions.** Q1 (citing while a document is read) and Q2 (sending limited material to an AI) are Bob's. T1 to T7 are technical; each recommendation is followed meanwhile.

**Provisional,** as told: a file no scanner can clear (`57ccjg`); and the calibration acts' capability (`8arjxb`). A paused sweep, a withheld source's grade and outside AI programs are not touched.

**Not read.** The old sources but for the heads and parts of `calibration`, `extractrun` and `filemembership`; the old requirements of `extraction` by their opening lines, and the other modules' not at all. Of `kernel/record`, `store`, `provenance` and `authority`, `found/images`, `formats-pdf`, `jurisdictions` and `readers-civic`, `substrate/entities`, `ties` and `time`, the parts used here. `intake/sources`' contract and the sheet worker's were not read. Of the entries cited, some by title alone.

**For the blind check, where a fault is likeliest:** `InterpretedPart` and `openPart` (what tells an opening or a hidden project); `ReadingProposed.by`; the states around a withdrawal in the middle of a reading again; `citedFacts` without sight; `textReader`'s three answers; whether `captureAsked` can disclose when a hidden project captured something.
