# U1, `kernel/record`: blind verification

Judged against `slices/BELOW.md` U1, the contract, the canon entries it cites and the four standards. The package's own tests were not run. "Probe" means a new case run in workerd against this code, from outside the repository.

Paths are under `packages/kernel/record/` unless said.

## Defects

**V1. An expunging lets the feed give a position again, so readers miss a change.** `src/write.ts:339-347`.
- The next position is the maximum of the feed's rows left and `PURGED.last`. An expunging of the newest feed row adds nothing to `PURGED`, so its position is reused.
- Probe: two notes, the projector at `0.0.2`, expunge the second note's feed row, write a third note. `projectedChanges` gives the tombstone and never the third note's creation; `changesForProjection` from 2 gives nothing.
- Breaks: `FeedPosition` ("only increase") and `projectedChanges` ("what happened there since"), contract.ts:1605 and 1720; `CLAUDE.md` ("the feed's positions are the record's own"); 2tmbhk, pksm4g.

**V2. A held citation whose version was withdrawn no longer learns of a newer, released capture.** `src/held.ts`, `readPassage`, the refusal on `heldFor(judgedVersion)`.
- `readPassage` cannot tell a new citation from a read of a fact already held. When the cited version is withdrawn, it refuses before looking for a newer capture, even one that is released.
- Probe: cite version 1, capture version 2, withdraw version 1 alone. The read answers `document_not_in_use` (`threat_found`). Norms' `withNewer` (`packages/substrate/norms/src/norms.ts:182`) turns that into `newerCaptureHolds: null`, which reads as "none newer, or cannot tell".
- Breaks: 0vn2hx (every read says whether a newer capture holds the passage); U1 item 1 ("reading a fact already held is never refused for this"). No test withdraws a version after it was cited.

**V3. A reference that names both a visible document and a hidden id lets the file through.** `src/file-references.ts:37-43`, `idOf`.
- When `document` is present, `id` is ignored. `FileReference` is a union, so TypeScript admits a value carrying both.
- Probe: `[{document: <open>, extent: {}, id: <restricted>}]` is given to Bo, who may not see the restricted note.
- Breaks: `registerFileReferences`' promise (only to a call that sees everything the file names); p80hn5; "withholds; never lets through".

**V4. A use reader or focus reader that throws is not read as held or unknown.** `src/use.ts`, `heldFor`; `src/focus.ts`, `focusOf`.
- Probe: with a use reader that throws, reading `inUse` throws; with a focus reader that throws, `focusOf` throws. By reading the code, the same throw while judging a newer capture would fail the read of a released passage.
- Nothing is let through, but the caller gets an exception, not a code.
- Breaks: `UseReader` ("any other answer is read as held (`uses_unreadable`)"), `FocusUnknown` ("cannot say"), 19f91f (a refusal is a code, never an exception), b1pq6n (when there is no verdict the member is told why). Untested. If a throw is meant to be a defect of the reader, the contract should say so.

## Gaps

**V5. An unfilled file-references slot lets files through on the owner's hold.** `src/file-references.ts:79-81`; test `test/workers/files.cases.ts`, "until a type's owner says what its files name…", last assertion.
- With no reader registered, any inline file is given through the owner's hold under any member's context, without judging what it names. The contract states this, so it is a choice, but it is the default the source forbids.
- Breaks: BELOW.md, "a slot that nobody has filled refuses or withholds; it never lets through"; U1 item 3. `contracts` relies on it today (`packages/substrate/contracts/src/bundle.ts:184`). Closing it needs `contracts` to register, or the coordinator to accept the exception.

**V6. A migration may move the captured original, and no reader is told.** `src/write.ts`, `prepare` (`given.capture`); `src/held.ts`, `CAPTURES`.
- Probe: a migration stating `capture: "b.pdf"` over `a.pdf` lands and changes the capture; a passage cited from the version before reads `newer: null`.
- Breaks: the contract says a migration keeps the path and captures nothing (`Promotion`, `PassageRead`); 0vn2hx. Refuse the change on a migration, or count it.

**V7. A mechanical write that moves the captured original passes `judge` and is refused by `promote`.** `src/write.ts:994-998`; `src/own-checks.ts:340-350`. Found by reading, not probed.
- The rule sits in `prepare`, skipped while judging. The gate's own check for the same code, `mechanical_conformance`, does not know of the capture, so `judge` gives no finding where it does for every other undeclared change.
- Breaks: ja743p as the gate decides it; `judge`'s use as a forecast of the gate.

**V8. Expunging the roll's row tells the projector that a live bundle was purged.** `src/tables.ts`, `ROLL`'s trigger.
- The trigger fires on any deletion, not a purge alone. Probe: expunge the roll's row; the projector is told `purged` while `projectedBundle` still answers the bundle. `focusOf` reads the roll, so it would answer `bundle_unknown` for it too.
- Breaks: `BundlePurged` ("a purge cleared the bundle and every change it had"); 0c6kn6 and 2tmbhk are different acts.

**V9. Purge detection rests on something `kernel/store`'s contract does not promise.** `src/tables.ts`, `ROLL`'s comment ("the store clears tables in the order declared").
- The contract of `purge` says nothing of order. If the order changed, `last` would be read after the feed was cleared, and positions would be given again.
- Breaks: rzqj80 (use of another package names an item of its contract). The builder's report says a test guards it; the promise still belongs in the store's contract (U2).

**V10. "Captured bytes are held only as large files" is stated and not enforced.** contract.ts, `registerUseReader`'s doc comment; `src/use.ts`, `heldFor`; `src/file-references.ts`, `readFile`.
- A bundle whose captured text is inline is always in use, and `readFile` gives the inline files of a document held out of use (asserted in `use.cases.ts`, "until a use reader is registered…"). `ties` reads inline files as captured content (`packages/substrate/ties/src/evidenced.ts:67-76`), without asking `inUse`.
- BELOW.md does say a bundle with no large file is in use, so the code follows its task. The contract should state it as a duty on the capturing package, not as a fact, and `readFile` should say it does not judge use.
- Breaks: 81qzj2, vvzh0h.

**V11. Any package's hold still reads its whole scope's feed.** contract.ts:1666, `changesForProjection`.
- `openProjector` limits the unfiltered read to one named consumer, but the older read gives the same changes, whole restrictions included, to every bound package in its scope. No package's `src/` uses it. It predates this change; the projector makes it unneeded.
- Bears on: U1 item 4 ("gives one consumer"); jppjc8.

## Tests

**V12. Promises with no test, or a weak one.**
- Expunging is tested only on another package's table, never on the record's own (V1, V8).
- A use withdrawn after a citation, read through `cited` with a newer released capture (V2).
- A use or focus reader that throws (V4).
- `capture` stated on a migration, on a replayed creation, or over a stale base. The migration test only carries it (V6).
- Breaks: 2nzkzj (each is a promise of the contract), gjgwft.

## Standard

**V13. Comments not laid out as the rest.** `src/tables.ts:185-187`: a line of over 130 characters, then a two-word line, and a sentence that needs two readings ("those of changes a purge cleared since included"). contract.ts:522-524: a line broken short in the middle of a sentence. Bears on 253mer (a comment says how and why, plainly).

## Checked and sound
- By the package's tests and by reading: with no use reader, a bundle holding a large file is not in use; a hidden document not in use reads `passage_unknown`, and its use is not asked; a file naming one visible and one hidden passage is withheld.
- By reading: a public document is not hidden because something hidden cites it. Sight runs from the file to what it names, never back.
- By reading: a package holding only its `RecordHold` cannot open or forge a projector.
- By probe: a purged bundle's id cannot be replayed.
- By reading: norms' reader lists every passage and event of `norm.json`, the superseded norm and the inquiry, and checks the proposal. The layer's `detail` is not in that file.
- By reading: no module-level state between requests, no lost promise, no clock or randomness of its own; nothing brought from the old code (old ids, TODOs, foreign SQL).
