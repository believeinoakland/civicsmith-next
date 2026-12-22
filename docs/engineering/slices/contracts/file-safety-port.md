# `intake/file-safety`: report on the contract

22 December 2026, branch `claude/contract-file-safety`. Mode: contract only, no implementation, nothing bound.

**Done.** `packages/intake/file-safety` did not exist on the branch, so it was scaffolded as capture is (package file, project files, `CLAUDE.md` with its 5 keys generated, root reference, lockfile), and `contract.ts` written with `declare` items and no `src/`: whether a file is in use and the reader `kernel/record` asks; the feed of files released and withdrawn; the one way captured bytes leave intake; verdict notes; the threat grade; scan holds, their release and its taking back; safe views, originals, deeper checks and safe copies; the team's outside tools; the scanner's state and figures. The account of it is `file-safety.md`: 27 limits a member would meet, 13 choices, what others must change, 7 questions (2 for Bob).

**Tests.** None kept, dropped, added or run: a contract round runs none (`RULES.md` 6). The old tests were triaged by name alone, for the build:
- carry over: `fail-closed`, `grade`, `open`, `deeper`, `scan`, `tools`, `view`, `text-view`, `intake`, `signatures`, `mirror`, `wakes`, `absent`, `r11-paging`, `r12-render-classes`, `r39-*`, `r54-encrypted`, `r55-bounded`, `r56-structure`, `r59-release`, `g44-large`, and of `rows` those on an unchanged capture, what reaches the scanner, a purge and finding names;
- drop: `r53-reading` (the old rule), `declared-ops`, `r52-one-pass`, `r1-registrar`, `r57-bounds`, `fixtures`, and of `rows` those on refusal numbers and sentences;
- new: use worked out from each order of notes (clean then warned, clean then not scanned, encrypted by one engine and clean by another); withdrawal, its feed and its flags; two documents of the same bytes with different sight, for every answer; a word whose member has left; a release taken back; no row or log line naming a member beside a file.

**Checked.** The package's type check passes, and was seen to fail on a deliberate error. `biome check` is clean. The titles of all the entries cited (69) were written from the canon as it stands; `canon stale --local` needs `npm ci` in `tools/canon` and was not run.

**Contract changes elsewhere.** None made. Asked for in `file-safety.md`. These block the build: `kernel/store` (derived files), `kernel/authority` (active members), `intake/capture` (a slot for `useReader` over parts and waiting copies; a slot for `forgetDocument`). No package uses this contract yet; `kernel/record` and `substrate/analysis` name it in comments.

**Notices.** The package (`jz11mv`) has none open.

**Provisional,** as told: a file no scanner can clear (`57ccjg`), and with it a warning and a released hold's effect on use (`f37tfh`). The other three are not touched.

**Decided here** (each with its tradeoff in `file-safety.md`): judged by document, not by bytes, but for a finding; any scanner's clear verdict counts; encryption outweighs any clean word; a finding is a name by an engine; either releasing member may take a release back; streams go by functions, not ops; no gate check on citations.

**Not read.** The old source beyond its requirements (long lines cut short), refusal table, tables and constants; the old tests beyond their names; `kernel/provenance`, `authority` and `dimension` beyond the parts used here. `found/formats` on `main` now reads what can act in a document (`ActivePart`); this branch has not merged it, and the contract types nothing against it.

**For the blind check, where a fault is likeliest:** `useOf`'s order of what holds and what clears; what a finding noted on every document tells; `takeBackRelease` after a second hold; `fileSafetyOf` on an archive with a file the caller cannot see; `openOriginal` after a released hold.
