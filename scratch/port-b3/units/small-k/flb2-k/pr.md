# What pull request 935's description must say of `flb2-k`

For whoever writes the description: this replaces 935's section "Known faults" (both flaws named there are dealt with below), and its sentence on the last merge of `main`. `main` went in again at 7ed30e8f4 (it stood at 58c1abf7c), with no conflict and no package changed by both sides. The rest of 935's text stands. The section on faults below is written as of this unit alone; unit P is to clear it.

## When a letter stays but its file gives way, the kernel says so, and the letter no longer counts as holding the old bytes (`flb2-k`)

- `kernel/record`: `originalsOf` answers the digest that stands and each time an original gave way, with the ground and the member. No two are at one instant.
- `kernel/passages`: `whenExpunged` also follows a document that stays while its file gave way, for a package that states `files: true`. It takes what was read out of the old file and nothing that was read out of the copy. `readBefore` and `passageStands` let a package's reads hide such a passage at once.
- `kernel/provenance`: one function works out from the record whether a home still holds its bytes, and every reader of a home asks it. So an audit asks for no bytes that went. The home still refuses the same bytes to a second document of its sight. `tellFileGone` and `filesUntold` tell the holders of the same bytes elsewhere.
- `intake/withholding`: whoever may act on another document that holds the letter's old bytes is told the ground and the day on the three open grounds, nothing on a confidence, and never of the letter (`3d7khy`). Two faults of 935 are mended: of several acts in one call, the first that no hold stops is the one stated; and a passage taken over from a letter whose own file gave way goes too.
- `substrate/judgments`, `calendar`, `contracts`, `norms` and `time` state `files: false`, one line each: they behave as before.

## Known faults

- **`substrate/judgments`, `calendar`, `contracts`, `norms`, `time` (`nyvvgkc2t`).** Each still keeps what it read out of a letter's old file after the passage went, the passage's own facts among it. `kernel/passages` now offers what they need, and none uses it yet. Unit P mends this in the same pull request. **Until it is in, 935 isn't merged (items 481 and 525).**

## How it was checked

- `pnpm check` passed for each of the ten packages whose code this unit changes: `kernel/record`, `kernel/passages`, `kernel/provenance`, `intake/capture`, `intake/withholding`, and the five of the substrate. The first three and `intake/withholding` passed again after the last changes. Nothing was run after the last merge of `main`, since it touched none of them.
- A blind check was made, and its findings are mended in 534183d01. No second reader has seen those mends.
- Not run: the packages that use these were not type-checked after 534183d01, which changed contract comments and added `filesUntold`; `ci` does that. No test shows the purge of a letter that a passage was taken over from.

## Contract changes, and who must act

In full in `docs/engineering/slices/port/owed/flb2-k.md`, under "Must act".

- `kernel/passages` (`whenExpunged`, `OnceExpunged`, `ExpungedTables`, `ExpungedDocument`, `passageStands`, `readBefore`, `DocumentWent`, `FileWent`, `FollowsDocuments`, `FollowsFiles`, `despiteHold`):
  - Must act: `substrate/judgments`, `calendar`, `contracts`, `norms`, `time`. State `files: true`, bind `gaveWay`, answer by what went, ask `passageStands` or `readBefore` in every read that rests on a passage, compare the version judged with the live one at the write, and name `gaveWay` to `despiteHold`. `substrate/time` has no feed of what went under a hold, and must offer one.
  - Must act, on the branches where they use it: `slice/filings`, `substrate/entities`, `money`, `money-sums`, `norm-binding`, `obligations`, `organisations`, `people`, `ties`, `analysis`, `datasets`. They don't compile until each states `files`; `false` leaves the fault. Ten of them are in pull request 940: whichever of 935 and 940 lands second states it.
- `intake/withholding` (`PassageGoing.read`, `NotExpunged`, `removePassage`): must act: `slice/filings`. Once a letter's file has given way, call `removePassage` for each letter sent that was filled from it, naming the passage with `{ of, read }`, the same at every call.
- `kernel/provenance` (`Homed.emptied`, `tellFileGone`, `filesUntold`, and comments): must act: nobody.
- `kernel/record` (`originalsOf`, and comments): must act: nobody.

`canon merged --dry-run` would raise these and no notice that the page doesn't state.

## Technical decisions, for harvest map §6 (items 208 and 243; the number comes from the discussion session)

> **What was read out of a letter's old file goes, once a passage of an expunged document is taken from it** (`flb2-k`; `xr88q9`, `3d7khy`, `5qbxm3`, `jar177`). (1) All that was read from the old file goes, since nothing records which fact rests on which words; old and new are told apart by when each was made. *Tradeoff:* members read again from the copy what the old file gave. (2) It is hidden from the moment the file gives way, though a hold may keep the rows for long. (3) The letter stays a home by which its bytes are known, and counts nowhere as holding them. (4) *Reading* of `3d7khy`: whoever may act on another document that holds the same bytes is told the ground and the day, but for a confidence. (5) Of several acts in one call, the first that no hold stops is followed. (6) A passage taken over from a letter names when it was read there. *Tradeoff:* the caller keeps that time. (7) An open home settles what a publication must state, though only a limited document still holds the bytes, so that no refusal tells of that one. (8) *Reading* of `3d7khy`, by its reason that such material must not stay in silence elsewhere: holders of a file that went on a confidence are told, once, when something later goes from the letter on another ground. *Tradeoff:* the day they are told is the later act's, not the day those bytes went.

Part (2) is true once unit P is in.

Smaller tradeoffs: a row that a package says stays is written again, so it stands last in the order its table was written in. The id of a purged letter stays in the record and in copies, as with the cascades. Of two givings way in one millisecond, the later is told a millisecond late. Where a hold stood from the start, whoever placed it is told both by the package's feed and by `intake/withholding`.

## Left open

- For Bob: `qqwqxsgwr`, on `xr88q9`, not answered on 26 December 2026. Built meanwhile: bytes brought in again are refused as the letter's own. If he says they may be kept, change `EMPTIED_REFUSES` (`packages/kernel/provenance/src/holding.ts`) and `homesOf` (`packages/intake/capture/src/filing.ts`).
- A file that waits outside the record with the letter's old bytes isn't told of, since `3d7khy` speaks of documents.
- `slice/filings`, as above.

## Notices

- Met by this unit: `nzqt6b68z` (`kernel/provenance`), `nxxtarr6c` (`kernel/passages`, as item 925 settles it).
- Met in `kernel/passages` alone: `nyvvgkc2t`. Close it with unit P.
- Of 935, met there: `nesz30c95`, `nd40xjwgh`, `npcgem4bx`, `nrpkym3q3`. Ask nothing: `n66ak3ejb`, `njc48gssz`, `n46eb42qz`.
- Open on packages this changes, and taken by others: `n07h8sw8j` (`slice/sweeps`) by 939, `nxh1d8dm8` (`substrate/norms`) by 941, `nskt0cra0` (`app/plane`) by 940.
- Open on packages this changes, and taken by no pull request now open: `nyqcncy6a` (`substrate/calendar`) and `n2mvhpshq` (`substrate/time`), both on `9nx9n3`: an office's own rule on when a request is received. This unit touches no due date.
