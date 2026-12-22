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

**Decisions.** 23 that a member would meet (15 to 37) and 7 of structure, each with its tradeoff, in `docket.md`. Those that most deserve a second look: an owner alone sets a false claim aside (15); a counsel matter's docket (21); deleting the copy a docket entry carries (23); telling owners that removed material is still published (25).

**To tell Bob as done** (K1881): the bound on what strangers send, 5 from one sender and 60 in all an hour, for each kind.

**Questions.** For Bob: none that must be asked. Technical: T1 to T7, each recommendation followed meanwhile.

**Not read.** The old source, but for its tables and test names: behavior comes from its requirements (`docket.md` there, read but for part of its list of uses) and DEC-116. Of the contracts this rests on, the parts used here. The test standard `sb2bzx`, since there is no test. `slice/understanding`, `case-preparation`, `action` and `projects` have no contract: what is said of them is inference from the surveys. Harvest map items were read whole where they bear on this (309, 311, 313, 316, 340, 351, 356, 357) and by title otherwise.

**For the blind check, where a fault is likeliest:** `filings` and `placings` for a document limited to projects; `docketDoor` under an order or a deletion; `candidate: null` in `docketOwes`; what `citationsMoved` tells by refusing; `PlacingGoesOn` against rule 6; `restateFiling` after a suggestion; `fileFor` with no item; who sees a filing whose document is gone; `StillPublishedCode` for a document filed and never placed.

## Fixes

22 December 2026, from `docket-verify.md`. 20 findings: 20 fixed, none rejected. The package has no code, so no test can catch any; the type-check and `biome check` pass, and the tests to write are named below. Where this section and the text above differ, this section holds.

- **V1, fixed.** An item whose sender claims standing is filed as anything but the subject's or a holder's response by an owner alone (`owner_decides`).
- **V2, fixed.** The same code: only an owner restates what the docket owes as what it doesn't, or takes it back.
- **V3, fixed.** No entry is deleted (`5zc3q9`). `DeletedWhat` names editions, or the copy an entry carries (`copyOf`); the entry, its stamps and an order's hold stand. So no kind needs a limit.
- **V4, fixed.** The order must remove the whole of what is deleted; the owner states that it requires deletion, in the signed entry; `DeletionTold.order` shows what it requires.
- **V5, fixed.** The other editions' owners, and whoever may act on a document of the record that holds the material, get a To-do after a deletion (`StillPublishedCode`, `StillHeldCode`). The owner names which files are unlawful, or every file of the edition would be reported as such. Note 24 corrected.
- **V6, fixed.** `docketExpungedUnderHold` names a suggestion.
- **V7, fixed.** The owner chooses whether the order's copy is carried. Without it nothing of the document bars the order; a copy too large to go at once is refused (`copy_would_wait`), and the order goes without it. A withdrawal, an order and a deletion never answer `going_on`.
- **V8, fixed.** The sender is told that the date, their name and the reason are shown.
- **V9, fixed.** `submission_other`, on filing and on restating.
- **V10, fixed.** `entry_too_long`. The lasting cure is a bound on the statement before it is signed, asked of `slice/publication` and `slice/case-document`.
- **V11, fixed.** What is owed covers a conflict held irreconcilable, and says how each stands.
- **V12, fixed.** `otherLimited` on what is owed and on what the owner is told before signing.
- **V13, fixed.** The bar and the ground to decline `expunged`: it may be stated anew, declined or taken back, and is owed until then. `FilingShown` has its `kind`, which its statement no longer gives.
- **V14, fixed.** An entry taken back answers nothing: what it answered is owed again, and may be placed again.
- **V15, fixed.** The member's choice holds until someone, an owner too, restates it with a reason.
- **V16, fixed.** Stated at `ListingAsked`, as decision 36 and as T7.
- **V17, fixed.** The owners are told on a lawful demand too; it is no ground to delete.
- **V18, fixed.** `drafted` on a disclosure and an order asked for, kept in `PlacingShown`.
- **V19, fixed.** `docketDoor` answers `BoundTold` for each kind; `SUBMISSION_BOUNDS` states its figures.
- **V20, fixed.** The two say what brought the item about and how it was worked out, beside one of the other three, and never alone.

**Contract changes.** All in `slice/docket`, for the findings named. No other package's contract imports it, so none was type-checked. New: `SubmissionOther`, `OwnerDecides`, `NothingCarried`, `EntryTooLong`, `CopyWouldWait`, `PlacedAtOnce`, `StillHeldCode`. Changed: `docketDoor`, `fileToDocket`, `restateFiling`, `takeBackFiling`, `PlacingBar`, `DeclinedFor`, `FilingShown`, `Owed`, `ListingAsked`, `OrderAsked`, `DeletedWhat`, `DeletionGround`, `PrepareRefused`, `EntryTold`, `withdrawEditions`, `enterCourtOrder`, `deleteForCause`, `PlacingShown`, `DeletionTold`, `StillPublishedCode`, `DOCKET_ITEMS`, `docketExpungedUnderHold`.

**Tests for the build, from these findings:** a claimed item filed, restated and taken back by a member and by an owner; an item filed on another case; a deletion under an order that seals, redacts, or removes one part; an entry whose copy is deleted, read whole, with its order's hold still standing; the other owners and a hidden document's holder told after a deletion, and the deleting owner told nothing of the hidden one; an order whose copy is limited, unchecked or very large, public within its call; an entry of 64 KB and one byte more; a conflict held irreconcilable, and one only the owner sees; a response expunged while owed, and while being placed; a response placed, taken back, and owed again; a record-only filing refused, restated and placed; a suggestion expunged under a hold.

**For others:** three changes asked for in `docket.md` are new or sharper: the bound on the statement of what changed; `BoundTold` from `intake/sources`, which now blocks `docketDoor`; and a deletion that leaves the entry and takes its copy.
