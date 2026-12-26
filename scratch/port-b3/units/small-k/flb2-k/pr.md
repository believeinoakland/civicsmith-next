# What pull request 935's description must say of `flb2-k`

For whoever writes the description: this replaces 935's section "Known faults" (both flaws named there are dealt with below), and its sentence on the last merge of `main`. `main` went in again at 6003a838d (it stood at ebe363b25); `slice/sweeps` was changed by both sides, and its contract's comment and its test keep both. The rest of 935's text stands. The section on faults below is written as of this unit alone; unit P is to clear it.

## When a letter stays but its file gives way, the kernel says so, and the letter no longer counts as holding the old bytes (`flb2-k`)

- `kernel/record`: `originalsOf` answers the digest that stands and each time an original gave way, with the ground and the member. No two are at one instant.
- `kernel/passages`: `whenExpunged` also follows a document that stays while its file gave way, for a package that states `files: true`. It takes what was read out of the old file and nothing that was read out of the copy. `readBefore` and `passageStands` let a package's reads hide such a passage at once.
- `kernel/provenance`: one function works out from the record whether a home still holds its bytes, and every reader of a home asks it. So an audit asks for no bytes that went. The home still refuses the same bytes to a second document of its sight. `tellFileGone` tells the holders of the same bytes elsewhere, and `forgetFile` removes all that was kept by the digest of a copy that gives way in its turn.
- `intake/withholding`: whoever may act on another document that holds the letter's old bytes is told the ground and the day on the three open grounds, nothing on a confidence, and never of the letter (`3d7khy`). Two faults of 935 are mended: of several acts in one call, the first that no hold stops is the one stated; and a passage taken over from a letter whose own file gave way goes too. A second blind reading found three faults more, mended here:
  - `removePassage` takes nothing but from a letter that the team sent (`not_a_sent_letter`), as a reader says that `slice/filings` is to register (`registerSentLetters`); while there is none it refuses every document. *Tradeoff:* nothing calls it with success until `slice/filings` and `app/plane` have filled the slot.
  - Of a copy that gives way in its turn no digest stays. Only while something else holds that very file does `intake/withholding` note it, in a table that never leaves the team's copy, and it clears it within a day of the last holder. *Tradeoff:* that copy brought in again is a new document.
  - A passage goes only by the expunging of the document whose words it is, however they came into the letter; so no act on what stood beside them passes a litigation hold. *Tradeoff:* `slice/filings` has to keep that document with each blank, through every letter.
- `intake/inbox`: `documentsGone` names each file that waits outside the record, no more only the first.
- `substrate/judgments`, `calendar`, `contracts`, `norms` and `time` state `files: false`, one line each: they behave as before.

## Known faults

- **`substrate/judgments`, `calendar`, `contracts`, `norms`, `time` (`nyvvgkc2t`).** Each still keeps what it read out of a letter's old file after the passage went, the passage's own facts among it. `kernel/passages` now offers what they need, and none uses it yet. Unit P mends this in the same pull request. **Until it is in, 935 isn't merged (items 481 and 525).**

## How it was checked

- `pnpm check` passed for each of the ten packages whose code this unit changes: `kernel/record`, `kernel/passages`, `kernel/provenance`, `intake/capture`, `intake/withholding`, and the five of the substrate. The first three and `intake/withholding` passed again after the last changes. 
- A blind check was made, and its findings are mended in 534183d01. A second blind reader's findings are mended after that, with a test for each of its three heavier ones: after them `pnpm check` passed for `kernel/passages`, `kernel/provenance`, `intake/capture`, `intake/withholding`, `intake/inbox`, `slice/sweeps` and `edge/words`, with `main` merged in at ebe363b25.
- Not run: the packages that use these and that this unit does not change were not checked after the last changes; `ci` does that. Which documents are letters that were sent is said by a stand-in in the tests, here and in `slice/sweeps`.

## Contract changes, and who must act

In full in `docs/engineering/slices/port/owed/flb2-k.md`, under "Must act".

- `kernel/passages` (`whenExpunged`, `OnceExpunged`, `ExpungedTables`, `ExpungedDocument`, `passageStands`, `readBefore`, `DocumentWent`, `FileWent`, `FollowsDocuments`, `FollowsFiles`, `despiteHold`):
  - Must act: `substrate/judgments`, `calendar`, `contracts`, `norms`, `time`. State `files: true`, bind `gaveWay`, answer by what went, ask `passageStands` or `readBefore` in every read that rests on a passage, compare the version judged with the live one at the write, and name `gaveWay` to `despiteHold`. `substrate/time` has no feed of what went under a hold, and must offer one.
  - Must act, on the branches where they use it: `slice/filings`, `substrate/entities`, `money`, `money-sums`, `norm-binding`, `obligations`, `organisations`, `people`, `ties`, `analysis`, `datasets`. They don't compile until each states `files`; `false` leaves the fault. Ten of them are in pull request 940: whichever of 935 and 940 lands second states it.
- `intake/withholding` (`PassageGoing`, `NotExpunged`, `NotASentLetter`, `SentLetterReader`, `registerSentLetters`, `removePassage`): must act: `slice/filings`. Offer the reader of which documents hold a letter as it was sent; keep with each blank the document whose words it holds, through any letter they were taken over from; once that document is expunged, call `removePassage` for each letter sent that holds them, naming the passage `{ of }` by it, the words of each document apart. And `app/plane`: register the reader once `slice/filings` is there.
- `intake/withholding` (`documentsGone`): `remains.waits` is a list. Must act: nobody; `intake/inbox`, its one user, is changed here.
- `kernel/provenance` (`Homed.emptied`, `tellFileGone`, `forgetFile`, and comments): must act: nobody.
- `kernel/record` (`originalsOf`, and comments): must act: nobody.

`canon merged --dry-run` would raise these and no notice that the page doesn't state.

## Technical decisions, for harvest map §6 (items 208 and 243; the number comes from the discussion session)

> **What was read out of a letter's old file goes, once a passage of an expunged document is taken from it** (`flb2-k`; `xr88q9`, `3d7khy`, `5qbxm3`, `jar177`). (1) All that was read from the old file goes, since nothing records which fact rests on which words; old and new are told apart by when each was made. *Tradeoff:* members read again from the copy what the old file gave. (2) It is hidden from the moment the file gives way, though a hold may keep the rows for long. (3) The letter stays a home by which its bytes are known, and counts nowhere as holding them. (4) *Reading* of `3d7khy`: whoever may act on another document that holds the same bytes is told the ground and the day, but for a confidence. (5) Of several acts in one call, the first that no hold stops is followed. (6) A passage is of the document whose words it is, however it came into the letter, and goes by that document's expunging alone, since an act on what stood beside it would pass a litigation hold. *Tradeoff:* the caller keeps that document through every letter, and nothing here can tell where it names the wrong one. (7) An open home settles what a publication must state, though only a limited document still holds the bytes, so that no refusal tells of that one. (8) *Reading* of `3d7khy`, by its reason that such material must not stay in silence elsewhere: holders of a file that went on a confidence are told, once, when something later goes from the letter on another ground. Both hold: the later act is told once, and nothing is said of the earlier one. *Tradeoff:* the day they are told is the later act's, not the day those bytes went. (9) The digest of a letter as it was sent stays plain in three places, `intake/capture`, the register with its receipts, and the head of the copy, as the fingerprint of a letter that was sent (item 905), and goes once the letter itself is expunged. So nothing is taken but from a letter that the team sent. *Tradeoff:* what may not be held in any other document goes only with the whole of it. (10) A copy in between was never sent, so its digest goes (`qx9bnd`), but while something else holds that very file. *Tradeoff:* it isn't known again when it is brought in, and a copy put back tells no holder of it of a later act.

Part (2) is true once unit P is in.

Smaller tradeoffs: a row that a package says stays is written again, so it stands last in the order its table was written in. The id of a purged letter stays in the record and in copies, as with the cascades. Of two givings way in one millisecond, the later is told a millisecond late. What a member determined of a copy's content authority goes with that copy. The letter's first file stands among the homes of its bytes from when a copy last gave way, not from when it came. Where a hold stood from the start, whoever placed it is told both by the package's feed and by `intake/withholding`.

## Left open

- For Bob: `qqwqxsgwr`, on `xr88q9`, not answered on 26 December 2026. Built meanwhile: bytes brought in again are refused as the letter's own. If he says they may be kept, change `EMPTIED_REFUSES` (`packages/kernel/provenance/src/holding.ts`) and `homesOf` (`packages/intake/capture/src/filing.ts`).
- The two acts differ: a whole expunging tells of a file of the same bytes that waits outside the record, and this act doesn't, since `3d7khy` speaks of documents.
- Found on `main`, not mended here: the receipt of a redacted copy states the plain digest of its original (`Redacted` of `kernel/provenance`), also after that original is expunged, and so also that of a letter's copy that was redacted before it gave way. By `qx9bnd` it may not stay. It is a row of another document, whose hold these acts don't ask. A flaw notice is due on `Redacted`.
- `slice/filings`, as above.

## Notices

- Met by this unit: `nzqt6b68z` (`kernel/provenance`), `nxxtarr6c` (`kernel/passages`, as item 925 settles it).
- Met in `kernel/passages` alone: `nyvvgkc2t`. Close it with unit P.
- Of 935, met there: `nesz30c95`, `nd40xjwgh`, `npcgem4bx`, `nrpkym3q3`. Ask nothing: `n66ak3ejb`, `njc48gssz`, `n46eb42qz`.
- Open on packages this changes, and taken by others: `n07h8sw8j` (`slice/sweeps`) by 939, `nxh1d8dm8` (`substrate/norms`) by 941, `nskt0cra0` (`app/plane`) by 940.
- Open on packages this changes, and taken by no pull request now open: `nyqcncy6a` (`substrate/calendar`) and `n2mvhpshq` (`substrate/time`), both on `9nx9n3`: an office's own rule on when a request is received. This unit touches no due date.
