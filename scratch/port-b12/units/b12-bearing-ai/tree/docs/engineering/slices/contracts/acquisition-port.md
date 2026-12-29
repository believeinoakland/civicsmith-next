# `intake/acquisition`: report on the contract

22 December 2026, branch `claude/contract-acquisition`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/intake/acquisition` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its 11 keys generated, root reference, lockfile). `contract.ts` is written with `declare` items and no `src/`: where a document's text stands, with its table of states; its reading, pages and past readings; its text; what stands beside the text; what its reader found; interpreting a part; reading again; a page transcribed by a model; readings proposed and stated; two captures compared; what a citation is judged against; calibrations; the slots and feeds; two kinds of item. The notes are `acquisition.md`: 27 limits, 13 choices, 2 questions for Bob, 7 technical.

**The brief and the canon.** Survey B gave the text index to acquisition; the canon since gives it to `slice/find` (`ptkff5`, `gvtv4t`). The contract follows the canon.

**Tests.** None kept, dropped, added or run: a contract round runs none (`RULES.md` 6). The old test files were not opened, so they are not triaged. For the build, from survey B §6 and the old requirements:
- carry over: a re-read keeps history and leaves no stale reference; a killed page stated alone; a piece landed twice is one; a transient failure never written as an end; a caller's reading recorded as the caller's; worse raises an obligation and changes no grade; a signal is no measurement; a version asked for is that version or nothing;
- drop: migrations, words, declared ops, module-order listeners, figures for `op=stats`, the verified quote's exception;
- new: every item before release and after a withdrawal; every item for a document the caller cannot see; a part opened against one interpreted for a hidden project, the two answers equal field by field; a whole re-read cut or refused at each step, with search asked throughout; an expunging, the words gone from every table.

**Checked.** `tsc -b` on the package passes and `biome check` is clean. The titles of every entry cited were written from the canon as it stands. No other package was changed, so none was type-checked.

**Contract changes elsewhere.** None made. Asked for in `acquisition.md`; two block the build: `intake/capture` (several forgetters in an expunging, with ground and member; since made at integration) and `substrate/time` (dates for a member's request, which is a row).

**Notices.** The package has none open.

**Decisions.** The 13 choices of `acquisition.md`. The three that most deserve a second look: a whole re-read waits beside the held one, against the letter of `syd3dk`; nothing is retried once a reading has ended; both slots must be filled before anything is read.

**Questions.** Q1 (citing while a document is read) and Q2 (sending limited material to an AI) are Bob's. T1 to T7 are technical; each recommendation is followed meanwhile.

**Provisional,** as told: a file no scanner can clear (`57ccjg`); and the calibration acts' capability (`8arjxb`). A paused sweep, a withheld source's grade and outside AI programs are not touched.

**Not read.** The old sources but for the heads and parts of `calibration`, `extractrun` and `filemembership`; the old requirements of `extraction` by their opening lines, and the other modules' not at all. Of `kernel/record`, `store`, `provenance` and `authority`, `found/images`, `formats-pdf`, `jurisdictions` and `readers-civic`, `substrate/entities`, `ties` and `time`, the parts used here. `intake/sources`' contract and the sheet worker's were not read. Of the entries cited, some by title alone.

**For the blind check, where a fault is likeliest:** `InterpretedPart` and `openPart` (what tells an opening or a hidden project); `ReadingProposed.by`; the states around a withdrawal in the middle of a reading again; `citedFacts` without sight; `textReader`'s three answers; whether `captureAsked` can disclose when a hidden project captured something.

## Fixes

22 December 2026, from the blind check (`acquisition-verify.md`). 25 findings: 25 fixed, none rejected. The package has no code, so no test could be written and none was run (`RULES.md` 6); each fix is a promise, a type or a code of the contract, type-checked. No contract imports this package, so no other is touched. The limits are now 28 and the choices 18 (`acquisition.md`).

- **V1** fixed: `TextComplete`. A page partly legible or partly undecoded makes the document `partial`; pictures unread beside a page's own text are said apart (`picturesUnread`), and in the item.
- **V2** fixed: names, dates and files wait until the first reading ends, since no passage can be cited before; cells do not (`InterpretedPart`, `interpretPart`).
- **V3** fixed by narrowing the promise: `arfq6z` requires a look for each attempt to resolve a name, and `9h9mg8` itself tells what somebody opened from what nobody has. The contract now says that a look tells that the part was interpreted, and when, and never which act, who or for what. Limit 16 says it for Bob.
- **V4** fixed here, and asked of `substrate/time`: dates are handed over with every request and finding they were drawn for, and time must answer them only to who sees one. It blocks (T8).
- **V5** fixed: `openPart`, `InterpretedPart`, the package's `CLAUDE.md` and limit 16 say what is told and what is not.
- **V6** fixed: `waiting` carries `stalled`; `NothingReads` says that the index or the listener is absent.
- **V7** fixed: the table has the missing rows: refused while waiting, released in the middle of a first reading, a reading again that ends or fails, and a step that fails.
- **V8** fixed: the canon's order, through `registerWorkOrder`; what a member asked for is a consumer of its own, `text-asked`.
- **V9** fixed: `ASSISTANT_READS` has cells, items and characters, and holds for every read of one document.
- **V10** fixed: a document refused whole is compared by its bytes, and one being read again by the reading held.
- **V11** fixed: `interpretCited` is called until answered, takes a document that is held or not read, and tries again what is `not_done`.
- **V12** fixed: `releases` in `TextShown`, `textStatesOf` and `readText`; `limit` in `held`.
- **V13** fixed: a first reading that stops short raises the item however soon, but for an archive.
- **V14** fixed: interpreted parts are interpreted once more; a stated reading stays, with `still` for each quotation. What the substrates hold of the old reading has no way to be marked, and is asked of them.
- **V15** fixed: `ReadingAsked` has the reason; `ReadingPast.producers` the engines, a failed attempt's too.
- **V16** fixed: `transcriptionCost` has `ReadingUnderWay`.
- **V17** fixed: a proposal is names, a table, a cleaned text or parts to interpret (`ReadingContent`, `PartsToInterpret`); passages and connections are assigned in the notes.
- **V18** fixed: `askForReading`.
- **V19** fixed: `ReadingProposal.machine` is `null` for a member's (`program_misstated`), and the label comes from the caller's class.
- **V20** fixed: `Named.machineRead`, `factsMachineRead`, and `DocumentNaming.complete`.
- **V21** fixed: a reason is given whole, only to a call that sees all of it.
- **V22** fixed: a measurement answers only the signals given up to the instant it was made.
- **V23** fixed: `TextRepair`, `TextLookDetail`, `TextLookStands`, `TextLookBound` and `NothingReads` are declared; codes of other packages are `ForeignCode` or their own type.
- **V24** fixed: `PlaceMalformed` and `PlaceOutside`, whose detail carries the finding with its figure; `passage_outside` is gone into the second.
- **V25** fixed: `TextNotRead` is a refusal for good, `TextWaiting` a wait, `NothingCaptured` no capture; `NoText` is the three.
