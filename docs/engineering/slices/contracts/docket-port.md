# `slice/docket`: report on the contract

22 December 2026, branch `claude/contract-docket`. Mode: contract only; no implementation, nothing bound.

**Done.** The package did not exist; the canon had its entry (`4wkpe7`) already, so none was folded. It is scaffolded as the merged ones are: package file, project files, `CLAUDE.md` with its 3 keys generated, root reference, lockfile. `contract.ts` is written with `declare` items and no `src/`: what outsiders send; the team's record; the assistant's suggestions; standing; what the docket owes; entries prepared, signed and placed; withdrawals; court orders; deletion for cause; a cited document that changed; items; expunging; and what other packages take. The notes are `docket.md`.

**The brief.** Its steps 3 and 4 (implement, port tests) do not apply in this mode. The package's `CLAUDE.md` and `contract.ts`, to be read first, did not exist.

**Tests.** Kept 0, dropped 0, added 0, run 0 (`RULES.md` 6). The old tests were read by name only. For the build, from the old `test/m/docket`:
- carry over: `file` (form checks in order, pressure), `place` (each kind; a receipt with no text; standing before and after its end; a withdrawal of all, then a new edition; what is final), `court`, the core of `reads`, the counsel matter and outcomes of `t45`;
- drop: `declared-ops`, `words`, `formats` (one label now), the refusal tables, public reads and the feed (`slice/public-read`'s), stamps (`slice/publication`'s);
- new: a stop between filing an item's document and the filing, and again after; a claim that can't be discarded; the subject's response refused as record only; a text signed for one thing and placed as another; a placing stopped at each step, overtaken by another, and by an order; every answer about a document limited to projects equal to that of an unknown one; late contradictions with the other side unseen; the slot unfilled and failing; owners told once for each passage and newer copy, and nobody else told that anything is; a deletion with files another edition carries, under a hold, stopped halfway, and planted words then searched for in every public read.

**Checked.** The package type-checks, once also with unused names refused, and `biome check` is clean. Every cited title was read from the canon by script. No other package was changed, so none was type-checked by itself.

**Contract changes elsewhere.** None made. Asked for in `docket.md`, with what each blocks:
- `kernel/store` and `slice/publication`: deleting a published edition (item 351), which neither offers. They block `deleteForCause` and `beforeDeletion`.
- `slice/case-document`: how a later edition states one that was deleted for unlawful material. It should not wait: the format is permanent once a case is signed.
- `intake/sources`: filing an item of another package's kind. It blocks filing from the inbox.
- `slice/publication`: what an order would reach, asked before signing; and a mark for machine-drafted words, while the entry's format is open.

**Notices.** The package has none open. No other package was changed, so none was taken.

**Decisions.** 17 that a member would meet (15 to 31) and 7 of structure, each with its tradeoff, in `docket.md`. Those that most deserve a second look: an owner alone sets a false claim aside (15); a counsel matter's docket (21); deleting a docket entry (23); telling owners that removed material is still published (25).

**To tell Bob as done** (K1881): the bound on what strangers send, 5 from one sender and 60 in all an hour, for each kind.

**Questions.** For Bob: none that must be asked; decision 23 goes one step past his words on deletion. Technical: T1 to T6, each recommendation followed meanwhile.

**Not read.** The old source, but for its tables and test names: behavior comes from its requirements (`docket.md` there, read but for part of its list of uses) and DEC-116. Of the contracts this rests on, the parts used here. The test standard `sb2bzx`, since there is no test. `slice/understanding`, `case-preparation`, `action` and `projects` have no contract: what is said of them is inference from the surveys. Harvest map items were read whole where they bear on this (309, 311, 313, 316, 340, 351, 356, 357) and by title otherwise.

**For the blind check, where a fault is likeliest:** `filings` and `placings` for a document limited to projects; `docketDoor` under an order or a deletion; `candidate: null` in `docketOwes`; what `citationsMoved` tells by refusing; `PlacingGoesOn` against rule 6; `restateFiling` after a suggestion; `fileFor` with no item; who sees a filing whose document is gone; `StillPublishedCode` for a document filed and never placed.
