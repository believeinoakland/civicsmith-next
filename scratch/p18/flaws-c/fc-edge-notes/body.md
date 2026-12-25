`kernel/record` gets `cutEdgeNotes`: the package that owns a bundle can have the note of its edges cut back to a shorter one, in the live version and in every earlier one. It is `kernel/record`'s part of the flaw `n41zqmz2g`: the reason of a match can be a paid result's address and nothing more (`pv4be6`), and nothing could cut it without making the member who cuts the author of the match. What is owed stands in `docs/engineering/slices/port/owed/fc-edge-notes.md`.

## What it does

- **`cutEdgeNotes(hold, tx, ctx, { kind, bundle, shorter, hold })`** puts the shorter note on every edge of that kind from the bundle or to it: severed edges, earlier versions, kept branches, bundles deleted since and bundles the caller doesn't see included. It answers `true` whatever it reached.
- Each version cut keeps its key, place, base, writer, instant and stamp. No version is made and the feed tells no change. The note alone is replaced in the document; every other byte stays.
- The longer texts go from the store, and no tombstone names their digests.
- It refuses `bundle_unknown`, `type_not_owned`, `expunging_unauthored`, `editions_stand`, `hold_in_place` and `hold_unknown`. The hold is judged before any edge is looked for.
- **`withdrawEdges`** withdraws after a cut what it did before: which edges a machine alone made is worked out at the cut and kept with the bundle.
- **`bundleHistory`** has a new list, `cut`: the versions of which a note was cut, by whom and when. They are not in `expunged`.
- **Storage:** one migration, a new column `machine_edges` in the table `bundles`. It holds the live version's number and places, and no words.

## How it was checked

An independent checker made seven findings, all real. Six are mended in the code, five of them with a test. The seventh is answered in the contract's words: a write composed before the cut brings the longer note back (see "Must act").

`pnpm check packages/kernel/record` passed whole on the unit's last bytes, four new cases included. `main` was then merged in without a conflict. It changed nothing in `packages/kernel/record`, so nothing was run again. The key list agrees with the canon.

## Contract changes

**Must act**

- `kernel/record` cutEdgeNotes, EdgeNotesCut -> `intake/capture`, `intake/review`: `cutReviewed` cuts the reason of a match by it, `intake/capture` offering it. Each write of these packages to such a document is composed from what is held in its own transaction, or the note is cut again after it: a version cut keeps its key, so an older write lands over it. claude/fc-match-reasons does both.
- `kernel/record` bundleHistory, VersionCut -> none: one list more in the answer, and no package reads `expunged` yet.
- `kernel/record` RowsExpunged -> none: the comment alone says more, that what is named may still be held. `slice/find` reads again whatever a tombstone names.
- `kernel/record` RECORD_READINGS -> none: a cut's tombstone names a version without its bundle and accounts for no gap in a history.
- `kernel/record` * -> none: the other items are as they were.

`canon merged --dry-run`: the merge would raise a contract notice on `intake/capture` and one on `intake/review`, both for `cutEdgeNotes`.

## Technical decisions (the text of a harvest map §6 item)

**A note is cut out of history by expunging each version and adding it again under its own key** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) No version is made, so a match stays whose it was. *Tradeoff:* no write can tell that its base was read before the cut, so the owning package composes its writes in their own transaction or cuts again. (2) What a machine alone made is kept with the bundle at the first change of a cut, since two notes that differed may then read alike. (3) All of a bundle's texts go by the bundle's key and those still named are added again, since the digest of a longer text would let its holder test a guess. *Tradeoff:* a cut reads all of them into memory. (4) *Reading:* the hold's answer is the one asked of the whole store (`5qbxm3`), since bundles not named are reached. *Tradeoff:* any hold in the team stops a cut, as with `cutPaidAddress`. (5) A cut's tombstone names the version alone and a removal's its bundle too, so neither is taken for the other, in an export either. (6) Earlier versions have no index of edges, so the documents of the scope are searched, and removing a version by its key may read the whole table. *Tradeoff:* a cut's cost grows with the record; it is a rare act, and it was not measured.

## What is left open

- The reason of a match is not cut yet: `intake/capture` and `intake/review` take the item up in claude/fc-match-reasons.
- No question was raised for Bob.

## Known faults

None in what this branch adds or changes. By item 533 it lands past these open notices:

- `n41zqmz2g` (flaw, `EdgesWithdrawn` of `kernel/record`): its part in `kernel/record` is met here. It stays open until claude/fc-match-reasons cuts the reason of a match by the item, and is met by that branch.
- `n8texng9k` (flaw, `changeState` of `kernel/record`): there before this branch, and raised by it. It is on the other words of a member that the record keeps of a bundle: reasons of a state change, a limit, an opening and a deletion, a re-evaluation's note, an annotation and its answer. This branch cuts notes of edges alone and changes none of those acts; the mend is an item of its own.
- `n2jkf3f68` (requirement `zvg7vw`, cited by `kernel/record-declared`): on what a litigation hold covers. This branch takes the hold's answer as it is given and changes nothing of what a hold covers.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
