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

## Fixes

22 December 2026, from the blind check (`file-safety-verify.md`). 25 findings: 25 fixed, none rejected; in V10 the reading by date is kept and one of the two remedies offered is declined. The package has no code, so no test could be written and none was run (`RULES.md` 6); each fix is a promise, a type or a code of the contract, type-checked. The limits are now 28, the choices 15, and T6 is new (`file-safety.md`). Where the sections above differ, this one governs.

- **V1** fixed: a file needs a scanner's own clear look, or one that found only what releases cover; releasing a hold lifts its findings and no more (`useOf`). Provisional with `57ccjg`.
- **V2** fixed: only a `clean` of the engine that warned ends its warning.
- **V3** fixed: only a look made after the hold last began to stand releases it. A second engine may still release a hold that was taken back, by a new look, since `a7gg5j` allows it; `takeBackRelease` says so.
- **V4** fixed: a finding is carried only where every reader of the other document may see the first, judged anew when one is opened or arrives; `VerdictNote.carriedFrom` names it. The price is in choice 2.
- **V5** fixed: `SafeView.use` is the whole `FileUse`; `UncheckedWhy` says which causes are "not yet checked".
- **V6** fixed: `safeView` only reads and may answer `not_begun`; the new `askSafeView` begins one.
- **V7** fixed: every address is listed, each by some tool; `dangersFound` alike.
- **V8** fixed: `file_altered` withdraws, and comes first in `HELD_WHYS`.
- **V9** fixed: a file goes only to tools its asker gave that are still on when it is sent, and the tools are compared also where a check or copy is already under way; `no_longer_on` for one passed over.
- **V10** fixed as to its marking: the contract says that the point is provisional and why. Withholding the original is declined: Bob's later ruling (DEC-173, after DEC-168) speaks of any high-risk original no scan hold is on, and by his rule the later governs. The fold of `zwx918` is the coordinator's (T1).
- **V11** fixed: the promise says what is left, a note of a scan by the built-in scanner alone that gives no reason; views no longer carry `made` or `since`.
- **V12** fixed: `address_waiting` and `address_unchecked`.
- **V13** fixed: `not_drawn` with a `DrawingFailed` cause, `file_altered`, a view over the limit as `too_large`, and the last failure on one still waiting.
- **V14** fixed: the states `handling_changed` and `not_offered`, judged before anything is sent, and told by `toolTroubles`.
- **V15** fixed: a copy is scanned each week and opens only on a clean scan of the last week, one being made first where none stands.
- **V16** fixed: `usedThisMonth` is taken through sight; `safetyFigures` is gone (V17); that a budget is spent is stated as an exception (T6).
- **V17** fixed: `safetyFigures` and `SafetyFigure` are removed. The level is of attempts on the team, which the old `credentials` package counted, never of files; its owner is named among what others must offer.
- **V18** fixed: a file cut from an archive is seen by all who see the archive; one held no longer reads `archive_not_open`.
- **V19** fixed: the code is `no_verdict`, for every `UncheckedWhy`; limit 22 says what it costs.
- **V20** fixed: said at `NextTry`, `removeSecurityTool` and limit 2. Provisional with `57ccjg`.
- **V21** fixed: `SecurityTool.budgetSpent`, and a `budget_spent` trouble once a month for a tool that works on every file.
- **V22** fixed: an empty list is held, `awaiting_scan`.
- **V23** fixed: the comment points to the codes' declarations.
- **V24** fixed: the four ways bytes leave are named.
- **V25** fixed: `nnpd3w`, `b9ywkf`, `8rneb5` and `2kmeh7` cited.

**Contract changes elsewhere.** None made. No package's contract uses this one's items (`kernel/record` and `intake/capture` name the package in comments only). Newly asked for: the Security screen's level, from `kernel/credentials` or whoever counts attempts.
